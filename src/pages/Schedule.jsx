import React, { useState } from "react";
import PageTransition from "../components/layout/PageTransition.jsx";
import { useCollection } from "../hooks/useFirestore.js";
import GlassCard from "../components/ui/GlassCard.jsx";
import SearchBar from "../components/ui/SearchBar.jsx";
import StatusBadge from "../components/ui/StatusBadge.jsx";
import { SkeletonRow } from "../components/ui/LoadingSkeleton.jsx";
import { formatDate } from "../utils/helpers.js";
import { Clock, PlayCircle } from "lucide-react";

export function Schedule() {
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const { data: schedules = [], loading } = useCollection("schedules");

  const filteredSchedule = schedules.filter((s) => {
    const matchesSearch = 
      s.teamA?.toLowerCase().includes(search.toLowerCase()) ||
      s.teamB?.toLowerCase().includes(search.toLowerCase()) ||
      s.game?.toLowerCase().includes(search.toLowerCase());

    const matchesStatus = filterStatus === "all" || s.status?.toLowerCase() === filterStatus;

    return matchesSearch && matchesStatus;
  });

  return (
    <PageTransition>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 text-left">
        {/* Header */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 mb-12 border-b border-gray-900 pb-6">
          <div>
            <h1 className="font-display text-2xl uppercase tracking-widest text-white font-black">
              Arena Schedule
            </h1>
            <p className="text-2xs text-gray-500 font-sans mt-2">
              TIMELINES AND OUTCOMES OF ACTIVE SIMULATIONS
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
            {/* Search */}
            <div className="w-full sm:w-60">
              <SearchBar value={search} onChange={setSearch} placeholder="Filter schedule..." />
            </div>

            {/* Status Dropdown */}
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="bg-cyber-black/60 border border-gray-800 focus:border-cyber-purple/50 focus:shadow-neon-purple rounded-xl px-4 py-3 text-xs font-display uppercase tracking-wider text-gray-400 outline-none cursor-pointer"
            >
              <option value="all">All States</option>
              <option value="upcoming">Upcoming</option>
              <option value="live">Live</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        </div>

        {/* Schedule list */}
        {loading ? (
          <GlassCard glow="none" className="p-0 border-gray-900 bg-cyber-dark/10">
            {Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} cols={4} />)}
          </GlassCard>
        ) : filteredSchedule.length === 0 ? (
          <div className="py-16 text-center text-gray-500 font-display uppercase tracking-widest text-xs">
            No matches scheduled matching your parameters.
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {filteredSchedule.map((item) => (
              <GlassCard 
                key={item.id} 
                glow={item.status === "live" ? "cyan" : "purple"} 
                className="relative py-4 px-6 border-gray-950 flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
                hoverEffect={true}
              >
                {/* Game & Date */}
                <div className="flex items-center gap-4 min-w-[200px]">
                  <div className="h-10 w-10 rounded-lg bg-cyber-purple/10 border border-cyber-purple/20 flex items-center justify-center shrink-0">
                    <Clock className="h-4.5 w-4.5 text-cyber-glow" />
                  </div>
                  <div>
                    <span className="font-display text-[9px] uppercase tracking-widest text-cyber-cyan font-bold block">
                      {item.game || "Apex Legends"}
                    </span>
                    <span className="text-3xs text-gray-500 font-mono">
                      {formatDate(item.date)} @ {item.time || "18:00 UTC"}
                    </span>
                  </div>
                </div>

                {/* Matchup */}
                <div className="flex-1 flex items-center justify-center gap-6">
                  <span className="font-display text-xs font-bold text-gray-100 text-right w-28 sm:w-36 truncate">
                    {item.teamA || "Team Alpha"}
                  </span>
                  <div className="flex flex-col items-center gap-1">
                    <span className="font-display text-[9px] font-bold text-gray-600 border border-gray-900 px-2.5 py-0.5 rounded bg-black/40">
                      VS
                    </span>
                    {item.status === "live" && (
                      <span className="inline-flex items-center gap-1 text-[8px] font-display uppercase tracking-widest text-red-500">
                        <PlayCircle className="h-3 w-3 animate-pulse" /> Live
                      </span>
                    )}
                  </div>
                  <span className="font-display text-xs font-bold text-gray-100 text-left w-28 sm:w-36 truncate">
                    {item.teamB || "Team Bravo"}
                  </span>
                </div>

                {/* Status & Outcome */}
                <div className="flex items-center justify-between md:justify-end gap-6 w-full md:w-auto border-t md:border-t-0 border-gray-900/50 pt-3 md:pt-0">
                  {item.status === "completed" && item.result ? (
                    <div className="text-right">
                      <span className="text-[10px] font-display uppercase tracking-widest text-gray-500 block">Outcome</span>
                      <span className="font-display text-xs font-bold text-cyber-cyan">{item.result}</span>
                    </div>
                  ) : (
                    <StatusBadge status={item.status} />
                  )}
                </div>
              </GlassCard>
            ))}
          </div>
        )}
      </div>
    </PageTransition>
  );
}

export default Schedule;
