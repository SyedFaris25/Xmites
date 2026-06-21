import React from "react";
import { Link } from "react-router-dom";
import { useCollection } from "../../hooks/useFirestore.js";
import { limit, where } from "firebase/firestore";
import GlassCard from "../ui/GlassCard.jsx";
import NeonButton from "../ui/NeonButton.jsx";
import StatusBadge from "../ui/StatusBadge.jsx";
import { SkeletonCard } from "../ui/LoadingSkeleton.jsx";
import { formatDate } from "../../utils/helpers.js";

export function UpcomingEvents() {
  // Query upcoming community events
  const constraints = [where("status", "==", "upcoming"), limit(2)];
  const { data: events = [], loading } = useCollection("events", constraints);

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-7xl mx-auto px-4 mt-8">
        {Array.from({ length: 2 }).map((_, i) => <SkeletonCard key={i} />)}
      </div>
    );
  }

  if (events.length === 0) {
    return (
      <div className="py-12 text-center text-xs font-display uppercase tracking-widest text-gray-600">
        No community events scheduled.
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4">
      <div className="text-center mb-12">
        <h2 className="font-display text-xl uppercase tracking-widest text-white font-black">
          Community Events
        </h2>
        <p className="text-2xs text-gray-500 font-sans mt-2">
          JOIN GAMING WORKSHOPS, MEETUPS, AND LIVESTREAMS
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {events.map((e) => (
          <GlassCard key={e.id} glow="cyan" className="relative group overflow-hidden p-0 rounded-2xl flex flex-col sm:flex-row h-auto sm:h-56">
            {/* Image */}
            <div className="relative w-full sm:w-48 h-40 sm:h-full overflow-hidden shrink-0">
              <img
                src={e.image || "https://images.unsplash.com/photo-1540575467063-178a50c2df87?q=80&w=800"}
                alt={e.title}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-cyber-black/80 to-transparent hidden sm:block" />
            </div>

            {/* Content */}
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
                  {e.description || "Join our community members in this workshop session."}
                </p>
              </div>

              <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-900/50">
                <span className="text-3xs font-display uppercase tracking-wider text-gray-500">
                  {formatDate(e.date)}
                </span>
                <Link to="/events">
                  <NeonButton variant="cyan" className="px-4 py-1.5 text-3xs font-bold">
                    View Details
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

export default UpcomingEvents;
