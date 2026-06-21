import React from "react";
import { SkeletonRow } from "./LoadingSkeleton.jsx";

export function DataTable({ 
  columns, 
  data = [], 
  loading = false, 
  emptyMessage = "No records found." 
}) {
  return (
    <div className="w-full overflow-x-auto rounded-xl border border-gray-900 bg-cyber-dark/20 backdrop-blur-sm">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-gray-900 bg-cyber-black/80">
            {columns.map((col, idx) => (
              <th 
                key={idx} 
                className={`py-4 px-6 font-display uppercase tracking-wider text-xs font-bold text-gray-400 ${col.headerClass || ""}`}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-900 text-sm text-gray-300 font-sans">
          {loading ? (
            Array.from({ length: 5 }).map((_, idx) => (
              <tr key={idx}>
                <td colSpan={columns.length} className="p-0">
                  <SkeletonRow cols={columns.length} />
                </td>
              </tr>
            ))
          ) : data.length === 0 ? (
            <tr>
              <td 
                colSpan={columns.length} 
                className="py-12 text-center text-gray-500 font-display tracking-widest text-xs uppercase"
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data.map((row, rowIdx) => (
              <tr 
                key={row.id || rowIdx} 
                className="hover:bg-white/[0.02] transition-colors"
              >
                {columns.map((col, colIdx) => (
                  <td key={colIdx} className={`py-4 px-6 border-b border-gray-900/50 ${col.cellClass || ""}`}>
                    {col.cell ? col.cell(row, rowIdx) : row[col.accessor]}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default DataTable;
