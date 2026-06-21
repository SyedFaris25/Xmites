import React from "react";

export function StatusBadge({ status, className = "" }) {
  const normalized = status?.toLowerCase() || "";

  // Styling maps
  const styles = {
    // Tournaments & Events
    upcoming: "bg-blue-500/10 text-blue-400 border-blue-500/30",
    registration_open: "bg-cyber-cyan/10 text-cyber-cyan border-cyber-cyan/30 shadow-[0_0_8px_rgba(0,245,212,0.15)]",
    live: "bg-red-500/10 text-red-400 border-red-500/30 animate-pulse",
    completed: "bg-gray-800/50 text-gray-500 border-gray-800",
    cancelled: "bg-gray-900 text-gray-600 border-gray-900",

    // Registrations & Contacts
    pending: "bg-amber-500/10 text-amber-400 border-amber-500/30",
    approved: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
    rejected: "bg-cyber-pink/10 text-cyber-pink border-cyber-pink/30",
    unread: "bg-rose-500/10 text-rose-400 border-rose-500/30",
    read: "bg-indigo-500/10 text-indigo-400 border-indigo-500/30",
    resolved: "bg-green-500/10 text-green-400 border-green-500/30",
    
    // Team roles
    admin: "bg-cyber-purple/10 text-cyber-glow border-cyber-purple/30 shadow-[0_0_8px_rgba(157,78,221,0.15)]",
    user: "bg-gray-800/30 text-gray-400 border-gray-800/50",
  };

  const selected = styles[normalized] || "bg-gray-800 text-gray-400 border-gray-700";

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-display uppercase tracking-widest border ${selected} ${className}`}>
      {normalized.replace("_", " ")}
    </span>
  );
}

export default StatusBadge;
