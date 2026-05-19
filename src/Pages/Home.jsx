import { useEffect, useState } from "react";
import {
  collection,
  query,
  orderBy,
  onSnapshot,
  doc,
  getDoc,
  addDoc,
  serverTimestamp,
} from "firebase/firestore";
import { db, Auth } from "../firebase";
import Post from "../Components/Posts";
import Navbar from "../Components/Navbar";

const Home = () => {

  
  const [posts, setPosts] = useState([]);
  const [open, setOpen] = useState(false);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const q = query(collection(db, "posts"), orderBy("createdAt", "desc"));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setPosts(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
    });

    return () => unsubscribe();
  }, []);

  const handlePostSubmit = async () => {
    if (!content.trim()) return;

    const userRef = doc(db, "users", Auth.currentUser.uid);
    setLoading(true);

    try {
      const userDoc = await getDoc(userRef);

      await addDoc(collection(db, "posts"), {
        content: content.trim(),
        username: userDoc.data().username,
        userId: Auth.currentUser.uid,
        createdAt: serverTimestamp(),
        likes: [],
      });

      setContent("");
      setOpen(false);
    } catch (err) {
      console.error("Error creating post:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />

      {/* Background */}
      <div className="min-h-screen  bg-linear-to-br from-sky-100 via-blue-50 to-cyan-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 h-[calc(100vh-4rem)]">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_2fr_1fr] gap-6 h-full">

            {/* LEFT SIDEBAR */}
            <aside className="hidden lg:block">
              <div className="sticky top-24 space-y-4">

                <div className="rounded-3xl border border-white/40 bg-white/80 backdrop-blur-md px-6 py-5 shadow-sm">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-full bg-linear-to-br from-blue-500 to-cyan-400 text-white flex items-center justify-center text-lg shadow">
                      👋
                    </div>
                    <div>
                      <p className="font-semibold text-lg text-gray-900">
                        Welcome back
                      </p>
                      <p className="text-sm text-gray-500">
                        Glad to see you here
                      </p>
                    </div>
                  </div>

                  <p className="text-sm text-gray-600 mt-4 leading-relaxed">
                    Share your thoughts, experiences, or ideas with the community
                    and engage in meaningful discussions.
                  </p>
                </div>

                <div className="rounded-3xl border border-white/40 bg-white/80 backdrop-blur-md px-6 py-5 shadow-sm">
                  <p className="text-lg font-semibold text-gray-800 mb-3">
                    Posting Tips
                  </p>
                  <ul className="text-sm text-gray-600 space-y-2">
                    <li>• Share anything you like</li>
                    <li>• Be respectful</li>
                    <li>• Add value</li>
                    <li>• Be clear and honest</li>
                  </ul>
                </div>

              </div>
            </aside>

            {/* MAIN FEED */}
            <main className="lg:overflow-x-hidden space-y-4">

              {/* Header */}
              <div className="sticky top-0 z-10 bg-linear-to-b from-sky-100 to-transparent backdrop-blur">
                <h2 className="text-xl font-semibold text-gray-800 tracking-tight">
                  Latest Posts
                </h2>
                <div className="h-px bg-gray-200 mt-2" />
              </div>

              {/* Empty State */}
              {posts.length === 0 && (
                <div className="text-center text-gray-500 py-16">
                  No posts yet 👀
                </div>
              )}

              {/* Posts */}
              {posts.map((post) => (
                <Post key={post.id} post={post} />
                
              ))}

<div className="flex items-center gap-4 py-10 text-gray-400">
  <div className="flex-1 h-px bg-gray-300" />
  <span className="text-sm tracking-wide">
    You’re all caught up
  </span>
  <div className="flex-1 h-px bg-gray-300" />
</div>
      
      </main>




            {/* RIGHT SIDEBAR */}
            <aside className="hidden lg:block">
              <div className="sticky top-24 space-y-4">

                <div className="rounded-3xl border border-white/40 bg-white/80 backdrop-blur-md px-6 py-5 shadow-sm">
                  <p className="text-lg font-semibold text-gray-800 mb-3">
                    Community Guidelines
                  </p>
                  <ul className="text-sm text-gray-600 space-y-2 leading-relaxed">
                    <li>• Respect opinions</li>
                    <li>• No spam</li>
                    <li>• Stay relevant</li>
                    <li>• Be constructive</li>
                  </ul>
                </div>

                <div className="rounded-3xl border border-white/40 bg-white/80 backdrop-blur-md px-6 py-5 shadow-sm">
                  <p className="text-lg font-semibold text-gray-800 mb-2">
                    Activity
                  </p>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    New posts appear here in real time as users interact.
                  </p>
                  <p className="text-xs text-gray-400 mt-3">
                    Stay active ✨
                  </p>
                </div>

              </div>
            </aside>

          </div>
        </div>
      </div>

      {/* FLOATING BUTTON */}
      <button
        onClick={() => setOpen(true)}
        className="
          fixed bottom-6 right-6 z-40
          flex items-center gap-2
          bg-linear-to-r from-blue-600 to-cyan-500
          text-white font-semibold
          px-5 py-3 rounded-full
          shadow-xl
          transition-all duration-300
          hover:scale-105 hover:shadow-2xl
        "
      >
        <span className="text-2xl">+</span>
        <span className="hidden sm:inline">Create Post</span>
      </button>

      {/* MODAL */}
       {open && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white/95 backdrop-blur-xl
            w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl
            p-6 shadow-2xl animate-[slideUp_0.25s_ease-out]">

            <div className="flex justify-between mb-4">
              <h3 className="font-semibold text-gray-800">Create a post</h3>
              <button className=" transition-all duration-100 ease-in rounded-full w-8 h-8 cursor-pointer hover:bg-gray-200" onClick={() => setOpen(false)}>✕</button>
            </div>

            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={4}
              maxLength={1000}
              placeholder="What’s on your mind?"
              className="w-full rounded-2xl border p-4 text-sm resize-none
                focus:outline-none focus:ring-2 focus:ring-blue-500"
            />

            <div className="flex justify-between text-xs text-gray-400 mt-2">
              <span>Share something meaningful ✍️</span>
              <span>{content.length}/1000</span>
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setOpen(false)}
                className="px-4 py-2 bg-red-500 text-white  hover:bg-red-400 cursor-pointer hover:scale-95 transition all duration-150 ease-in rounded-xl border"
              >
                Cancel
              </button>
              <button
                disabled={loading || !content.trim()}
                onClick={handlePostSubmit}
                className={`px-5 py-2 b cursor-pointer  rounded-xl text-white font-semibold
                  ${loading || !content.trim()
                    ? "bg-blue-600 lg:to-blue-300 active:scale-95 hover:scale-95  transition all duration-150 ease-in hover:bg-blue-600 cursor-not-allowed"
                    : "bg-linear-to-r from-blue-600 to-cyan-500"
                  }`}
              >
                {loading ? "Posting..." : "Post"}
              </button>
            </div>


          </div>
        </div>
      )}
    </>
  );
};

export default Home;
