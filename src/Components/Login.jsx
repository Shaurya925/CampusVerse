import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signInWithEmailAndPassword, sendPasswordResetEmail } from "firebase/auth";
import { Auth } from "../firebase";
import { LockKeyhole, AtSign } from "lucide-react";

const Login = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [resetMsg, setResetMsg] = useState("");

  useEffect(() => {
    if (resetMsg) {
      const timer = setTimeout(() => setResetMsg(""), 15000);
      return () => clearTimeout(timer);
    }
  }, [resetMsg]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await signInWithEmailAndPassword(Auth, email, password);
      navigate("/Home");
    } catch (error) {
      console.error("Login error:", error);
      alert("Login failed. Please check your credentials.");
      navigate("/Signup");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email) {
      alert("Please enter your email first");
      return;
    }

    try {
      await sendPasswordResetEmail(Auth, email);
      setResetMsg("Password reset email sent. Check your inbox.");
    } catch (error) {
      console.error("Forgot password error:", error);
      alert("Failed to send reset email");
    }
  };

  return (
    <div className="min-h-screen lg:w-1/2 w-full flex items-center justify-center bg-linear-to-br from-blue-50 to-indigo-100 px-4">
      <form
        onSubmit={handleLogin}
        className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-10"
      >
        <h2 className="text-3xl font-bold text-center text-slate-800 mb-2">
          Welcome Back
        </h2>
        <p className="text-center text-slate-500 mb-8 text-sm">
          Login to your account
        </p>

        {/* Email */}
        <div className="mb-5 ">
          <label className="block  font-semibold text-slate-700 mb-1">
            Email
          </label>
          <div className="relative">
            <AtSign className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="w-full pl-11 cursor-pointer px-4 py-3 rounded-lg border border-slate-300
              focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400"
            />
          </div>
        </div>

        {/* Password */}
        <div className="mb-4">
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
              placeholder="Enter your password"
              className="w-full pl-11 px-4 py-3 cursor-pointer rounded-lg border border-slate-300
              focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400"
            />
          </div>
        </div>

        {/* Forgot password */}
        <div className="text-right mb-4">
          <button
            type="button"
            onClick={handleForgotPassword}
            className="text-sm text-blue-600 hover:underline cursor-pointer font-medium"
          >
            Forgot password?
          </button>
        </div>

        {/* Reset message */}
        {resetMsg && (
          <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-green-700 text-sm text-center">
              {resetMsg}
            </p>
          </div>
        )}

        {/* Login button */}
        <button
          type="submit"
          disabled={loading}
          className={`w-full py-3 rounded-lg font-semibold transition-all duration-200
          ${loading
            ? "bg-blue-400 cursor-not-allowed"
            : "bg-blue-600 hover:bg-blue-700 active:scale-95 cursor-pointer text-white"
          }`}
        >
          {loading ? "Logging in..." : "Login"}
        </button>

        {/* Signup */}
        <p className="text-center mt-5 text-sm text-slate-600">
          Don&apos;t have an account?{" "}
          <Link
            to="/Signup"
            className="text-blue-600 font-semibold hover:underline"
          >
            Sign up
          </Link>
        </p>
      </form>
    </div>
  );
};

export default Login;
