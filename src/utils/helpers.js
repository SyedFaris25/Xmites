export function formatDate(timestamp) {
  if (!timestamp) return "TBD";
  const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
  });
}

export function formatTime(timestamp) {
  if (!timestamp) return "TBD";
  const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
  return date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit"
  });
}

export function truncateText(text, length = 100) {
  if (!text) return "";
  if (text.length <= length) return text;
  return `${text.slice(0, length)}...`;
}

export function getStatusColor(status) {
  const s = status?.toLowerCase() || "";
  if (s === "live") return "text-red-500 border-red-500/20 bg-red-500/10";
  if (s === "registration_open" || s === "approved") return "text-cyber-cyan border-cyber-cyan/20 bg-cyber-cyan/10";
  if (s === "upcoming" || s === "pending") return "text-amber-500 border-amber-500/20 bg-amber-500/10";
  return "text-gray-400 border-gray-800 bg-gray-800/10";
}
