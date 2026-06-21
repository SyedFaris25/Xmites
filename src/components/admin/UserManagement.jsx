import React from "react";
import { useCollection } from "../../hooks/useFirestore.js";
import { useAuth } from "../../contexts/AuthContext.jsx";
import { firestoreService } from "../../services/firestoreService.js";
import DataTable from "../ui/DataTable.jsx";
import StatusBadge from "../ui/StatusBadge.jsx";
import NeonButton from "../ui/NeonButton.jsx";
import { Shield, ShieldOff } from "lucide-react";

export function UserManagement() {
  const { user: currentAdmin } = useAuth();
  const { data: users = [], loading } = useCollection("users");

  const handleRoleToggle = async (targetUser) => {
    // Prevent self-demotion
    if (targetUser.id === currentAdmin.uid) return;

    const nextRole = targetUser.role === "admin" ? "user" : "admin";
    try {
      await firestoreService.update("users", targetUser.id, {
        role: nextRole
      }, currentAdmin.uid);
    } catch (err) {
      console.error(err);
    }
  };

  const columns = [
    {
      header: "Player Name",
      accessor: "name",
      cellClass: "font-display font-bold text-gray-200"
    },
    {
      header: "Email Address",
      accessor: "email",
      cellClass: "text-gray-400 font-mono text-xs"
    },
    {
      header: "System Role",
      accessor: "role",
      cellClass: "text-center",
      cell: (row) => <StatusBadge status={row.role} />
    },
    {
      header: "Matches",
      accessor: "matchesPlayed",
      headerClass: "text-center",
      cellClass: "text-center font-mono"
    },
    {
      header: "XP Rating",
      accessor: "points",
      headerClass: "text-center text-cyber-cyan",
      cellClass: "text-center text-cyber-cyan font-display font-black"
    },
    {
      header: "Actions",
      cellClass: "flex items-center gap-2 justify-end",
      cell: (row) => {
        const isSelf = row.id === currentAdmin.uid;
        if (isSelf) return <span className="text-3xs text-gray-600 font-display uppercase tracking-wider">Current Admin</span>;
        
        return (
          <div className="flex gap-2">
            <NeonButton 
              variant="outline" 
              onClick={() => handleRoleToggle(row)}
              className="px-2 py-1 text-3xs gap-1 border-gray-800"
            >
              {row.role === "admin" ? (
                <>
                  <ShieldOff className="h-3 w-3 text-cyber-pink" /> Demote User
                </>
              ) : (
                <>
                  <Shield className="h-3 w-3 text-cyber-cyan" /> Promote Admin
                </>
              )}
            </NeonButton>
          </div>
        );
      }
    }
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Title */}
      <div className="border-b border-gray-900 pb-4 text-left">
        <h2 className="font-display text-md font-bold uppercase tracking-widest text-cyber-glow">
          User Database
        </h2>
        <span className="text-4xs text-gray-500 uppercase tracking-widest font-mono">
          Global account roles and statistics dashboard
        </span>
      </div>

      <DataTable 
        columns={columns} 
        data={users} 
        loading={loading} 
        emptyMessage="No registered user profiles found." 
      />
    </div>
  );
}

export default UserManagement;
