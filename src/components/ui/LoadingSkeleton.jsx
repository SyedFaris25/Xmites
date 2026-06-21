import React from "react";

export function SkeletonLine({ className = "" }) {
  return (
    <div className={`animate-pulse bg-gray-800 rounded h-4 w-full ${className}`} />
  );
}

export function SkeletonCard({ className = "" }) {
  return (
    <div className={`animate-pulse border border-gray-800 bg-cyber-dark/40 rounded-2xl p-6 flex flex-col gap-4 ${className}`}>
      <div className="bg-gray-800 rounded-xl h-40 w-full" />
      <div className="h-6 bg-gray-800 rounded w-2/3" />
      <div className="h-4 bg-gray-800 rounded w-1/2" />
      <div className="h-10 bg-gray-800 rounded-lg w-full mt-4" />
    </div>
  );
}

export function SkeletonRow({ cols = 4 }) {
  return (
    <div className="animate-pulse flex items-center gap-4 py-4 px-6 border-b border-gray-900">
      {Array.from({ length: cols }).map((_, i) => (
        <div key={i} className="h-4 bg-gray-800 rounded flex-1" />
      ))}
    </div>
  );
}
export default SkeletonLine;
