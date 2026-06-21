import React, { useState } from "react";
import PageTransition from "../components/layout/PageTransition.jsx";
import { useCollection } from "../hooks/useFirestore.js";
import TournamentCard from "../components/tournament/TournamentCard.jsx";
import SearchBar from "../components/ui/SearchBar.jsx";
import { SkeletonCard } from "../components/ui/LoadingSkeleton.jsx";

export function TournamentList() {
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterGame, setFilterGame] = useState("all");

  const { data: tournaments = [], loading: tLoading } = useCollection("tournaments");
  const { data: games = [] } = useCollection("games");

  const getGameName = (gameId) => {
    const game = games.find((g) => g.id === gameId);
    return game ? game.name : "Competitive Title";
  };

  const filteredTournaments = tournaments.filter((t) => {
    const matchesSearch = t.title?.toLowerCase().includes(search.toLowerCase()) ||
                          t.description?.toLowerCase().includes(search.toLowerCase());
                          
    const matchesStatus = filterStatus === "all" || t.status?.toLowerCase() === filterStatus;
    const matchesGame = filterGame === "all" || t.gameId === filterGame;

    return matchesSearch && matchesStatus && matchesGame;
  });

  return (
    <PageTransition>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 text-left">
        {/* Header */}
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 mb-12 border-b border-gray-900 pb-6">
          <div>
            <h1 className="font-display text-2xl uppercase tracking-widest text-white font-black">
              Esports Tournaments
            </h1>
            <p className="text-2xs text-gray-500 font-sans mt-2">
              COMPETE IN SINGLE ELIMINATION, DOUBLE ELIMINATION, ROUND ROBIN, AND SWISS SEASONS
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto">
            {/* Search */}
            <div className="w-full sm:w-60">
              <SearchBar value={search} onChange={setSearch} placeholder="Search tournaments..." />
            </div>

            {/* State selector */}
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="bg-cyber-black/60 border border-gray-800 focus:border-cyber-purple/50 focus:shadow-neon-purple rounded-xl px-4 py-3 text-xs font-display uppercase tracking-wider text-gray-400 outline-none cursor-pointer"
            >
              <option value="all">All States</option>
              <option value="upcoming">Upcoming</option>
              <option value="registration_open">Open Regs</option>
              <option value="live">Live</option>
              <option value="completed">Completed</option>
            </select>

            {/* Game selector */}
            <select
              value={filterGame}
              onChange={(e) => setFilterGame(e.target.value)}
              className="bg-cyber-black/60 border border-gray-800 focus:border-cyber-purple/50 focus:shadow-neon-purple rounded-xl px-4 py-3 text-xs font-display uppercase tracking-wider text-gray-400 outline-none cursor-pointer"
            >
              <option value="all">All Games</option>
              {games.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Listings */}
        {tLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : filteredTournaments.length === 0 ? (
          <div className="py-16 text-center text-gray-500 font-display uppercase tracking-widest text-xs">
            No active tournaments match your filtering conditions.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {filteredTournaments.map((t) => (
              <TournamentCard key={t.id} tournament={t} gameName={getGameName(t.gameId)} />
            ))}
          </div>
        )}
      </div>
    </PageTransition>
  );
}

export default TournamentList;
