import React from "react";
import PageTransition from "../components/layout/PageTransition.jsx";
import { useCollection } from "../hooks/useFirestore.js";
import DataTable from "../components/ui/DataTable.jsx";
import { orderBy, limit } from "firebase/firestore";
import { Shield } from "lucide-react";

export function Leaderboard() {
  // Query users ordered by points limit 50
  const constraints = [orderBy("points", "desc"), limit(50)];
  const { data: users = [], loading } = useCollection("users", constraints);

  const columns = [
    {
      header: "Rank",
      headerClass: "w-20 text-center",
      cellClass: "text-center font-display font-black text-xs text-gray-500",
      cell: (row, idx) => {
        if (idx === 0) return <span className="text-yellow-500 font-bold">#1 🏆</span>;
        if (idx === 1) return <span className="text-slate-300 font-bold">#2</span>;
        if (idx === 2) return <span className="text-amber-600 font-bold">#3</span>;
        return `#${idx + 1}`;
      }
    },
    {
      header: "Player",
      accessor: "name",
      cellClass: "font-display font-bold text-gray-200",
      cell: (row) => (
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-full bg-cyber-purple/10 border border-cyber-purple/20 flex items-center justify-center shrink-0">
            {row.photoURL ? (
              <img src={row.photoURL} alt={row.name} className="h-full w-full object-cover rounded-full" />
            ) : (
              <span className="text-2xs font-display text-cyber-glow">{row.name?.charAt(0).toUpperCase()}</span>
            )}
          </div>
          <span className="truncate max-w-[150px]">{row.name}</span>
        </div>
      )
    },
    {
      header: "Matches",
      accessor: "matchesPlayed",
      headerClass: "text-center",
      cellClass: "text-center font-mono text-xs",
    },
    {
      header: "Wins",
      accessor: "wins",
      headerClass: "text-center text-emerald-400",
      cellClass: "text-center text-emerald-400 font-mono text-xs",
    },
    {
      header: "Losses",
      accessor: "losses",
      headerClass: "text-center text-cyber-pink",
      cellClass: "text-center text-cyber-pink font-mono text-xs",
    },
    {
      header: "XP Points",
      accessor: "points",
      headerClass: "text-center text-cyber-cyan font-black",
      cellClass: "text-center text-cyber-cyan font-display font-black text-xs",
      cell: (row) => `${row.points} PTS`
    }
  ];

  return (
    <PageTransition>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 text-left">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="font-display text-2xl uppercase tracking-widest text-white font-black">
            Global Rankings
          </h1>
          <p className="text-2xs text-gray-500 font-sans mt-2">
            RANKING BOARD OF COMPETING ESCRIM PLAYERS
          </p>
        </div>

        <div className="max-w-4xl mx-auto">
          <DataTable 
            columns={columns} 
            data={users} 
            loading={loading} 
            emptyMessage="No players recorded on the simulation decks." 
          />
        </div>
      </div>
    </PageTransition>
  );
}

export default Leaderboard;
