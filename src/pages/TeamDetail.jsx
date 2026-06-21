import React from "react";
import { useParams, Link } from "react-router-dom";
import { useDocument, useCollection } from "../hooks/useFirestore.js";
import PageTransition from "../components/layout/PageTransition.jsx";
import GlassCard from "../components/ui/GlassCard.jsx";
import { Shield, Trophy, User } from "lucide-react";

export function TeamDetail() {
  const { id } = useParams();

  // Subscriptions
  const { data: team, loading: teamLoading } = useDocument("teams", id);
  const { data: users = [] } = useCollection("users");

  if (teamLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 text-center text-xs font-display uppercase tracking-widest text-gray-600">
        Loading Team Profile...
      </div>
    );
  }

  if (!team) {
    return (
      <div className="min-h-[60vh] flex flex-col justify-center items-center text-center">
        <h2 className="font-display text-lg uppercase tracking-widest text-cyber-pink">Team Not Found</h2>
        <Link to="/leaderboard" className="text-xs text-gray-500 hover:underline mt-4">Back to Rankings</Link>
      </div>
    );
  }

  // Find users belonging to this team
  const membersList = users.filter((u) => team.members?.includes(u.uid) || team.members?.includes(u.id));

  return (
    <PageTransition>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 text-left">
        
        {/* Header Profile */}
        <div className="relative rounded-2xl border border-gray-900 bg-cyber-dark/40 p-8 flex flex-col md:flex-row gap-8 items-center justify-between mb-10 shadow-lg">
          <div className="flex items-center gap-6">
            <div className="h-20 w-20 rounded-2xl bg-cyber-cyan/10 border border-cyber-cyan/30 flex items-center justify-center shrink-0 shadow-neon-cyan">
              {team.logo ? (
                <img src={team.logo} alt={team.teamName} className="h-full w-full object-cover rounded-2xl" />
              ) : (
                <Shield className="h-10 w-10 text-cyber-cyan" />
              )}
            </div>
            
            <div>
              <span className="font-display text-4xs uppercase tracking-widest text-gray-500 font-bold block">
                TEAM PROFILE
              </span>
              <h1 className="font-display text-xl sm:text-2xl font-black uppercase tracking-wider text-white mt-1">
                {team.teamName}
              </h1>
              <p className="text-2xs text-gray-400 font-sans mt-2 max-w-xl">
                {team.description || "No bio description provided."}
              </p>
            </div>
          </div>

          {/* Stats Deck */}
          <div className="flex gap-4 border border-gray-900 p-4 rounded-xl bg-black/40 text-center font-display uppercase shrink-0">
            <div>
              <span className="block text-gray-600 text-4xs">Wins</span>
              <span className="text-emerald-400 font-bold text-base">{team.wins ?? 0}</span>
            </div>
            <div className="border-l border-gray-900 px-4">
              <span className="block text-gray-600 text-4xs">Losses</span>
              <span className="text-cyber-pink font-bold text-base">{team.losses ?? 0}</span>
            </div>
            <div className="border-l border-gray-900 pl-4">
              <span className="block text-gray-600 text-4xs">XP Points</span>
              <span className="text-cyber-cyan font-black text-base">{team.points ?? 0} PTS</span>
            </div>
          </div>
        </div>

        {/* Members Roster */}
        <div className="max-w-2xl">
          <h3 className="font-display text-xs uppercase tracking-widest text-cyber-cyan border-b border-gray-900 pb-2 mb-4">
            Active Roster
          </h3>

          <div className="flex flex-col gap-3">
            {membersList.length === 0 ? (
              <span className="text-3xs text-gray-600 font-display uppercase tracking-widest">No active players on the bench.</span>
            ) : (
              membersList.map((member) => (
                <Link 
                  key={member.uid || member.id} 
                  to={`/profile/${member.uid || member.id}`}
                  className="flex items-center justify-between p-3 rounded-xl border border-gray-950 bg-black/20 hover:border-cyber-purple/30 transition-all duration-300"
                >
                  <div className="flex items-center gap-3">
                    <User className="h-4 w-4 text-cyber-glow" />
                    <span className="font-display text-xs font-bold text-gray-200">
                      {member.name} {team.captain === (member.uid || member.id) && <span className="text-[10px] text-cyber-pink">(Captain)</span>}
                    </span>
                  </div>
                  <div className="text-3xs font-display uppercase tracking-wider text-gray-500">
                    {member.points || 0} XP
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>

      </div>
    </PageTransition>
  );
}

export default TeamDetail;
