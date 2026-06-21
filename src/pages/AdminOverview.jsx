import React from "react";
import { useCollection } from "../hooks/useFirestore.js";
import { Link } from "react-router-dom";
import GlassCard from "../components/ui/GlassCard.jsx";
import { Trophy, Users, Calendar, ClipboardList, HelpCircle, FileText } from "lucide-react";
import { formatDate } from "../utils/helpers.js";
import { where, orderBy, limit } from "firebase/firestore";

export function AdminOverview() {
  // Subscribe to various collection metadata counts
  const { data: tournaments = [] } = useCollection("tournaments");
  const { data: activeUsers = [] } = useCollection("users");
  const { data: regs = [] } = useCollection("registrations");
  const { data: contacts = [] } = useCollection("contacts");
  
  // Query latest 5 audit logs
  const { data: latestLogs = [] } = useCollection("auditLogs", [
    orderBy("timestamp", "desc"),
    limit(5)
  ]);

  const pendingRegsCount = regs.filter((r) => r.status === "pending").length;
  const unreadTicketsCount = contacts.filter((c) => c.status === "unread").length;

  const cardList = [
    { label: "Active Tournaments", count: tournaments.length, icon: Trophy, color: "text-cyber-glow bg-cyber-purple/10 border-cyber-purple/20 shadow-neon-purple" },
    { label: "Registered Users", count: activeUsers.length, icon: Users, color: "text-blue-400 bg-blue-500/10 border-blue-500/20" },
    { label: "Pending Approvals", count: pendingRegsCount, icon: ClipboardList, color: "text-cyber-cyan bg-cyber-cyan/10 border-cyber-cyan/20 shadow-neon-cyan" },
    { label: "Unresolved Tickets", count: unreadTicketsCount, icon: HelpCircle, color: "text-cyber-pink bg-cyber-pink/10 border-cyber-pink/20 shadow-neon-pink" }
  ];

  return (
    <div className="flex flex-col gap-8">
      {/* Page Title */}
      <div>
        <h2 className="font-display text-lg uppercase tracking-widest text-white font-black">
          Command Deck Overview
        </h2>
        <p className="text-2xs text-gray-500 font-sans mt-2">
          REAL-TIME COMMAND PORTAL METRICS AND SECURITY LOGS
        </p>
      </div>

      {/* Counters Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {cardList.map((card, idx) => {
          const Icon = card.icon;
          return (
            <GlassCard key={idx} hoverEffect={true} glow="none" className="flex flex-col items-center text-center p-5 border-gray-900 bg-cyber-dark/25">
              <div className={`h-11 w-11 rounded-lg flex items-center justify-center mb-4 border ${card.color}`}>
                <Icon className="h-4.5 w-4.5" />
              </div>
              <span className="font-display text-xl font-black text-white">{card.count}</span>
              <h4 className="font-display text-[9px] text-gray-400 font-bold uppercase tracking-wider mt-1.5">
                {card.label}
              </h4>
            </GlassCard>
          );
        })}
      </div>

      {/* Recent Audits */}
      <div className="max-w-3xl">
        <div className="flex justify-between items-center border-b border-gray-900 pb-2 mb-4">
          <h3 className="font-display text-xs uppercase tracking-widest text-cyber-cyan">
            Recent Administrative Actions
          </h3>
          <Link to="/admin/audit-logs" className="text-4xs font-display uppercase tracking-widest text-gray-500 hover:text-white hover:underline">
            View All Logs
          </Link>
        </div>

        <GlassCard glow="none" className="p-4 border-gray-900 bg-cyber-dark/10">
          <div className="flex flex-col gap-3">
            {latestLogs.length === 0 ? (
              <span className="text-3xs text-gray-600 font-display uppercase tracking-widest py-4 block text-center">No administrative changes logged.</span>
            ) : (
              latestLogs.map((log) => (
                <div key={log.id} className="flex items-center justify-between p-3 rounded-lg border border-gray-950 bg-black/20 text-xs">
                  <div>
                    <span className="font-display text-[9px] text-gray-500 block">
                      {formatDate(log.timestamp)}
                    </span>
                    <span className="font-display text-2xs font-bold text-gray-200 uppercase tracking-wide">
                      {log.adminName}
                    </span>
                    <span className="text-gray-400 ml-1.5">
                      performed <span className="font-mono text-cyber-pink">{log.action}</span> on {log.targetCollection} (ID: {log.targetId})
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <FileText className="h-3.5 w-3.5 text-gray-600" />
                  </div>
                </div>
              ))
            )}
          </div>
        </GlassCard>
      </div>
    </div>
  );
}

export default AdminOverview;
