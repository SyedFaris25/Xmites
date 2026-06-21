import React from "react";
import { useCollection } from "../../hooks/useFirestore.js";
import { useAuth } from "../../contexts/AuthContext.jsx";
import { firestoreService } from "../../services/firestoreService.js";
import DataTable from "../ui/DataTable.jsx";
import StatusBadge from "../ui/StatusBadge.jsx";
import NeonButton from "../ui/NeonButton.jsx";
import { formatDate } from "../../utils/helpers.js";
import { Check, MailOpen } from "lucide-react";

export function ContactManagement() {
  const { user } = useAuth();
  const { data: tickets = [], loading } = useCollection("contacts");

  const handleMarkRead = async (ticketId) => {
    try {
      await firestoreService.update("contacts", ticketId, {
        status: "read"
      }, user.uid);
    } catch (err) {
      console.error(err);
    }
  };

  const handleResolve = async (ticketId) => {
    try {
      await firestoreService.update("contacts", ticketId, {
        status: "resolved",
        resolvedAt: new Date()
      }, user.uid);
    } catch (err) {
      console.error(err);
    }
  };

  const columns = [
    {
      header: "Submitted",
      accessor: "createdAt",
      cellClass: "font-mono text-gray-500 text-[10px]",
      cell: (row) => formatDate(row.createdAt)
    },
    {
      header: "Sender",
      accessor: "name",
      cellClass: "font-display text-xs text-gray-200 font-bold",
      cell: (row) => (
        <div>
          <span>{row.name}</span>
          <span className="block text-4xs font-mono text-gray-600 lowercase">{row.email}</span>
        </div>
      )
    },
    {
      header: "Subject",
      accessor: "subject",
      cellClass: "text-gray-300"
    },
    {
      header: "Message",
      accessor: "message",
      cellClass: "text-gray-400 font-sans text-xs max-w-xs truncate"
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
          {row.status === "unread" && (
            <NeonButton 
              variant="outline" 
              onClick={() => handleMarkRead(row.id)}
              className="px-2 py-1 text-3xs gap-1 border-gray-800"
            >
              <MailOpen className="h-3 w-3" /> Mark Read
            </NeonButton>
          )}
          {row.status !== "resolved" && (
            <NeonButton 
              variant="purple" 
              onClick={() => handleResolve(row.id)}
              className="px-2 py-1 text-3xs gap-1"
            >
              <Check className="h-3 w-3" /> Resolve
            </NeonButton>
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
          Support Inbox
        </h2>
        <span className="text-4xs text-gray-500 uppercase tracking-widest font-mono">
          Incoming help queries and bug reports
        </span>
      </div>

      <DataTable 
        columns={columns} 
        data={tickets} 
        loading={loading} 
        emptyMessage="Inbox clear. No support tickets registered." 
      />
    </div>
  );
}

export default ContactManagement;
