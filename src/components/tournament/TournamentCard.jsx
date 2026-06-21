import React from "react";
import { Link } from "react-router-dom";
import GlassCard from "../ui/GlassCard.jsx";
import NeonButton from "../ui/NeonButton.jsx";
import StatusBadge from "../ui/StatusBadge.jsx";
import { formatDate } from "../../utils/helpers.js";

export function TournamentCard({ tournament, gameName = "Arena Title" }) {
  return (
    <GlassCard glow="purple" className="relative group overflow-hidden p-0 rounded-2xl flex flex-col h-[380px]">
      {/* Banner Cover */}
      <div className="relative w-full h-40 overflow-hidden shrink-0">
        <img
          src={tournament.banner || "https://images.unsplash.com/photo-1511512578047-dfb367046420?q=80&w=800"}
          alt={tournament.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-cyber-black to-transparent" />
        <div className="absolute top-4 right-4 z-10">
          <StatusBadge status={tournament.status} />
        </div>
      </div>

      {/* Details Content */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <span className="font-display text-4xs uppercase tracking-widest text-cyber-cyan font-black">
            {gameName}
          </span>
          <h3 className="font-display text-xs font-bold uppercase tracking-wider text-white mt-1 truncate">
            {tournament.title}
          </h3>
          <p className="text-2xs text-gray-400 font-sans mt-2 line-clamp-2">
            {tournament.description || "Compete in standard esports bracket systems to claim victory."}
          </p>
        </div>

        <div className="flex flex-col gap-4 mt-4 pt-4 border-t border-gray-900">
          <div className="flex justify-between items-center text-3xs font-display uppercase tracking-wider text-gray-500">
            <span>Date: {formatDate(tournament.startDate)}</span>
            <span>Prize: {tournament.prizePool || "TBD"}</span>
          </div>

          <Link to={`/tournaments/${tournament.id}`}>
            <NeonButton variant="purple" className="w-full py-2.5 text-2xs">
              View Tournament
            </NeonButton>
          </Link>
        </div>
      </div>
    </GlassCard>
  );
}

export default TournamentCard;
