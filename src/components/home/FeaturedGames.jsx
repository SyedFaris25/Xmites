import React from "react";
import { useCollection } from "../../hooks/useFirestore.js";
import { limit, where } from "firebase/firestore";
import GlassCard from "../ui/GlassCard.jsx";
import { SkeletonCard } from "../ui/LoadingSkeleton.jsx";

export function FeaturedGames() {
  // Query only active games, limit to 3
  const constraints = [where("status", "==", "active"), limit(3)];
  const { data: games = [], loading } = useCollection("games", constraints);

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-7xl mx-auto px-4">
        {Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)}
      </div>
    );
  }

  if (games.length === 0) {
    return (
      <div className="py-12 text-center text-xs font-display uppercase tracking-widest text-gray-600">
        No games registered on the platform.
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4">
      <div className="text-center mb-12">
        <h2 className="font-display text-xl uppercase tracking-widest text-white font-black">
          Featured Arena Games
        </h2>
        <p className="text-2xs text-gray-500 font-sans mt-2">
          COMPETE IN THE PLATFORM'S TOP-TIER COMPETITIVE TITLES
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {games.map((game) => (
          <GlassCard key={game.id} glow="purple" className="relative group overflow-hidden p-0 rounded-2xl flex flex-col h-[320px]">
            {/* Background Cover */}
            <div className="relative w-full h-48 overflow-hidden">
              <img
                src={game.image || "https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=800"}
                alt={game.name}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-cyber-black to-transparent" />
            </div>

            {/* Content Details */}
            <div className="p-5 flex-1 flex flex-col justify-between">
              <div>
                <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
                  {game.name}
                </h3>
                <p className="text-2xs text-gray-400 font-sans mt-1.5 line-clamp-2">
                  {game.description || "General competitive play guidelines apply."}
                </p>
              </div>
              <div className="font-display text-4xs uppercase tracking-widest text-cyber-cyan mt-4 font-black">
                Rules Verified
              </div>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}

export default FeaturedGames;
