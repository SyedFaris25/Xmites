import React from "react";
import { useCollection } from "../../hooks/useFirestore.js";
import { useAuth } from "../../contexts/AuthContext.jsx";
import { firestoreService } from "../../services/firestoreService.js";
import DataTable from "../ui/DataTable.jsx";
import StatusBadge from "../ui/StatusBadge.jsx";
import NeonButton from "../ui/NeonButton.jsx";
import { formatDate } from "../../utils/helpers.js";
import { Check, X } from "lucide-react";

export function RegistrationManagement() {
  const { user: currentAdmin } = useAuth();
  
  // Subscriptions
  const { data: regs = [], loading } = useCollection("registrations");
  const { data: teams = [] } = useCollection("teams");
  const { data: users = [] } = useCollection("users");
  const { data: tournaments = [] } = useCollection("tournaments");
  const { data: events = [] } = useCollection("events");

  const getRosterName = (reg) => {
    if (reg.teamId) {
      const team = teams.find((t) => t.id === reg.teamId);
      return team ? `${team.teamName} (Team)` : "Unknown Team";
    }
    const user = users.find((u) => u.id === reg.userId);
    return user ? `${user.name} (Solo)` : "Unknown Gamer";
  };

  const getTargetTitle = (reg) => {
    if (reg.registrationType === "tournament" && reg.tournamentId) {
      const t = tournaments.find((tour) => tour.id === reg.tournamentId);
      return t ? `Tournament: ${t.title}` : "Unknown Tournament";
    }
    if (reg.registrationType === "event" && reg.eventId) {
      const e = events.find((ev) => ev.id === reg.eventId);
      return e ? `Event: ${e.title}` : "Unknown Event";
    }
    return "Unknown Destination";
  };

  const handleApprove = async (regId) => {
    try {
      await firestoreService.update("registrations", regId, {
        status: "approved"
      }, currentAdmin.uid);
    } catch (err) {
      console.error(err);
    }
  };

  const handleReject = async (regId) => {
    try {
      await firestoreService.update("registrations", regId, {
        status: "rejected"
      }, currentAdmin.uid);
    } catch (err) {
      console.error(err);
    }
  };

  const columns = [
    {
      header: "Registered At",
      accessor: "registeredAt",
      cellClass: "font-mono text-gray-500 text-[10px]",
      cell: (row) => formatDate(row.registeredAt || row.createdAt)
    },
    {
      header: "Roster / Player",
      cellClass: "font-display text-xs text-gray-200 font-bold",
      cell: (row) => getRosterName(row)
    },
    {
      header: "Type",
      accessor: "registrationType",
      cellClass: "font-display text-4xs uppercase tracking-widest text-cyber-cyan font-bold"
    },
    {
      header: "Destination Title",
      cellClass: "text-gray-300",
      cell: (row) => getTargetTitle(row)
    },
    {
      header: "Status",
      accessor: "status",
      cellClass: "text-center",
      cell: (row) => <StatusBadge status={row.status} />
    },
    {
      header: "Actions",
      cellClass: "flex items-center gap-2 justify-end",
      cell: (row) => (
        <div className="flex gap-2">
          {row.status === "pending" && (
            <>
              <NeonButton 
                variant="cyan" 
                onClick={() => handleApprove(row.id)}
                className="px-2.5 py-1 text-3xs gap-0.5"
              >
                <Check className="h-3 w-3" /> Approve
              </NeonButton>
              <NeonButton 
                variant="outline" 
                onClick={() => handleReject(row.id)}
                className="px-2.5 py-1 text-3xs gap-0.5 border-gray-800 text-gray-400 hover:text-cyber-pink hover:border-cyber-pink/50"
              >
                <X className="h-3 w-3" /> Reject
              </NeonButton>
            </>
          )}
        </div>
      )
    }
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Title */}
      <div className="border-b border-gray-900 pb-4 text-left">
        <h2 className="font-display text-md font-bold uppercase tracking-widest text-cyber-glow">
          Registrations
        </h2>
        <span className="text-4xs text-gray-500 uppercase tracking-widest font-mono">
          Approvals for competitive brackets and activities
        </span>
      </div>

      <DataTable 
        columns={columns} 
        data={regs} 
        loading={loading} 
        emptyMessage="No registration tickets pending." 
      />
    </div>
  );
}

export default RegistrationManagement;
