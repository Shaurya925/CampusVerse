import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Auth, db } from "../firebase";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { User, AtSign, LockKeyhole, Landmark } from "lucide-react";

const Signin = () => {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [studentDepartment, setStudentDepartment] = useState("");
  const [role, setRole] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSignup = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const userCredential = await createUserWithEmailAndPassword(
        Auth,
        email,
        password
      );

      const uid = userCredential.user.uid;

      await setDoc(doc(db, "users", uid), {
        username,
        email,
        studentDepartment,
        role,
        createdAt: serverTimestamp(),
      });

      navigate("/");
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen lg:w-1/2 w-full flex items-center justify-center bg-linear-to-br from-indigo-50 to-blue-100 px-4">
      <form
        onSubmit={handleSignup}
        className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-10"
      >
        <h2 className="text-3xl font-bold text-center text-slate-800 mb-2">
          Create Account
        </h2>
        <p className="text-center text-slate-500 mb-8 text-sm">
          Sign up to get started
        </p>

        {/* Username */}
        <div className="mb-5">
          <label className="block font-semibold text-slate-700 mb-1">
            Username
          </label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter username"
              className="w-full cursor-pointer pl-11 px-4 py-3 rounded-lg border border-slate-300
              focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400"
            />
          </div>
        </div>

        {/* Email */}
        <div className="mb-5">
          <label className="block font-semibold text-slate-700 mb-1">
            Email
          </label>
          <div className="relative">
            <AtSign className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter email"
              className="w-full  cursor-pointer pl-11 px-4 py-3 rounded-lg border border-slate-300
              focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400"
            />
          </div>
        </div>

        {/* Password */}
        <div className="mb-5">
          <label className="block font-semibold text-slate-700 mb-1">
            Password
          </label>
          <div className="relative">
            <LockKeyhole className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="w-full cursor-pointer pl-11 px-4 py-3 rounded-lg border border-slate-300
              focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400"
            />
          </div>
        </div>

        {/* Department */}
        <div className="mb-5">
          <label className="block font-semibold text-slate-700 mb-1">
            Department
          </label>
          <div className="relative">
            <Landmark className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input
              type="text"
              required
              value={studentDepartment}
              onChange={(e) => setStudentDepartment(e.target.value)}
              placeholder="Enter department"
              className="w-full cursor-pointer pl-11 px-4 py-3 rounded-lg border border-slate-300
              focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400"
            />
          </div>
        </div>

        {/* Role */}
        <div className="mb-6">
          <label className="block font-semibold text-slate-700 mb-2">
            Role
          </label>
          <div className="flex gap-6 text-slate-700">
            {["student", "teacher"].map((r) => (
              <label
                key={r}
                className="flex items-center gap-2 cursor-pointer"
              >
                <input
                  type="radio"
                  name="role"
                  value={r}
                  checked={role === r}
                  onChange={(e) => setRole(e.target.value)}
                  className="accent-blue-600"
                />
                {r.charAt(0).toUpperCase() + r.slice(1)}
              </label>
            ))}
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className={`w-full py-3 rounded-lg font-semibold transition-all duration-200
          ${loading
            ? "bg-blue-400 cursor-not-allowed"
            : "bg-blue-600 hover:bg-blue-700 active:scale-95 cursor-pointer text-white"
          }`}
        >
          {loading ? "Creating..." : "Sign up"}
        </button>

        {/* Login link */}
        <p className="text-center mt-5 text-sm text-slate-600">
          Already have an account?{" "}
          <Link to="/" className="text-blue-600 cursor-pointer font-semibold hover:underline">
            Login
          </Link>
        </p>
      </form>
    </div>
  );
};

export default Signin;
