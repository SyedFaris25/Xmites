import React from "react";
import { motion } from "framer-motion";

export function NeonButton({ 
  children, 
  onClick, 
  type = "button", 
  variant = "purple", 
  loading = false, 
  disabled = false, 
  className = "" 
}) {
  const baseClasses = "relative font-display uppercase tracking-wider text-xs px-6 py-3 rounded-lg border font-bold transition-all duration-300 flex items-center justify-center gap-2 overflow-hidden select-none cursor-pointer";
  
  const variants = {
    purple: "bg-cyber-purple/10 text-cyber-glow border-cyber-purple/50 hover:bg-cyber-purple hover:text-white hover:shadow-neon-purple hover:border-cyber-purple",
    cyan: "bg-cyber-cyan/10 text-cyber-cyan border-cyber-cyan/50 hover:bg-cyber-cyan hover:text-cyber-black hover:shadow-neon-cyan hover:border-cyber-cyan",
    pink: "bg-cyber-pink/10 text-cyber-pink border-cyber-pink/50 hover:bg-cyber-pink hover:text-white hover:shadow-neon-pink hover:border-cyber-pink",
    outline: "bg-transparent text-gray-400 border-gray-700 hover:border-gray-500 hover:text-white"
  };

  const selectedVariant = variants[variant] || variants.purple;

  return (
    <motion.button
      whileTap={!disabled && !loading ? { scale: 0.95 } : {}}
      whileHover={!disabled && !loading ? { scale: 1.03 } : {}}
      disabled={disabled || loading}
      type={type}
      onClick={onClick}
      className={`${baseClasses} ${selectedVariant} ${disabled ? "opacity-50 cursor-not-allowed" : ""} ${className}`}
    >
      {loading ? (
        <svg className="animate-spin h-4 w-4 text-current" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
      ) : children}
    </motion.button>
  );
}

export default NeonButton;
