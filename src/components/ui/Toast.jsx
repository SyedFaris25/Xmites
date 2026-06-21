import React, { useEffect } from "react";
import { X, CheckCircle, AlertTriangle, XCircle, Info } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export function Toast({ isOpen, onClose, message, type = "success", duration = 4000 }) {
  useEffect(() => {
    if (isOpen && duration > 0) {
      const timer = setTimeout(() => {
        onClose();
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [isOpen, duration, onClose]);

  const icons = {
    success: <CheckCircle className="h-4 w-4 text-cyber-cyan" />,
    error: <XCircle className="h-4 w-4 text-cyber-pink" />,
    warning: <AlertTriangle className="h-4 w-4 text-amber-500" />,
    info: <Info className="h-4 w-4 text-cyber-glow" />
  };

  const borders = {
    success: "border-cyber-cyan/30 shadow-neon-cyan",
    error: "border-cyber-pink/30 shadow-neon-pink",
    warning: "border-amber-500/30 shadow-[0_0_10px_rgba(245,158,11,0.3)]",
    info: "border-cyber-purple/30 shadow-neon-purple"
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 50 }}
          className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 backdrop-blur-md bg-cyber-dark/90 border p-4 rounded-xl max-w-sm select-none ${borders[type]}`}
        >
          {icons[type]}
          <p className="text-xs font-sans text-gray-200 pr-1">{message}</p>
          <button onClick={onClose} className="text-gray-500 hover:text-white transition-colors cursor-pointer">
            <X className="h-3.5 w-3.5" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default Toast;
