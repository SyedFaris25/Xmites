import React, { useState } from "react";
import PageTransition from "../components/layout/PageTransition.jsx";
import { useCollection } from "../hooks/useFirestore.js";
import GlassCard from "../components/ui/GlassCard.jsx";
import NeonButton from "../components/ui/NeonButton.jsx";
import SearchBar from "../components/ui/SearchBar.jsx";
import StatusBadge from "../components/ui/StatusBadge.jsx";
import { SkeletonCard } from "../components/ui/LoadingSkeleton.jsx";
import { formatDate } from "../utils/helpers.js";

export function Events() {
  const [search, setSearch] = useState("");
  const { data: events = [], loading } = useCollection("events");

  const filteredEvents = events.filter((e) =>
    e.title?.toLowerCase().includes(search.toLowerCase()) ||
    e.description?.toLowerCase().includes(search.toLowerCase()) ||
    e.location?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <PageTransition>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 text-left">
        {/* Header */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 mb-12 border-b border-gray-900 pb-6">
          <div>
            <h1 className="font-display text-2xl uppercase tracking-widest text-white font-black">
              Community Events
            </h1>
            <p className="text-2xs text-gray-500 font-sans mt-2">
              NON-COMPETITIVE GATHERINGS, LAN INVITATIONALS, AND LAB TRAINING
            </p>
          </div>

          <div className="w-full md:w-80">
            <SearchBar value={search} onChange={setSearch} placeholder="Filter events..." />
          </div>
        </div>

        {/* Listings */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="py-16 text-center text-gray-500 font-display uppercase tracking-widest text-xs">
            No community events currently registered.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredEvents.map((e) => (
              <GlassCard key={e.id} glow="cyan" className="relative group overflow-hidden p-0 rounded-2xl flex flex-col sm:flex-row h-auto sm:h-52 border-gray-800" hoverEffect={true}>
                {/* Cover Image */}
                <div className="relative w-full sm:w-44 h-40 sm:h-full overflow-hidden shrink-0">
                  <img
                    src={e.image || "https://images.unsplash.com/photo-1540575467063-178a50c2df87?q=80&w=800"}
                    alt={e.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-cyber-black/80 to-transparent hidden sm:block" />
                </div>

                {/* Details */}
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start gap-2">
                      <span className="font-display text-4xs uppercase tracking-widest text-cyber-cyan font-black">
                        {e.location || "Online"}
                      </span>
                      <StatusBadge status={e.status} />
                    </div>
                    <h3 className="font-display text-xs font-bold uppercase tracking-wider text-white mt-1">
                      {e.title}
                    </h3>
                    <p className="text-2xs text-gray-400 font-sans mt-2 line-clamp-2">
                      {e.description || "Interactive session with gaming organizers."}
                    </p>
                  </div>

                  <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-900/50">
                    <span className="text-3xs font-display uppercase tracking-wider text-gray-500">
                      Date: {formatDate(e.date)}
                    </span>
                    <span className="text-3xs font-display uppercase tracking-wider text-cyber-cyan font-bold">
                      {e.registrationFee || "Free Entry"}
                    </span>
                  </div>
                </div>
              </GlassCard>
            ))}
          </div>
        )}
      </div>
    </PageTransition>
  );
}

export default Events;
