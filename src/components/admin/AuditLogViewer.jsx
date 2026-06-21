import React, { useState } from "react";
import { useCollection } from "../../hooks/useFirestore.js";
import DataTable from "../ui/DataTable.jsx";
import SearchBar from "../ui/SearchBar.jsx";
import { formatDate } from "../../utils/helpers.js";
import { orderBy, limit } from "firebase/firestore";

export function AuditLogViewer() {
  const [search, setSearch] = useState("");
  
  // Subscribe to latest 100 audit logs
  const constraints = [orderBy("timestamp", "desc"), limit(100)];
  const { data: logs = [], loading } = useCollection("auditLogs", constraints);

  const filteredLogs = logs.filter((l) =>
    l.adminName?.toLowerCase().includes(search.toLowerCase()) ||
    l.action?.toLowerCase().includes(search.toLowerCase()) ||
    l.targetCollection?.toLowerCase().includes(search.toLowerCase()) ||
    l.targetId?.toLowerCase().includes(search.toLowerCase())
  );

  const columns = [
    {
      header: "Timestamp",
      accessor: "timestamp",
      cellClass: "font-mono text-gray-500 text-[10px]",
      cell: (row) => formatDate(row.timestamp)
    },
    {
      header: "Administrator",
      accessor: "adminName",
      cellClass: "font-display font-bold text-gray-200"
    },
    {
      header: "Action",
      accessor: "action",
      cellClass: "font-mono font-bold text-cyber-pink"
    },
    {
      header: "Collection",
      accessor: "targetCollection",
      cellClass: "font-display text-gray-400"
    },
    {
      header: "Target ID",
      accessor: "targetId",
      cellClass: "font-mono text-gray-400 text-3xs truncate max-w-[120px]"
    },
    {
      header: "Metadata Summary",
      accessor: "metadata",
      cellClass: "text-gray-500 font-sans text-3xs max-w-[200px] truncate",
      cell: (row) => {
        if (!row.metadata) return "-";
        const metaStr = JSON.stringify(row.metadata);
        return metaStr.length > 80 ? `${metaStr.slice(0, 80)}...` : metaStr;
      }
    }
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-gray-900 pb-4 gap-4">
        <div>
          <h2 className="font-display text-md font-bold uppercase tracking-widest text-cyber-glow">
            Audit logs
          </h2>
          <span className="text-4xs text-gray-500 uppercase tracking-widest font-mono">
            Immutable database modification logs
          </span>
        </div>
        <div className="w-full sm:w-72">
          <SearchBar value={search} onChange={setSearch} placeholder="Filter audit logs..." />
        </div>
      </div>

      {/* Table */}
      <DataTable 
        columns={columns} 
        data={filteredLogs} 
        loading={loading} 
        emptyMessage="No administrative changes recorded in database." 
      />
    </div>
  );
}

export default AuditLogViewer;
