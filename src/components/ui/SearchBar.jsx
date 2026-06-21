import React from "react";
import { Search } from "lucide-react";

export function SearchBar({ value, onChange, placeholder = "Search tournaments, teams, games...", className = "" }) {
  return (
    <div className={`relative flex items-center w-full ${className}`}>
      <Search className="absolute left-4 h-4 w-4 text-gray-500 pointer-events-none" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full bg-cyber-black/60 border border-gray-800 focus:border-cyber-purple/60 focus:shadow-neon-purple rounded-xl py-3 pl-12 pr-4 text-sm text-gray-200 placeholder-gray-500 outline-none transition-all duration-300"
      />
    </div>
  );
}

export default SearchBar;
