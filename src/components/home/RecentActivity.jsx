import React from "react";
import { useCollection } from "../../hooks/useFirestore.js";
import { orderBy, limit } from "firebase/firestore";
import { Calendar, Trophy, CheckCircle2, Users, MessageSquare, Play } from "lucide-react";
import { formatDate } from "../../utils/helpers.js";
import GlassCard from "../ui/GlassCard.jsx";

export function RecentActivity() {
  const constraints = [orderBy("createdAt", "desc"), limit(5)];
  const { data: activities = [], loading } = useCollection("activityFeed", constraints);

  const getIcon = (type) => {
    switch (type) {
      case "tournament_created":
        return <Calendar className="h-4 w-4 text-blue-400" />;
      case "tournament_completed":
        return <Trophy className="h-4 w-4 text-cyber-glow animate-bounce" />;
      case "match_completed":
        return <CheckCircle2 className="h-4 w-4 text-cyber-cyan" />;
      case "team_created":
        return <Users className="h-4 w-4 text-cyber-purple" />;
      case "registration_approved":
        return <CheckCircle2 className="h-4 w-4 text-emerald-400" />;
      case "announcement_created":
        return <MessageSquare className="h-4 w-4 text-amber-400" />;
      default:
        return <Play className="h-4 w-4 text-gray-500" />;
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4">
      <div className="text-center mb-12">
        <h2 className="font-display text-xl uppercase tracking-widest text-white font-black">
          Recent Arena Activity
        </h2>
        <p className="text-2xs text-gray-500 font-sans mt-2">
          REAL-TIME FEED OF PLATFORM-WIDE ACTIONS AND EVENTS
        </p>
      </div>

      <GlassCard glow="purple" className="relative p-6 border-gray-800">
        {loading ? (
          <div className="py-8 text-center text-xs font-display uppercase tracking-widest text-gray-600">
            Syncing Arena Feed...
          </div>
        ) : activities.length === 0 ? (
          <div className="py-8 text-center text-xs font-display uppercase tracking-widest text-gray-600">
            Static silence. No activity recorded.
          </div>
        ) : (
          <div className="relative border-l border-gray-900 ml-4 pl-6 flex flex-col gap-6 text-left">
            {activities.map((act) => (
              <div key={act.id} className="relative flex flex-col gap-0.5">
                {/* Node icon */}
                <span className="absolute -left-[35px] top-0 flex h-6 w-6 items-center justify-center rounded-full bg-cyber-black border border-gray-800 shadow-md">
                  {getIcon(act.type)}
                </span>
                
                <span className="font-display text-[9px] text-gray-500">
                  {formatDate(act.createdAt)}
                </span>
                <h4 className="font-display text-xs font-bold text-gray-200 uppercase tracking-wider">
                  {act.title}
                </h4>
                <p className="text-2xs text-gray-400">
                  {act.description}
                </p>
              </div>
            ))}
          </div>
        )}
      </GlassCard>
    </div>
  );
}

export default RecentActivity;
