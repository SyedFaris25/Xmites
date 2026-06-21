import React from "react";
import { useParams, Link } from "react-router-dom";
import { useDocument } from "../hooks/useFirestore.js";
import PageTransition from "../components/layout/PageTransition.jsx";
import GlassCard from "../components/ui/GlassCard.jsx";
import { Award, User, Zap } from "lucide-react";

export function PlayerProfile() {
  const { uid } = useParams();
  const { data: player, loading } = useDocument("users", uid);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 text-center text-xs font-display uppercase tracking-widest text-gray-600">
        Syncing Player Profile...
      </div>
    );
  }

  if (!player) {
    return (
      <div className="min-h-[60vh] flex flex-col justify-center items-center text-center">
        <h2 className="font-display text-lg uppercase tracking-widest text-cyber-pink">Player Not Found</h2>
        <Link to="/" className="text-xs text-gray-500 hover:underline mt-4">Back Home</Link>
      </div>
    );
  }

  return (
    <PageTransition>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 text-left">
        
        {/* Header Summary card */}
        <div className="relative rounded-2xl border border-gray-900 bg-cyber-dark/40 p-8 flex flex-col md:flex-row gap-8 items-center justify-between mb-10 shadow-lg">
          <div className="flex items-center gap-6">
            <div className="h-20 w-20 rounded-full bg-cyber-purple/10 border border-cyber-purple/20 flex items-center justify-center shrink-0 shadow-neon-purple">
              {player.photoURL ? (
                <img src={player.photoURL} alt={player.name} className="h-full w-full object-cover rounded-full" />
              ) : (
                <User className="h-10 w-10 text-cyber-glow" />
              )}
            </div>
            
            <div>
              <span className="font-display text-4xs uppercase tracking-widest text-gray-500 font-bold block">
                COMPETITIVE PLAYER
              </span>
              <h1 className="font-display text-xl sm:text-2xl font-black uppercase tracking-wider text-white mt-1">
                {player.name}
              </h1>
              <p className="text-2xs text-gray-500 font-mono mt-1">
                UID: {player.id || player.uid}
              </p>
            </div>
          </div>

          {/* Stats Deck */}
          <div className="flex gap-4 border border-gray-900 p-4 rounded-xl bg-black/40 text-center font-display uppercase shrink-0">
            <div>
              <span className="block text-gray-600 text-4xs">Matches</span>
              <span className="text-gray-300 font-bold text-base">{player.matchesPlayed ?? 0}</span>
            </div>
            <div className="border-l border-gray-900 px-4">
              <span className="block text-gray-600 text-4xs">Wins</span>
              <span className="text-emerald-400 font-bold text-base">{player.wins ?? 0}</span>
            </div>
            <div className="border-l border-gray-900 px-4">
              <span className="block text-gray-600 text-4xs">Losses</span>
              <span className="text-cyber-pink font-bold text-base">{player.losses ?? 0}</span>
            </div>
            <div className="border-l border-gray-900 pl-4">
              <span className="block text-gray-600 text-4xs">XP Rating</span>
              <span className="text-cyber-cyan font-black text-base">{player.points ?? 0} XP</span>
            </div>
          </div>
        </div>

        {/* Achievements list */}
        <div className="max-w-2xl">
          <h3 className="font-display text-xs uppercase tracking-widest text-cyber-cyan border-b border-gray-900 pb-2 mb-6">
            Achievements & Badges
          </h3>

          {(!player.achievements || player.achievements.length === 0) ? (
            <div className="py-12 text-center text-gray-600 font-display uppercase tracking-widest text-[10px] border border-dashed border-gray-900 rounded-xl">
              No badges unlocked in this season yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {player.achievements.map((ach, idx) => (
                <GlassCard key={idx} glow="purple" className="p-4 border-gray-800 text-left flex gap-4 items-center">
                  <span className="text-2xl h-10 w-10 bg-cyber-purple/10 border border-cyber-purple/20 rounded-lg flex items-center justify-center">
                    {ach.icon || "🏆"}
                  </span>
                  <div>
                    <h4 className="font-display text-xs font-bold text-gray-200">
                      {ach.title}
                    </h4>
                    <p className="text-3xs text-gray-500 font-sans mt-0.5">
                      {ach.description}
                    </p>
                  </div>
                </GlassCard>
              ))}
            </div>
          )}
        </div>

      </div>
    </PageTransition>
  );
}

export default PlayerProfile;
