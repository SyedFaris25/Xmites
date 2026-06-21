import React, { useState } from "react";
import PageTransition from "../components/layout/PageTransition.jsx";
import { useCollection } from "../hooks/useFirestore.js";
import GlassCard from "../components/ui/GlassCard.jsx";
import SearchBar from "../components/ui/SearchBar.jsx";
import StatusBadge from "../components/ui/StatusBadge.jsx";
import { SkeletonCard } from "../components/ui/LoadingSkeleton.jsx";
import { formatDate } from "../utils/helpers.js";
import { orderBy } from "firebase/firestore";

export function Announcements() {
  const [search, setSearch] = useState("");
  
  // Fetch announcements ordered by createdAt
  const queryConstraints = [orderBy("createdAt", "desc")];
  const { data: announcements = [], loading } = useCollection("announcements", queryConstraints);

  // Client-side sort: Pinned first, then high, then medium, then low
  const priorityWeight = {
    pinned: 4,
    high: 3,
    medium: 2,
    low: 1
  };

  const sortedList = [...announcements].sort((a, b) => {
    const weightA = priorityWeight[a.priority?.toLowerCase()] || 0;
    const weightB = priorityWeight[b.priority?.toLowerCase()] || 0;
    
    if (weightA !== weightB) {
      return weightB - weightA;
    }
    // If same weight, sort by createdAt descending
    const dateA = a.createdAt?.seconds || 0;
    const dateB = b.createdAt?.seconds || 0;
    return dateB - dateA;
  });

  const filteredList = sortedList.filter((item) =>
    item.title?.toLowerCase().includes(search.toLowerCase()) ||
    item.content?.toLowerCase().includes(search.toLowerCase()) ||
    item.category?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <PageTransition>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 text-left">
        {/* Header */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 mb-12 border-b border-gray-900 pb-6">
          <div>
            <h1 className="font-display text-2xl uppercase tracking-widest text-white font-black">
              Platform Bulletins
            </h1>
            <p className="text-2xs text-gray-500 font-sans mt-2">
              LATEST UPDATES, PATCH NOTES, AND TOURNAMENT SHUFFLES
            </p>
          </div>

          {/* SearchBar */}
          <div className="w-full md:w-80">
            <SearchBar value={search} onChange={setSearch} placeholder="Filter bulletins..." />
          </div>
        </div>

        {/* Listings */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : filteredList.length === 0 ? (
          <div className="py-16 text-center text-gray-500 font-display uppercase tracking-widest text-xs">
            No bulletins match your filter keyword.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredList.map((ann) => (
              <GlassCard 
                key={ann.id} 
                glow={ann.priority === "pinned" ? "pink" : "purple"}
                className={`relative p-6 border-gray-800 flex flex-col justify-between min-h-[220px] ${
                  ann.priority === "pinned" ? "bg-cyber-pink/5" : ""
                }`}
              >
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <span className="font-display text-[9px] uppercase tracking-widest text-cyber-cyan font-bold">
                      {ann.category || "General Update"}
                    </span>
                    <StatusBadge status={ann.priority} />
                  </div>
                  
                  <h3 className="font-display text-xs font-bold uppercase tracking-wider text-white">
                    {ann.title}
                  </h3>
                  
                  <p className="text-2xs text-gray-400 font-sans mt-2.5 whitespace-pre-line leading-relaxed">
                    {ann.content}
                  </p>
                </div>

                <div className="text-3xs font-display uppercase tracking-wider text-gray-600 border-t border-gray-900/50 mt-4 pt-3">
                  Published: {formatDate(ann.createdAt)}
                </div>
              </GlassCard>
            ))}
          </div>
        )}
      </div>
    </PageTransition>
  );
}

export default Announcements;
