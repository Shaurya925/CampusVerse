import { doc, getDoc, updateDoc } from "firebase/firestore";
import { db } from "../firebase";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

const EditOpportunity = () => {


  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: "",
    type: "Internship",
    description: "",
    duration: "",
    location: "",
    stipend: "",
    applyLink: ""
  });

  useEffect(() => {
    const fetchData = async () => {
      const snap = await getDoc(doc(db, "opportunities", id));
      if (snap.exists()) {
        setForm(snap.data());
      }
      setLoading(false);
    };
    fetchData();
  }, [id]);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleUpdate = async () => {
    setSaving(true);
    await updateDoc(doc(db, "opportunities", id), form);
    setSaving(false);
    navigate('/Oppurtunity');
  };

  if (loading)
    return (
      <div className="flex justify-center items-center h-[60vh] text-gray-500">
        Loading opportunity...
      </div>
    );

  return (
    <div className="min-h-screen  py-10 px-4">

      <div className="max-w-2xl mx-auto bg-[#fff9f9f0] rounded-2xl shadow-lg p-6 space-y-6">

        {/* Header */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate("/opportunities")}
            className="p-2 rounded-lg hover:bg-gray-100"
          >
            <ArrowLeft size={18} />
          </button>
          <h2 className="text-xl font-semibold text-gray-800">
            Edit Opportunity
          </h2>
        </div>


        <div className="space-y-4">

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">
              Opportunity Title
            </label>
            <input
              name="title"
              required
              value={form.title}
              onChange={handleChange}
              className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">
              Opportunity Type
            </label>
            <select
              name="type"
              value={form.type}
              onChange={handleChange}
              className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
            >
              <option>Internship</option>
              <option>Full Time</option>
              <option>Part Time</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">
              Description
            </label>
            <textarea
            required
              name="description"
              rows="4"
              value={form.description}
              onChange={handleChange}
              className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">
                Duration
              </label>
              <input
              required
                name="duration"
                value={form.duration}
                onChange={handleChange}
                className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">
                Location
              </label>
              <input
                name="location"
                required
                value={form.location}
                onChange={handleChange}
                className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">
              Stipend
            </label>
            <input
              name="stipend"
              required
              value={form.stipend}
              onChange={handleChange}
              className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
          <input
            name="applyLink"
            required
            placeholder="Application / Website Link (https://...)"
            className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
            onChange={handleChange}
          />
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-4 border-t">
          <button
            onClick={() => navigate('/Oppurtunity')}
            className="px-4 py-2 text-sm rounded-lg border cursor-pointer hover:bg-gray-100"
          >
            Cancel
          </button>

          <button
            onClick={handleUpdate}
            disabled={saving}
            className="px-6 py-2 text-sm cursor-pointer rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {saving ? "Updating..." : "Update"}
          </button>
        </div>

      </div>
    </div>
  );
};

export default EditOpportunity;
