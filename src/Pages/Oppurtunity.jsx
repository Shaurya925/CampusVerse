import { useEffect, useState } from "react";
import { collection, query, orderBy, onSnapshot } from "firebase/firestore";
import { db } from "../firebase";
import Icard from "../Components/Icard";
import Navbar from "../Components/Navbar";
import { useNavigate } from "react-router-dom";
import { Plus } from "lucide-react";

const Oppurtunitys = () => {
  const navigate = useNavigate();
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(
      collection(db, "opportunities"),
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setOpportunities(
        snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }))
      );
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return (
    <>
      <Navbar />

      <div className="max-w-6xl -mt-4 lg:mt-0 mx-auto px-4 py-8">
        {/* 🔹 Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-semibold text-gray-900">
              Opportunities
            </h2>
            <p className="text-sm text-gray-500">
              Internships, events & part-time roles
            </p>
          </div>

          <button
            onClick={() => navigate("/CreateOpr")}
            className="inline-flex cursor-pointer items-center gap-2 bg-blue-600 active:scale-95 text-white px-4 py-2 rounded-xl shadow hover:bg-blue-700 transition"
          >
            <Plus size={18} />
            Create Opportunity
          </button>
        </div>

        {/* 🔹 Loading */}
        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-40 bg-gray-100 rounded-xl animate-pulse"
              />
            ))}
          </div>
        )}

        {/* 🔹 Empty State */}
        {!loading && opportunities.length === 0 && (
          <div className="text-center py-20 bg-gray-50 rounded-xl border">
            <p className="text-gray-600 font-medium">
              No opportunities available
            </p>
            <p className="text-sm text-gray-500 mt-1">
              Be the first to post one!
            </p>
          </div>
        )}

        {/* 🔹 Opportunities Grid */}
        {!loading && opportunities.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {opportunities.map((item) => (
              <Icard key={item.id} data={item} />
            ))}
          </div>
        )}
      </div>
      <div className="flex items-center gap-4 py-10 text-gray-400">
  <div className="flex-1 h-px bg-gray-300" />
  <span className="text-sm tracking-wide">
    No more Oppurtunities
  </span>
  <div className="flex-1 h-px bg-gray-300" />
</div>
     
    </>
  );
};

export default Oppurtunitys;
