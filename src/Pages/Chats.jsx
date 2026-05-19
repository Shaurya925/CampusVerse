import Navbar from "../Components/Navbar";
import { Search, Send, ArrowLeft } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { db } from "../firebase";
import {
  collection,
  addDoc,
  doc,
  query,
  where,
  onSnapshot,
  updateDoc,
  getDoc,
  serverTimestamp
} from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { useSearchParams } from "react-router-dom";

const Chats = () => {

  const auth = getAuth();
  const user = auth.currentUser;

  const [searchParams] = useSearchParams();
  const urlConversation = searchParams.get("conversation");

  const [activeChat, setActiveChat] = useState(null);
  const [chats, setChats] = useState([]);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [usersMap, setUsersMap] = useState({});

  const bottomRef = useRef();



  /* LOAD CONVERSATIONS */

  useEffect(() => {

    if (!user) return;

    const q = query(
      collection(db, "conversations"),
      where("participants", "array-contains", user.uid)
    );

    const unsub = onSnapshot(q, (snapshot) => {

      let data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data()
      }));

      data.sort((a, b) => {
        return (b.updatedAt?.seconds || 0) - (a.updatedAt?.seconds || 0);
      });

      setChats(data);

      if (urlConversation) {
        const found = data.find((c) => c.id === urlConversation);
        if (found) setActiveChat(found);
      }

    });

    return () => unsub();

  }, [user, urlConversation]);



  /* LOAD USERNAMES */

  useEffect(() => {

    const loadUsers = async () => {

      let map = {};

      for (let chat of chats) {

        const otherUid = chat.participants?.find(
          (p) => p !== user?.uid
        );

        if (!otherUid) continue;

        const ref = doc(db, "users", otherUid);
        const snap = await getDoc(ref);

        if (snap.exists()) {
          map[otherUid] = snap.data().username;
        }

      }

      setUsersMap(map);

    };

    if (chats.length) loadUsers();

  }, [chats, user]);



  /* LOAD MESSAGES */

  useEffect(() => {

    if (!activeChat) return;

    const q = query(
      collection(db, "messages"),
      where("conversationId", "==", activeChat.id)
    );

    const unsub = onSnapshot(q, (snapshot) => {

      let data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data()
      }));

      data.sort((a, b) => {
        return (a.createdAt?.seconds || 0) - (b.createdAt?.seconds || 0);
      });

      setMessages(data);

    });

    return () => unsub();

  }, [activeChat]);



  /* AUTO SCROLL */

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);



  /* SEND MESSAGE */

  const sendMessage = async () => {

    if (!text.trim() || !activeChat) return;

    await addDoc(collection(db, "messages"), {
      conversationId: activeChat.id,
      senderId: user.uid,
      text: text,
      createdAt: serverTimestamp()
    });

    await updateDoc(doc(db, "conversations", activeChat.id), {
      lastMessage: text,
      updatedAt: serverTimestamp()
    });

    setText("");

  };



  const otherUid = activeChat?.participants?.find(
    (p) => p !== user?.uid
  );



  return (
    <>
      <Navbar />

      <div className="h-[calc(100vh-64px)] bg-linear-to-br from-sky-100 via-blue-50 to-cyan-100 p-2 sm:p-4">

        <div className="h-full w-full bg-white rounded-xl shadow-lg flex overflow-hidden">

          {/* SIDEBAR */}

          <div className={`w-full sm:w-[320px] border-r flex flex-col ${activeChat ? "hidden sm:flex" : "flex"}`}>

            <div className="p-4 border-b">

              <div className="flex items-center gap-2 bg-gray-100 rounded-lg px-3 py-2">
                <Search size={16} />
                <input
                  placeholder="Search chats..."
                  className="bg-transparent outline-none text-sm w-full"
                />
              </div>

            </div>



            <div className="flex-1 overflow-y-auto">

              {chats.map((chat) => {

                const other = chat.participants?.find(
                  (p) => p !== user?.uid
                );

                return (
                  <div
                    key={chat.id}
                    onClick={() => setActiveChat(chat)}
                    className="flex items-center gap-3 px-4 py-3 hover:bg-blue-50 cursor-pointer"
                  >

                    <div className="h-10 w-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-semibold">
                      {(usersMap[other] || "U").charAt(0).toUpperCase()}
                    </div>

                    <div className="flex-1">

                      <p className="text-sm font-semibold">
                        {usersMap[other] || "Loading..."}
                      </p>

                      <p className="text-xs text-gray-500 truncate">
                        {chat.lastMessage || "Start chatting"}
                      </p>

                    </div>

                  </div>
                );

              })}

            </div>

          </div>



          {/* CHAT AREA */}

          <div className={`flex-1 flex flex-col ${!activeChat ? "hidden sm:flex" : "flex"}`}>

            <div className="border-b flex items-center px-4 sm:px-6 gap-3 h-16">

              <button
                onClick={() => setActiveChat(null)}
                className="sm:hidden p-2 hover:bg-gray-100 rounded-lg"
              >
                <ArrowLeft size={18} />
              </button>

              {activeChat && (
                <>
                  <div className="h-10 w-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-semibold">
                    {(usersMap[otherUid] || "U").charAt(0).toUpperCase()}
                  </div>

                  <div>
                    <p className="font-semibold">
                      {usersMap[otherUid] || "Loading..."}
                    </p>

                    <p className="text-xs text-green-500">
                      Online
                    </p>
                  </div>
                </>
              )}

            </div>



            {/* MESSAGES */}

            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">

              {messages.map((msg) => (

                <div
                  key={msg.id}
                  className={`flex ${
                    msg.senderId === user?.uid
                      ? "justify-end"
                      : "justify-start"
                  }`}
                >

                  <div
                    className={`px-4 py-2 rounded-lg shadow text-sm max-w-[70%] ${
                      msg.senderId === user?.uid
                        ? "bg-blue-600 text-white"
                        : "bg-white"
                    }`}
                  >
                    {msg.text}
                  </div>

                </div>

              ))}

              <div ref={bottomRef}></div>

            </div>



            {/* INPUT */}

            <div className="border-t p-3 bg-white">

              <div className="flex gap-2">

                <input
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Type a message..."
                  className="flex-1 border rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                />

                <button
                  onClick={sendMessage}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 rounded-lg flex items-center justify-center"
                >
                  <Send size={18} />
                </button>

              </div>

            </div>

          </div>

        </div>

      </div>
    </>
  );
};

export default Chats;