import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { useState } from "react";
import { X } from "lucide-react";
import { db } from "../firebase";
import { getAuth } from "firebase/auth";
import { useNavigate } from "react-router-dom";

const CreateOpr = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const auth = getAuth();
  const user = auth.currentUser;

  const [form, setForm] = useState({
    title: "",
    type: "Internship",
    description: "",
    duration: "",
    location: "",
    stipend: "",
    applyLink: "",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    if (!form.title || !form.description || !user) return;

    setLoading(true);

    await addDoc(collection(db, "opportunities"), {
      ...form,
      userId: user.uid,
      createdAt: serverTimestamp(),
    });

    setLoading(false);
    navigate('/Oppurtunity');
  };

  const handleCancel = () => {
    navigate('/Oppurtunity');
  };

  return (
    <>

      <div className="fixed inset-0 bg-black/40 z-40" />

      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="bg-white w-full max-w-xl rounded-2xl shadow-xl p-6 space-y-5">


          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold text-gray-800">
              Create Opportunity
            </h2>
            <button onClick={handleCancel}>
              <X className="text-gray-500 hover:text-black" />
            </button>
          </div>

          {/* Inputs */}
          <div className="space-y-3">
            <input
              name="title"
              placeholder="Opportunity Title"
              className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              onChange={handleChange}
            />

            <select
              name="type"
              className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              onChange={handleChange}
            >
              <option>Internship</option>
              <option>Full Time</option>
              <option>Part Time</option>
            </select>

            <textarea
              name="description"
              placeholder="Describe the opportunity..."
              rows="4"
              minLength={5}
              maxLength={2000}
              className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              onChange={handleChange}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                name="duration"
                placeholder="Duration (e.g. 3 Months)"
                className="border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                onChange={handleChange}
              />
              <input
                name="location"
                placeholder="Location (Remote / Bangalore)"
                className="border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                onChange={handleChange}
              />
            </div>

            <input
              name="stipend"
              placeholder="Stipend (Paid / ₹10,000)"
              className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              onChange={handleChange}
            />
          </div>
          <input
            name="applyLink"
            placeholder="Application / Website Link (https://...)"
            className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
            onChange={handleChange}
          />


          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t">
            <button
              onClick={handleCancel}
              className="px-4 py-2 text-sm rounded-lg border cursor-pointer hover:bg-gray-100"
            >
              Cancel
            </button>

            <button
              onClick={handleSubmit}
              disabled={loading}
              className="px-5 py-2 text-sm rounded-lg bg-blue-600 cursor-pointer text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? "Saving..." : "Create"}
            </button>
          </div>

        </div>
      </div>
    </>
  );
};

export default CreateOpr;
