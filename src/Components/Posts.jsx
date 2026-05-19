import { db } from "../firebase";
import { getAuth } from "firebase/auth";
import {
  getDoc,
  deleteDoc,
  doc,
  updateDoc,
  arrayUnion,
  arrayRemove,
  collection,
  query,
  where,
  getDocs,
  addDoc,
  serverTimestamp,
} from "firebase/firestore";
import { formatDistanceToNow } from "date-fns";
import { Trash2, Heart, MessageCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const Post = ({ post }) => {

  const auth = getAuth();
  const user = auth.currentUser;
  const navigate = useNavigate();

  const [isExpanded, setIsExpanded] = useState(false);
  const [department, setDepartment] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);

  const postRef = doc(db, "posts", post.id);

  const isOwner = user?.uid === post.userId;
  const canDelete = isOwner || isAdmin;

  const hasLiked = post.likes?.includes(user?.uid);



  /* 🔹 Get Department */

  useEffect(() => {

    const fetchDepartment = async () => {

      const userRef = doc(db, "users", post.userId);
      const userDoc = await getDoc(userRef);

      if (userDoc.exists()) {
        setDepartment(userDoc.data().studentDepartment);
      }

    };

    fetchDepartment();

  }, [post.userId]);



  /* 🔹 Check Admin */

  useEffect(() => {

    const checkAdmin = async () => {

      if (!user) return;

      const userRef = doc(db, "users", user.uid);
      const userDoc = await getDoc(userRef);

      if (userDoc.exists() && userDoc.data().role === "admin") {
        setIsAdmin(true);
      }

    };

    checkAdmin();

  }, [user]);



  /* 🔹 Delete Post */

  const handleDelete = async () => {

    if (!window.confirm("Delete this post?")) return;

    await deleteDoc(postRef);

  };



  /* 🔹 Like Post */

  const handleLike = async () => {

    await updateDoc(postRef, {
      likes: hasLiked
        ? arrayRemove(user.uid)
        : arrayUnion(user.uid),
    });

  };



  /* 🔹 Start Chat */

  const handleMessage = async () => {

    if (!user || user.uid === post.userId) return;

    const conversationsRef = collection(db, "conversations");

    const q = query(
      conversationsRef,
      where("participants", "array-contains", user.uid)
    );

    const snapshot = await getDocs(q);

    let existingConversation = null;

    snapshot.forEach((docSnap) => {

      const data = docSnap.data();

      if (data.participants.includes(post.userId)) {
        existingConversation = docSnap.id;
      }

    });

    let conversationId;

    if (existingConversation) {

      conversationId = existingConversation;

    } else {

      const newConversation = await addDoc(conversationsRef, {
        participants: [user.uid, post.userId],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        lastMessage: "",
      });

      conversationId = newConversation.id;

    }

    navigate(`/chats?conversation=${conversationId}`);

  };



  return (

    <div className="group bg-white rounded-xl px-5 pt-4 pb-4 shadow-sm hover:shadow-md transition">

      <div className="flex items-center gap-3">

        <div className="h-11 w-11 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm font-semibold shrink-0">
          {post.username?.charAt(0).toUpperCase()}
        </div>


        <div className="flex-1 min-w-0">

          <p className="font-semibold text-gray-900 text-sm truncate">
            {post.username} {`- ${department}`}
          </p>

          <p className="text-xs text-gray-400">
            {post.createdAt &&
              formatDistanceToNow(post.createdAt.toDate(), {
                addSuffix: true,
              })}
          </p>

        </div>



        <div className="flex items-center gap-2">

          {/* Message Icon */}
          {!isOwner && (
            <button
              onClick={handleMessage}
              className="opacity-100 lg:opacity-0 lg:group-hover:opacity-100 p-2 rounded-full hover:bg-blue-50 transition"
            >
              <MessageCircle
                size={16}
                className="text-gray-400 hover:text-blue-500"
              />
            </button>
          )}



          {canDelete ? (
            <>
              <button
                onClick={handleDelete}
                className="opacity-100 lg:opacity-0 group-hover:opacity-100 p-2 rounded-full text-gray-400 hover:text-red-500 hover:bg-gray-100 transition"
              >
                <Trash2 size={16} />
              </button>

              <span>{post.likes?.length || 0} likes</span>
            </>
          ) : (
            <>
              <button
                onClick={handleLike}
                className="opacity-100 lg:opacity-0 lg:group-hover:opacity-100 p-2 rounded-full hover:bg-red-50 transition"
              >
                <Heart
                  size={16}
                  className={`cursor-pointer transition-colors duration-200 ${
                    hasLiked
                      ? "fill-red-500 text-red-500"
                      : "text-gray-400 hover:text-red-500"
                  }`}
                />
              </button>

              <span>{post.likes?.length || 0} likes</span>
            </>
          )}

        </div>

      </div>



      <div className="mt-4">

        <p
          className={`text-sm leading-relaxed mt-2 min-w-full max-w-prose 
          text-gray-700 whitespace-pre-wrap wrap-break-words
          transition-all duration-300
          ${isExpanded ? "" : "line-clamp-3"}
        `}
        >
          {post.content}
        </p>

        {post.content.length > 300 && (
          <button
            onClick={() => setIsExpanded(prev => !prev)}
            className="mt-1 text-sm text-blue-600 hover:underline font-medium"
          >
            {isExpanded ? "Read less" : "Read more"}
          </button>
        )}

      </div>

    </div>
  );
};

export default Post;