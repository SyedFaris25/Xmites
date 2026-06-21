import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext.jsx";
import { User, Mail, Lock, AlertCircle } from "lucide-react";
import NeonButton from "../ui/NeonButton.jsx";

export function RegisterForm({ onSuccess }) {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email || !password || !confirmPassword) {
      return setError("All fields are required.");
    }
    if (password !== confirmPassword) {
      return setError("Passwords do not match.");
    }
    if (password.length < 6) {
      return setError("Password should be at least 6 characters.");
    }

    try {
      setError("");
      setLoading(true);
      await register(email, password, name);
      if (onSuccess) {
        onSuccess(name);
      } else {
        navigate("/dashboard");
      }
    } catch (err) {
      console.error(err);
      setError(err.message || "Registration failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 w-full">
      {error && (
        <div className="flex items-center gap-2 p-3 bg-cyber-pink/10 border border-cyber-pink/20 rounded-xl text-cyber-pink text-xs">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Name Input */}
      <div className="flex flex-col gap-1.5">
        <label className="font-display text-4xs uppercase tracking-widest text-gray-500 font-bold">
          DISPLAY NAME
        </label>
        <div className="relative flex items-center">
          <User className="absolute left-4 h-4 w-4 text-gray-500 pointer-events-none" />
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. MasterGamer"
            className="w-full bg-black/40 border border-gray-800 focus:border-cyber-purple/50 focus:shadow-neon-purple rounded-xl py-3 pl-12 pr-4 text-sm text-gray-200 placeholder-gray-600 outline-none transition-all duration-300"
            required
          />
        </div>
      </div>

      {/* Email Input */}
      <div className="flex flex-col gap-1.5">
        <label className="font-display text-4xs uppercase tracking-widest text-gray-500 font-bold">
          EMAIL ADDRESS
        </label>
        <div className="relative flex items-center">
          <Mail className="absolute left-4 h-4 w-4 text-gray-500 pointer-events-none" />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="e.g. gamer@xmites.gg"
            className="w-full bg-black/40 border border-gray-800 focus:border-cyber-purple/50 focus:shadow-neon-purple rounded-xl py-3 pl-12 pr-4 text-sm text-gray-200 placeholder-gray-600 outline-none transition-all duration-300"
            required
          />
        </div>
      </div>

      {/* Password Input */}
      <div className="flex flex-col gap-1.5">
        <label className="font-display text-4xs uppercase tracking-widest text-gray-500 font-bold">
          PASSWORD
        </label>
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

      {/* Confirm Password Input */}
      <div className="flex flex-col gap-1.5">
        <label className="font-display text-4xs uppercase tracking-widest text-gray-500 font-bold">
          CONFIRM PASSWORD
        </label>
        <div className="relative flex items-center">
          <Lock className="absolute left-4 h-4 w-4 text-gray-500 pointer-events-none" />
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full bg-black/40 border border-gray-800 focus:border-cyber-purple/50 focus:shadow-neon-purple rounded-xl py-3 pl-12 pr-4 text-sm text-gray-200 placeholder-gray-600 outline-none transition-all duration-300"
            required
          />
        </div>
      </div>

      {/* Buttons */}
      <div className="flex flex-col gap-4 mt-4">
        <NeonButton type="submit" loading={loading} variant="purple" className="w-full">
          Sign Up
        </NeonButton>
      </div>

      {/* Footer link */}
      <p className="text-center text-xs text-gray-500 mt-4">
        Already have an account?{" "}
        <Link to="/login" className="text-cyber-purple hover:underline font-bold">
          Login Here
        </Link>
      </p>
    </form>
  );
}

export default RegisterForm;
