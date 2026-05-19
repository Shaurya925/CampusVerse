import Navbar from "../Components/Navbar";
import { signOut } from "firebase/auth";
import { Auth, db } from "../firebase";
import { useNavigate } from "react-router-dom";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { useEffect, useState } from "react";
import { useAuth } from "../Context/AuthContext";

export default function ProfilePage() {

  const { user } = useAuth();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [bio, setBio] = useState("");
  const [skills, setSkills] = useState("");


  const navigate = useNavigate();


  // Fetch profile
  useEffect(() => {
    const fetchProfile = async () => {
      if (!user) return;

      try {
        const ref = doc(db, "users", user.uid);
        const snap = await getDoc(ref);

        if (snap.exists()) {
          setProfile(snap.data());
          setBio(snap.data().bio || "");
          setSkills((snap.data().skills || []).join(", "));

        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);


  const handleSignout = async () => {
    try {
      await signOut(Auth);
      navigate("/");
    } catch (err) {
      alert(err.message);
    }
  };

  // Loading UI
  if (loading) {
    return (
      <>
        <Navbar />
        <div className="h-[91.5vh] flex items-center justify-center">
          <p className="text-gray-500">Loading profile...</p>
        </div>
      </>
    );
  }

  if (!profile) return null;
  // Profile Page
  return (
    <>
      <Navbar />

      <div className="h-[92.5vh] -mt-2.5 lg:mt-0 flex flex-col">

       
        <div className="w-full flex justify-end p-6">
          <button
            onClick={handleSignout}
            className="px-4 py-2 text-sm md:py-4 duration-150 lg:py-5 font-medium text-white bg-red-700 border border-red-200 rounded-lg hover:bg-white hover:text-red-700 transition ease-in cursor-pointer"
          >
           Log Out
          </button>
        </div>

      
        <div className="flex-1 mb-24 flex items-center justify-center">
          <div className="relative w-full max-w-3xl bg-[#ffffffe3] rounded shadow-xl px-7 py-5 mt-2 md:p-12">

            
            <div className="absolute -top-16 left-1/2 -translate-x-1/2">
              <div className="w-36 h-36 bg-blue-400 rounded-full text-white border-4 border-white shadow-md flex items-center justify-center  text-4xl font-semibold">
                {profile.username?.[0]?.toUpperCase()}
              </div>
            </div>

            
            <div className="flex mt-20 flex-col md:flex-row md:justify-between gap-6 text-center md:text-left">
              <div>
                <h1 className="text-3xl font-bold text-gray-800">
                  {profile.username}
                </h1>
                <p className="text-gray-500 mt-1 capitalize">{profile.role}</p>
              </div>

             
              <button
                onClick={() => setEditing(true)}
                className="px-5 py-4 rounded-xl border border-gray-300 cursor-pointer text-sm font-medium hover:bg-gray-400 transition">
                Edit Profile
              </button>
            </div>

            <div className="my-6 h-px bg-gray-200" />

            {/* About */}
            {editing ? (
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full border rounded-lg p-3 text-gray-700"
                rows={3}
              />
            ) : (
              <p className="text-gray-700 leading-relaxed">
                <h3 className="text-sm font-semibold text-black uppercase tracking-wide mb-3">
                  Bio
                </h3>
                {profile.bio || "No bio added yet."}
              </p>
            )}

        
            <div className="mt-8">
              <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide mb-3">
                Skills
              </h3>
              <div className="flex flex-wrap gap-3">
                {editing ? (
                  <input
                    value={skills}
                    onChange={(e) => setSkills(e.target.value)}
                    placeholder="Comma separated skills"
                    className="w-full border rounded-lg px-3 py-2"
                  />
                ) : profile.skills?.length ? (
                  profile.skills.map((skill, index) => (
                    <span
                      key={index}
                      className="px-4 py-1.5 cursor-pointer rounded-full text-sm hover:bg-slate-300 transition bg-slate-100 text-slate-700"
                    >
                      {skill}
                    </span>
                  ))
                ) : (
                  <p className="text-gray-400 text-sm">No skills added</p>
                )}
              </div>

            </div>

            
            {editing && (
              <div className="mt-6 flex justify-between gap-3">
                        <button
                          onClick={() => {
                            setBio(profile.bio || "");
                            setSkills((profile.skills || []).join(", "));
                            setEditing(false);
                          }}
                          className="px-4 py-2 border rounded-lg bg-red-700 text-white cursor-pointer hover:text-red-700 hover:bg-white"
                        >
                          Cancel
                        </button>
                <button
                  onClick={
                    async () => {

                      const ref = doc(db, "users", user.uid);

                      const updatedSkills = skills
                        .split(",")
                        .map(s => s.trim())
                        .filter(Boolean);

                      await updateDoc(ref, {
                        bio,
                        skills: updatedSkills,
                      });

                      setProfile({
                        ...profile,
                        bio,
                        skills: updatedSkills,
                      });

                      setEditing(false);
                    }}
                  className="px-4 py-2 bg-[#7babf3] text-white rounded-lg cursor-pointer hover:bg-blue-700 hover:text-white    hover:border transition ease-in"
                >
                  Save
                </button>

              </div>
            )}

          </div>
        </div>
      </div>
    </>
  );
}
