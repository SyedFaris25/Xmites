import React from "react";
import { Link } from "react-router-dom";
import { useCollection } from "../../hooks/useFirestore.js";
import { limit, where, orderBy } from "firebase/firestore";
import GlassCard from "../ui/GlassCard.jsx";
import NeonButton from "../ui/NeonButton.jsx";
import StatusBadge from "../ui/StatusBadge.jsx";
import { SkeletonCard } from "../ui/LoadingSkeleton.jsx";
import { formatDate } from "../../utils/helpers.js";

export function FeaturedTournaments() {
  // Query upcoming tournaments, limit to 3
  const tournamentConstraints = [
    where("status", "in", ["upcoming", "registration_open", "live"]),
    limit(3)
  ];
  
  const { data: tournaments = [], loading: tLoading } = useCollection("tournaments", tournamentConstraints);
  const { data: games = [] } = useCollection("games");

  if (tLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-7xl mx-auto px-4 mt-8">
        {Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)}
      </div>
    );
  }

  const getGameName = (gameId) => {
    const game = games.find((g) => g.id === gameId);
    return game ? game.name : "Competitive Title";
  };

  if (tournaments.length === 0) {
    return (
      <div className="py-12 text-center text-xs font-display uppercase tracking-widest text-gray-600">
        No active tournaments scheduled. Check back soon!
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4">
      <div className="text-center mb-12">
        <h2 className="font-display text-xl uppercase tracking-widest text-white font-black">
          Active Tournaments
        </h2>
        <p className="text-2xs text-gray-500 font-sans mt-2">
          JOIN OPEN REGISTRATIONS AND WATCH LIVE MATCHES
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {tournaments.map((t) => (
          <GlassCard key={t.id} glow="purple" className="relative group overflow-hidden p-0 rounded-2xl flex flex-col h-[380px]">
            {/* Banner */}
            <div className="relative w-full h-40 overflow-hidden">
              <img
                src={t.banner || "https://images.unsplash.com/photo-1511512578047-dfb367046420?q=80&w=800"}
                alt={t.title}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-cyber-black to-transparent" />
              <div className="absolute top-4 right-4 z-10">
                <StatusBadge status={t.status} />
              </div>
            </div>

            {/* Content */}
            <div className="p-5 flex-1 flex flex-col justify-between">
              <div>
                <span className="font-display text-4xs uppercase tracking-widest text-cyber-cyan font-black">
                  {getGameName(t.gameId)}
                </span>
                <h3 className="font-display text-xs font-bold uppercase tracking-wider text-white mt-1">
                  {t.title}
                </h3>
                <p className="text-2xs text-gray-400 font-sans mt-2 line-clamp-2">
                  {t.description || "Register with your squad now to claim the championship title."}
                </p>
              </div>

              <div className="flex flex-col gap-4 mt-4 pt-4 border-t border-gray-900">
                <div className="flex justify-between items-center text-3xs font-display uppercase tracking-wider text-gray-500">
                  <span>Starts: {formatDate(t.startDate)}</span>
                  <span>Prize: {t.prizePool || "TBD"}</span>
                </div>
                
                <Link to={`/tournaments/${t.id}`}>
                  <NeonButton variant="purple" className="w-full py-2.5 text-2xs">
                    View Tournament
                  </NeonButton>
                </Link>
              </div>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}

export default FeaturedTournaments;
