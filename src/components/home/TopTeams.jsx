import React from "react";
import { useCollection } from "../../hooks/useFirestore.js";
import { limit, orderBy } from "firebase/firestore";
import GlassCard from "../ui/GlassCard.jsx";
import { Shield, Sparkles } from "lucide-react";

export function TopTeams() {
  // Query top 5 teams by points
  const constraints = [orderBy("points", "desc"), limit(5)];
  const { data: teams = [] } = useCollection("teams", constraints);

  // Fallback demo teams
  const demoTeams = [
    { id: "demo-t1", teamName: "Sentinels X", wins: 45, losses: 12, points: 285 },
    { id: "demo-t2", teamName: "Natus Vincere", wins: 38, losses: 15, points: 242 },
    { id: "demo-t3", teamName: "Furia Gaming", wins: 32, losses: 18, points: 210 },
    { id: "demo-t4", teamName: "LOUD Esports", wins: 28, losses: 20, points: 188 },
    { id: "demo-t5", teamName: "GodLike Esports", wins: 25, losses: 22, points: 165 }
  ];

  const list = teams.length > 0 ? teams : demoTeams;

  return (
    <div className="max-w-xl mx-auto px-4">
      <div className="text-center mb-12">
        <h2 className="font-display text-xl uppercase tracking-widest text-white font-black">
          Top Leaderboard Teams
        </h2>
        <p className="text-2xs text-gray-500 font-sans mt-2">
          RANKING OF THE HIGHEST ACCUMULATED COMPETITIVE TEAM POINTS
        </p>
      </div>

      <GlassCard glow="cyan" className="p-4 border-gray-800">
        <div className="flex flex-col gap-3 text-left">
          {list.map((team, idx) => (
            <div 
              key={team.id} 
              className="flex items-center justify-between p-3 rounded-xl border border-gray-900 bg-black/20 hover:border-cyber-cyan/30 transition-all duration-300"
            >
              {/* Pos & Name */}
              <div className="flex items-center gap-4">
                <span className="font-display text-sm font-black text-gray-500 w-6 text-center">
                  #{idx + 1}
                </span>
                <div className="h-9 w-9 rounded-lg bg-cyber-cyan/10 border border-cyber-cyan/20 flex items-center justify-center shrink-0">
                  <Shield className="h-4.5 w-4.5 text-cyber-cyan" />
                </div>
                <div>
                  <h4 className="font-display text-xs font-bold text-gray-200">
                    {team.teamName || team.name}
                  </h4>
                  <span className="text-4xs text-gray-500 uppercase tracking-widest font-mono">
                    Record: {team.wins}W - {team.losses}L
                  </span>
                </div>
              </div>

              {/* Points */}
              <div className="flex items-center gap-1.5">
                <span className="font-display text-xs font-black text-cyber-cyan">
                  {team.points}
                </span>
                <span className="font-display text-4xs uppercase tracking-widest text-gray-600">
                  PTS
                </span>
                {idx === 0 && <Sparkles className="h-3.5 w-3.5 text-yellow-500 ml-1 animate-pulse" />}
              </div>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}

export default TopTeams;
