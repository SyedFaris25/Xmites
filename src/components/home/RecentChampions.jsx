import React from "react";
import { useCollection } from "../../hooks/useFirestore.js";
import { limit, where } from "firebase/firestore";
import GlassCard from "../ui/GlassCard.jsx";
import { Award, Trophy } from "lucide-react";

export function RecentChampions() {
  // Query completed tournaments
  const constraints = [where("status", "==", "completed"), limit(3)];
  const { data: tournaments = [] } = useCollection("tournaments", constraints);

  // Fallback demo data if no tournaments completed yet
  const demoChampions = [
    {
      id: "demo-1",
      title: "Cyberpunk Invitational v1",
      gameName: "Valorant",
      champion: "Sentinels X",
      prize: "$10,000",
      stats: "12-0 Perfect Run"
    },
    {
      id: "demo-2",
      title: "Shadow Shroud Cup",
      gameName: "BGMI",
      champion: "GodLike Alpha",
      prize: "$5,000",
      stats: "184 Total Points"
    }
  ];

  const list = tournaments.length > 0 
    ? tournaments.map((t) => ({
        id: t.id,
        title: t.title,
        gameName: "Arena Title",
        champion: t.statsArchived?.standingsSummary?.[0]?.name || "TBD",
        prize: t.prizePool || "$1,000",
        stats: t.statsArchived?.completedMatches ? `${t.statsArchived.completedMatches} Matches Completed` : "Archived"
      }))
    : demoChampions;

  return (
    <div className="max-w-7xl mx-auto px-4">
      <div className="text-center mb-12">
        <h2 className="font-display text-xl uppercase tracking-widest text-white font-black">
          Recent Champions
        </h2>
        <p className="text-2xs text-gray-500 font-sans mt-2">
          HONORING THE VICTORIOUS TEAMS OF RECENT SIMULATIONS
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
        {list.map((c) => (
          <GlassCard key={c.id} glow="pink" className="flex items-center gap-6 p-6 border-gray-800">
            <div className="h-16 w-16 rounded-full bg-cyber-pink/10 border border-cyber-pink/30 flex items-center justify-center shrink-0 shadow-neon-pink">
              <Trophy className="h-7 w-7 text-cyber-pink animate-pulse" />
            </div>
            
            <div className="flex-1 text-left">
              <span className="font-display text-4xs uppercase tracking-widest text-gray-500">
                {c.gameName} CHAMPION
              </span>
              <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white mt-1">
                {c.champion}
              </h3>
              <p className="text-2xs text-gray-400 font-sans mt-0.5">
                {c.title} • {c.stats}
              </p>
              <div className="inline-flex items-center gap-1 text-[10px] text-cyber-pink mt-3 font-display uppercase tracking-widest font-black">
                <Award className="h-3.5 w-3.5" />
                Winner of {c.prize}
              </div>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}

export default RecentChampions;
