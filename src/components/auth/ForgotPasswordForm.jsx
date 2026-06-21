import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext.jsx";
import { Mail, AlertCircle, CheckCircle } from "lucide-react";
import NeonButton from "../ui/NeonButton.jsx";

export function ForgotPasswordForm() {
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) {
      return setError("Email is required.");
    }

    try {
      setError("");
      setSuccess("");
      setLoading(true);
      await resetPassword(email);
      setSuccess("Check your inbox. A password reset link has been dispatched.");
      setEmail("");
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to send reset link. Try again.");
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

      {success && (
        <div className="flex items-center gap-2 p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400 text-xs">
          <CheckCircle className="h-4 w-4 shrink-0" />
          <span>{success}</span>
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
            placeholder="e.g. gamer@xmites.gg"
            className="w-full bg-black/40 border border-gray-800 focus:border-cyber-purple/50 focus:shadow-neon-purple rounded-xl py-3 pl-12 pr-4 text-sm text-gray-200 placeholder-gray-600 outline-none transition-all duration-300"
            required
          />
        </div>
      </div>

      {/* Buttons */}
      <div className="flex flex-col gap-4 mt-2">
        <NeonButton type="submit" loading={loading} variant="purple" className="w-full">
          Reset Password
        </NeonButton>
      </div>

      {/* Footer link */}
      <p className="text-center text-xs text-gray-500 mt-2">
        Remembered password?{" "}
        <Link to="/login" className="text-cyber-cyan hover:underline font-bold">
          Back to Login
        </Link>
      </p>
    </form>
  );
}

export default ForgotPasswordForm;
