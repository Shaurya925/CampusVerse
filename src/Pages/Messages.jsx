import { useEffect, useState } from "react";
import {
  collection,
  addDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  doc,
  getDoc,
  deleteDoc,
} from "firebase/firestore";
import { Auth, db } from "../firebase";
import Navbar from "../Components/Navbar";
import { Trash2, Clock } from "lucide-react";

export default function Messages() {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [role, setRole] = useState(null);
  const [department, setDepartment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);
  const [open, setOpen] = useState(false);
  const [expandedId, setExpandedId] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);

  const [selectedDept, setSelectedDept] = useState("all");

  const currentUserId = Auth.currentUser?.uid;

  // 🔹 Fetch role & department
  useEffect(() => {
    if (!currentUserId) return;

    const fetchRoleAndDepartment = async () => {
      const snap = await getDoc(doc(db, "users", currentUserId));

      if (snap.exists()) {
        const data = snap.data();
        setRole(data.role);
        setDepartment(data.studentDepartment);

        if (data.role === "admin") {
          setIsAdmin(true);
        }
      }

      setLoading(false);
    };

    fetchRoleAndDepartment();
  }, [currentUserId]);

  // 🔹 Fetch announcements
  useEffect(() => {
    const q = query(collection(db, "Messages"), orderBy("createdAt", "desc"));

    const unsub = onSnapshot(q, (snapshot) => {
      setMessages(
        snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })),
      );
    });

    return () => unsub();
  }, []);

  // 🔹 Post announcement
  const handleMessage = async (e) => {
    e.preventDefault();
    if (!text.trim() || !currentUserId) return;

    setPosting(true);

    try {
      const userDoc = await getDoc(doc(db, "users", currentUserId));

      await addDoc(collection(db, "Messages"), {
        text,
        username: userDoc.data().username,
        department: userDoc.data().studentDepartment,
        userId: currentUserId,
        createdAt: serverTimestamp(),
      });

      setText("");
      setOpen(false);
    } catch (err) {
      alert("Only teachers can post announcements.");
    } finally {
      setPosting(false);
    }
  };

  // 🔹 Delete announcement
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this announcement?")) return;
    await deleteDoc(doc(db, "Messages", id));
  };

  // 🔹 Department list
  const departments = [
    "all",
    ...new Set(messages.map((msg) => msg.department).filter(Boolean)),
  ];

  // 🔹 Filtered messages
  const filteredMessages =
    selectedDept === "all"
      ? messages
      : messages.filter((msg) => msg.department === selectedDept);

  if (loading) {
    return (
      <div className="flex justify-center py-24 text-gray-500">
        Loading announcements...
      </div>
    );
  }

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-linear-to-br from-sky-100 via-blue-50 to-cyan-100 pb-10">
        <div className="max-w-4xl mx-auto px-4 pt-6">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-2xl font-semibold text-gray-900">
                Announcements
              </h2>
              <p className="text-sm text-gray-500">
                Latest updates from faculty
              </p>
            </div>

            {role === "teacher" || role === "admin" ? (
              <button
                onClick={() => setOpen(true)}
                className="px-5 py-2 rounded-xl bg-linear-to-r from-blue-600 to-cyan-500 text-white font-semibold shadow hover:opacity-90"
              >
                + New
              </button>
            ) : null}
          </div>

          {/* Department Filter */}
          <div className="flex justify-end mb-6">
            <div className="relative">
              <select
                value={selectedDept}
                onChange={(e) => setSelectedDept(e.target.value)}
                className="appearance-none cursor-pointer rounded-2xl border border-gray-200 bg-white px-5 py-2.5 pr-10 text-sm font-medium text-gray-700 shadow-sm hover:shadow-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {departments.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept === "all" ? "All Departments" : dept}
                  </option>
                ))}
              </select>

              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                ▼
              </span>
            </div>
          </div>

          {/* Announcements */}
          <div className="space-y-5">
            {filteredMessages.length === 0 && (
              <p className="text-gray-500 text-sm text-center py-16">
                No announcements for this department 📭
              </p>
            )}

            {filteredMessages.map((msg) => {
              const isOwner = msg.userId === currentUserId;
              const canDelete = isOwner || isAdmin;
              const isExpanded = expandedId === msg.id;

              return (
                <div
                  key={msg.id}
                  className="group relative flex gap-4 rounded-xl border bg-white/80 px-5 py-6 shadow hover:shadow-md"
                >
                  <div className="absolute left-0 top-0 h-full w-1 bg-linear-to-b from-blue-600 to-cyan-400 rounded-l-xl" />

                  <div className="w-11 h-11 rounded-full bg-linear-to-br from-blue-600 to-cyan-400 text-white flex items-center justify-center font-semibold">
                    {msg.username?.[0]?.toUpperCase()}
                  </div>

                  <div className="flex-1">
                    <div className="flex justify-between">
                      <div>
                        <h3 className="font-medium">{msg.username}</h3>
                        <p className="text-xs text-gray-500">
                          {msg.department}
                        </p>
                      </div>

                      {canDelete && (
                        <button
                          onClick={() => handleDelete(msg.id)}
                          className="opacity-0 group-hover:opacity-100 text-red-500"
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>

                    <p
                      className={`mt-2 text-gray-700 ${
                        isExpanded ? "" : "line-clamp-5"
                      }`}
                    >
                      {msg.text}
                    </p>

                    {msg.text.length > 250 && (
                      <button
                        onClick={() =>
                          setExpandedId(isExpanded ? null : msg.id)
                        }
                        className="text-sm text-blue-600 mt-1"
                      >
                        {isExpanded ? "Read less" : "Read more"}
                      </button>
                    )}

                    <p className="text-xs text-gray-400 flex items-center gap-2 mt-3">
                      <Clock size={14} />
                      {msg.createdAt?.toDate().toLocaleString()}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Modal */}
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-3xl p-6 w-full max-w-lg">
            <h3 className="text-lg font-semibold mb-4">New Announcement</h3>

            <form onSubmit={handleMessage}>
              <textarea
                className="w-full rounded-xl border p-4"
                rows="4"
                minLength={10}
                maxLength={1000}
                placeholder="Write your announcement..."
                value={text}
                onChange={(e) => setText(e.target.value)}
              />

              <div className="flex justify-end gap-3 mt-4">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="px-4 py-2 border rounded-xl"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={posting}
                  className="px-5 py-2 rounded-xl text-white bg-linear-to-r from-blue-600 to-cyan-500"
                >
                  {posting ? "Posting..." : "Post"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}