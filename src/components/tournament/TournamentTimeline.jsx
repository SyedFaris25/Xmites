import React from "react";
import { useCollection } from "../../hooks/useFirestore.js";
import { where, orderBy, limit } from "firebase/firestore";
import { Calendar, CheckCircle2, MessageSquare, Play, Trophy, Users } from "lucide-react";
import { formatDate } from "../../utils/helpers.js";

export function TournamentTimeline({ tournamentId }) {
  // Query activityFeed for items related to this tournament
  const queryConstraints = [
    where("relatedId", "==", tournamentId),
    orderBy("createdAt", "desc"),
    limit(20)
  ];
  
  const { data: activities = [], loading } = useCollection("activityFeed", queryConstraints);

  const getIcon = (type) => {
    switch (type) {
      case "tournament_created":
        return <Calendar className="h-4 w-4 text-blue-400" />;
      case "tournament_completed":
        return <Trophy className="h-4 w-4 text-cyber-glow" />;
      case "match_completed":
        return <CheckCircle2 className="h-4 w-4 text-cyber-cyan" />;
      case "registration_approved":
        return <Users className="h-4 w-4 text-cyber-cyan" />;
      case "announcement_created":
        return <MessageSquare className="h-4 w-4 text-amber-400" />;
      default:
        return <Play className="h-4 w-4 text-gray-500" />;
    }
  };

  if (loading) {
    return (
      <div className="py-8 text-center text-xs font-display uppercase tracking-widest text-gray-600">
        Syncing timeline...
      </div>
    );
  }

  if (activities.length === 0) {
    return (
      <div className="py-8 text-center text-xs font-display uppercase tracking-widest text-gray-600">
        No timeline events logged yet.
      </div>
    );
  }

  return (
    <div className="relative border-l border-gray-900 ml-4 pl-6 flex flex-col gap-6">
      {activities.map((act) => (
        <div key={act.id} className="relative flex flex-col gap-1">
          {/* Timeline Node Point */}
          <span className="absolute -left-[35px] top-0 flex h-6 w-6 items-center justify-center rounded-full bg-cyber-black border border-gray-800 shadow-[0_0_10px_rgba(0,0,0,0.8)] z-10">
            {getIcon(act.type)}
          </span>

          <span className="font-display text-4xs uppercase tracking-widest text-gray-500">
            {formatDate(act.createdAt)}
          </span>
          <h4 className="font-display text-xs font-bold text-gray-200">
            {act.title}
          </h4>
          <p className="text-2xs text-gray-400">
            {act.description}
          </p>
        </div>
      ))}
    </div>
  );
}

export default TournamentTimeline;
