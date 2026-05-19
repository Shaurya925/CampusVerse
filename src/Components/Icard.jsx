import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { db } from "../firebase";
import { getAuth } from "firebase/auth";
import { deleteDoc, doc, getDoc } from "firebase/firestore";
import {
  Edit,
  Trash2,
  MapPin,
  Clock,
  IndianRupee,
  ExternalLink,
} from "lucide-react";

const timeAgo = (timestamp) => {
  if (!timestamp) return "";
  const now = new Date();
  const posted = timestamp.toDate();
  const diff = Math.floor((now - posted) / 1000);

  if (diff < 60) return "Just now";
  if (diff < 3600) return `${Math.floor(diff / 60)} min ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} hrs ago`;
  return `${Math.floor(diff / 86400)} days ago`;
};

function Icard({ data }) {
  const navigate = useNavigate();
  const auth = getAuth();
  const user = auth.currentUser;

  const [expanded, setExpanded] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  const isOwner = user?.uid === data.userId;
  const canDelete = isOwner || isAdmin;

  useEffect(() => { 
    const checkAdmin = async () => {
      if (!user) return;

      try {
        const userRef = doc(db, "users", user.uid);
        const snap = await getDoc(userRef);

        if (snap.exists() && snap.data().role === "admin") {
          setIsAdmin(true);
        }
      } catch (error) {
        console.error("Admin check error:", error);
      }
    };

    checkAdmin();
  }, [user]);

  const handleDelete = async () => {
    if (!window.confirm("Delete this opportunity?")) return;

    try {
      await deleteDoc(doc(db, "opportunities", data.id));
    } catch (error) {
      console.error("Delete failed:", error);
    }
  };

  return (
    <div className="group relative flex flex-col lg:max-h-90 overflow-auto rounded-2xl border border-white/20 bg-white shadow-md hover:shadow-2xl transition-all duration-300 hover:-translate-y-1">

      <div className="absolute inset-x-0 top-0 h-1 bg-linear-to-r from-blue-500 via-cyan-400 to-teal-400" />

      <div className="p-5 sm:p-6 flex justify-between items-start gap-4 bg-linear-to-r from-blue-100 via-cyan-100 to-transparent">
        <div className="space-y-2">
          <h2 className="text-lg sm:text-xl font-semibold text-gray-800">
            {data.title}
          </h2>

          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-medium bg-blue-600 text-white px-3 py-1 rounded-full">
              {data.type}
            </span>
            <span className="text-xs text-gray-500">
              Posted {timeAgo(data.createdAt)}
            </span>
          </div>
        </div>

        {canDelete && (
          <div className="flex gap-2">
            <button
              onClick={() => navigate(`/edit-opportunity/${data.id}`)}
              className="p-2 rounded-lg hover:bg-blue-50 text-blue-600 transition"
            >
              <Edit size={16} />
            </button>

            <button
              onClick={handleDelete}
              className="p-2 rounded-lg hover:bg-red-50 text-red-600 transition"
            >
              <Trash2 size={16} />
            </button>
          </div>
        )}
      </div>

      <div className="px-5 sm:px-6 pb-6 grid grid-cols-1 lg:grid-cols-3 gap-6">

        <div className="lg:col-span-2">
          <p
            className={`text-sm mt-4 lg:mt-4 text-gray-600 leading-relaxed wrap-break-words transition-all
              ${expanded ? "" : "line-clamp-4"}
            `}
          >
            {data.description}
          </p>

          {data.description?.length > 300 && (
            <button
              onClick={() => setExpanded(!expanded)}
              className="mt-2 text-sm text-blue-600 hover:underline font-medium"
            >
              {expanded ? "Read less" : "Read more"}
            </button>
          )}
        </div>

        <div className="space-y-3 text-sm mt-4 text-gray-700">
          <div className="flex items-center gap-2 bg-gray-100 px-3 py-2 rounded-xl">
            <Clock size={16} className="text-blue-600" />
            <span>{data.duration}</span>
          </div>

          <div className="flex items-center gap-2 bg-gray-100 px-3 py-2 rounded-xl">
            <MapPin size={16} className="text-blue-600" />
            <span>{data.location}</span>
          </div>

          <div className="flex items-center gap-2 bg-gray-100 px-3 py-2 rounded-xl">
            <IndianRupee size={16} className="text-blue-600" />
            <span>{data.stipend}</span>
          </div>
        </div>
      </div>

      {data.applyLink && (
        <div className="px-5 sm:px-6 py-4 border-t bg-linear-to-r from-blue-50 to-cyan-50 flex justify-center sm:justify-end">
          <a
            href={data.applyLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm font-semibold text-white bg-blue-600 px-6 py-2 rounded-xl hover:bg-blue-700 transition"
          >
            Apply Now
            <ExternalLink size={16} />
          </a>
        </div>
      )}
    </div>
  );
}

export default Icard;