import React from "react";
import { Link } from "react-router-dom";
import { Play, Calendar, Trophy } from "lucide-react";
import NeonButton from "../ui/NeonButton.jsx";

export function HeroSection() {
  return (
    <div className="relative overflow-hidden py-24 sm:py-32 flex flex-col justify-center items-center text-center">
      {/* Background radial overlay */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(157,78,221,0.15),transparent_60%)] pointer-events-none -z-10" />

      {/* Hero Badge */}
      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-cyber-purple/30 bg-cyber-purple/5 text-cyber-glow mb-6 animate-pulse select-none">
        <Trophy className="h-3 w-3" />
        <span className="font-display text-[9px] uppercase tracking-widest font-bold">The Premium Cyber Esports League</span>
      </div>

      {/* Main Headline */}
      <h1 className="font-display text-4xl sm:text-6xl font-black uppercase tracking-wider text-white max-w-4xl select-none leading-tight">
        ENTER THE <br className="sm:hidden" />
        <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyber-purple via-cyber-glow to-cyber-cyan filter drop-shadow-[0_0_20px_rgba(157,78,221,0.5)]">
          CYBER ARENA
        </span>
      </h1>

      {/* Paragraph */}
      <p className="font-sans text-sm sm:text-base text-gray-400 max-w-2xl mt-6 px-4 leading-relaxed">
        Compete in high-stakes tournaments, form professional teams, track matches in real-time, and climb the global leaderboard. The next generation of esports management is here.
      </p>

      {/* Call to Actions */}
      <div className="flex flex-col sm:flex-row items-center gap-4 mt-10">
        <Link to="/tournaments">
          <NeonButton variant="purple" className="px-8 py-3.5 text-xs font-bold gap-2">
            Browse Tournaments <Play className="h-3 w-3 fill-current" />
          </NeonButton>
        </Link>
        <Link to="/events">
          <NeonButton variant="outline" className="px-8 py-3.5 text-xs font-bold gap-2">
            Community Events <Calendar className="h-3.5 w-3.5" />
          </NeonButton>
        </Link>
      </div>

      {/* Micro-stats cards under hero */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 mt-16 max-w-4xl w-full px-4">
        {[
          { label: "Active Players", value: "24.5K+", glow: "purple" },
          { label: "Tournaments Played", value: "1.2K+", glow: "cyan" },
          { label: "Prize Pool Distributed", value: "$450K+", glow: "pink" },
          { label: "Completed Matches", value: "85.2K+", glow: "purple" }
        ].map((stat, idx) => (
          <div key={idx} className="border border-gray-900 bg-cyber-dark/10 backdrop-blur-sm p-4 rounded-xl flex flex-col items-center">
            <span className="font-display text-lg sm:text-2xl font-black text-white">{stat.value}</span>
            <span className="font-display text-[9px] text-gray-600 uppercase tracking-widest mt-1">{stat.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default HeroSection;
