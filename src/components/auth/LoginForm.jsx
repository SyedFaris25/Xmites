import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext.jsx";
import { Mail, Lock, AlertCircle } from "lucide-react";
import NeonButton from "../ui/NeonButton.jsx";

export function LoginForm() {
  const { login, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      return setError("All fields are required.");
    }
    try {
      setError("");
      setLoading(true);
      await login(email, password);
      navigate("/dashboard");
    } catch (err) {
      console.error(err);
      setError(err.message || "Invalid credentials.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      setError("");
      setLoading(true);
      await loginWithGoogle();
      navigate("/dashboard");
    } catch (err) {
      console.error(err);
      setError("Google sign-in failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5 w-full">
      {error && (
        <div className="flex items-center gap-2 p-3 bg-cyber-pink/10 border border-cyber-pink/20 rounded-xl text-cyber-pink text-xs">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Email Input */}
      <div className="flex flex-col gap-2">
        <label className="font-display text-4xs uppercase tracking-widest text-gray-500 font-bold">
          EMAIL ADDRESS
        </label>
        <div className="relative flex items-center">
          <Mail className="absolute left-4 h-4 w-4 text-gray-500 pointer-events-none" />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="e.g. striker@xmites.gg"
            className="w-full bg-black/40 border border-gray-800 focus:border-cyber-purple/50 focus:shadow-neon-purple rounded-xl py-3 pl-12 pr-4 text-sm text-gray-200 placeholder-gray-600 outline-none transition-all duration-300"
            required
          />
        </div>
      </div>

      {/* Password Input */}
      <div className="flex flex-col gap-2">
        <div className="flex justify-between items-center">
          <label className="font-display text-4xs uppercase tracking-widest text-gray-500 font-bold">
            PASSWORD
          </label>
          <Link to="/forgot-password" className="text-4xs font-display uppercase tracking-wider text-cyber-cyan hover:underline">
            Forgot Password?
          </Link>
        </div>
        <div className="relative flex items-center">
          <Lock className="absolute left-4 h-4 w-4 text-gray-500 pointer-events-none" />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full bg-black/40 border border-gray-800 focus:border-cyber-purple/50 focus:shadow-neon-purple rounded-xl py-3 pl-12 pr-4 text-sm text-gray-200 placeholder-gray-600 outline-none transition-all duration-300"
            required
          />
        </div>
      </div>

      {/* Buttons */}
      <div className="flex flex-col gap-4 mt-2">
        <NeonButton type="submit" loading={loading} variant="purple" className="w-full">
          Sign In
        </NeonButton>

        <div className="relative flex items-center justify-center py-2">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-900" />
          </div>
          <span className="relative font-display text-[9px] text-gray-600 bg-[#0c051a] px-3 uppercase tracking-widest">
            OR SIGN IN WITH
          </span>
        </div>

        <NeonButton
          type="button"
          onClick={handleGoogleSignIn}
          disabled={loading}
          variant="outline"
          className="w-full text-xs font-bold text-gray-300 hover:text-white"
        >
          Google
        </NeonButton>
      </div>

      {/* Footer link */}
      <p className="text-center text-xs text-gray-500 mt-2">
        Don't have an account?{" "}
        <Link to="/register" className="text-cyber-purple hover:underline font-bold">
          Register Here
        </Link>
      </p>
    </form>
  );
}

export default LoginForm;
