import React from "react";
import GlassCard from "../ui/GlassCard.jsx";
import { Users, Trophy, Gamepad, Award } from "lucide-react";

export function StatsSection() {
  const statsList = [
    { 
      label: "Active Players", 
      count: "12,480", 
      desc: "Gamers currently registered", 
      icon: Users, 
      color: "text-cyber-glow bg-cyber-purple/10 border-cyber-purple/20 shadow-neon-purple" 
    },
    { 
      label: "Vanguard Squads", 
      count: "842", 
      desc: "Verified teams locked in", 
      icon: Award, 
      color: "text-cyber-cyan bg-cyber-cyan/10 border-cyber-cyan/20 shadow-neon-cyan" 
    },
    { 
      label: "Supported Titles", 
      count: "18", 
      desc: "Competitive titles catalogued", 
      icon: Gamepad, 
      color: "text-blue-400 bg-blue-500/10 border-blue-500/20" 
    },
    { 
      label: "Tournaments Completed", 
      count: "1,204", 
      desc: "Finished competitive seasons", 
      icon: Trophy, 
      color: "text-cyber-pink bg-cyber-pink/10 border-cyber-pink/20 shadow-neon-pink" 
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4">
      <div className="text-center mb-12">
        <h2 className="font-display text-xl uppercase tracking-widest text-white font-black">
          Arena Database Analytics
        </h2>
        <p className="text-2xs text-gray-500 font-sans mt-2">
          REAL-TIME PERFORMANCE STATISTICS ENGINES
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsList.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <GlassCard key={idx} hoverEffect={true} glow="none" className="flex flex-col items-center text-center p-6 border-gray-800">
              <div className={`h-12 w-12 rounded-xl flex items-center justify-center mb-4 border ${stat.color}`}>
                <Icon className="h-5 w-5" />
              </div>
              <span className="font-display text-2xl font-black text-white">{stat.count}</span>
              <h4 className="font-display text-[10px] text-gray-400 font-bold uppercase tracking-wider mt-1.5">
                {stat.label}
              </h4>
              <p className="text-4xs text-gray-500 font-sans mt-1">
                {stat.desc}
              </p>
            </GlassCard>
          );
        })}
      </div>
    </div>
  );
}

export default StatsSection;
