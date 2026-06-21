import React from "react";
import { motion } from "framer-motion";

export function GlassCard({ children, className = "", hoverEffect = true, glow = "purple" }) {
  const glowClasses = {
    purple: "border-cyber-purple/20 hover:border-cyber-purple/50 hover:shadow-neon-purple",
    cyan: "border-cyber-cyan/20 hover:border-cyber-cyan/50 hover:shadow-neon-cyan",
    pink: "border-cyber-pink/20 hover:border-cyber-pink/50 hover:shadow-neon-pink",
    none: "border-gray-800"
  };

  const selectedGlow = glowClasses[glow] || glowClasses.purple;

  return (
    <motion.div
      whileHover={hoverEffect ? { y: -4, scale: 1.01 } : {}}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      className={`backdrop-blur-md bg-cyber-dark/40 border rounded-2xl p-6 transition-all duration-300 ${selectedGlow} ${className}`}
    >
      {children}
    </motion.div>
  );
}

export default GlassCard;
