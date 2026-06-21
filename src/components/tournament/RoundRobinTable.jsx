import React from "react";
import GlassCard from "../ui/GlassCard.jsx";

export function RoundRobinTable({ matches = [], teams = [] }) {
  // 1. Calculate Standings
  const standings = teams.map((team) => {
    const stats = {
      teamId: team.id || team.teamId,
      name: team.teamName || team.name || "Unknown Team",
      played: 0,
      won: 0,
      drawn: 0,
      lost: 0,
      points: 0
    };

    matches.forEach((m) => {
      // Check if match was played by this team
      if (m.status === "completed" && (m.teamA?.teamId === stats.teamId || m.teamB?.teamId === stats.teamId)) {
        stats.played++;
        const isTeamA = m.teamA?.teamId === stats.teamId;
        const scoreSelf = isTeamA ? (m.scoreA ?? 0) : (m.scoreB ?? 0);
        const scoreOpponent = isTeamA ? (m.scoreB ?? 0) : (m.scoreA ?? 0);

        if (scoreSelf > scoreOpponent) {
          stats.won++;
          stats.points += 3;
        } else if (scoreSelf === scoreOpponent) {
          stats.drawn++;
          stats.points += 1;
        } else {
          stats.lost++;
        }
      }
    });

    return stats;
  }).sort((a, b) => b.points - a.points || b.won - a.won);

  // 2. Generate Match Matrix Grid
  const getMatrixCell = (teamRowId, teamColId) => {
    if (teamRowId === teamColId) return "-";
    
    // Find match between these teams
    const match = matches.find((m) => 
      (m.teamA?.teamId === teamRowId && m.teamB?.teamId === teamColId) ||
      (m.teamA?.teamId === teamColId && m.teamB?.teamId === teamRowId)
    );

    if (!match || match.status !== "completed") return "N/A";

    // Format score from perspective of teamRowId
    const isTeamA = match.teamA?.teamId === teamRowId;
    const scoreRow = isTeamA ? match.scoreA : match.scoreB;
    const scoreCol = isTeamA ? match.scoreB : match.scoreA;
    return `${scoreRow} - ${scoreCol}`;
  };

  return (
    <div className="flex flex-col gap-8">
      {/* Standings Table */}
      <div className="flex flex-col gap-4">
        <h3 className="font-display text-xs uppercase tracking-widest text-cyber-glow">
          Group Standings
        </h3>
        <div className="w-full overflow-x-auto rounded-xl border border-gray-900 bg-cyber-dark/20">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-900 bg-cyber-black/80 font-display uppercase tracking-wider text-4xs font-bold text-gray-500">
                <th className="py-4 px-6 text-center w-12">POS</th>
                <th className="py-4 px-6">TEAM</th>
                <th className="py-4 px-6 text-center">PLAYED</th>
                <th className="py-4 px-6 text-center text-emerald-400">WON</th>
                <th className="py-4 px-6 text-center text-amber-500">DRAWN</th>
                <th className="py-4 px-6 text-center text-cyber-pink">LOST</th>
                <th className="py-4 px-6 text-center text-cyber-cyan font-black">PTS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-900 font-sans text-xs text-gray-300">
              {standings.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-gray-600 font-display uppercase tracking-widest text-[10px]">
                    No teams registered in this bracket.
                  </td>
                </tr>
              ) : (
                standings.map((team, idx) => (
                  <tr key={team.teamId} className="hover:bg-white/[0.01]">
                    <td className="py-3 px-6 text-center font-display font-bold text-gray-400">
                      {idx + 1}
                    </td>
                    <td className="py-3 px-6 font-display font-bold text-gray-100">
                      {team.name}
                    </td>
                    <td className="py-3 px-6 text-center">{team.played}</td>
                    <td className="py-3 px-6 text-center text-emerald-400/90">{team.won}</td>
                    <td className="py-3 px-6 text-center text-amber-500/90">{team.drawn}</td>
                    <td className="py-3 px-6 text-center text-cyber-pink/90">{team.lost}</td>
                    <td className="py-3 px-6 text-center text-cyber-cyan font-black">{team.points}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Cross-match Matrix Grid */}
      {teams.length > 1 && (
        <div className="flex flex-col gap-4">
          <h3 className="font-display text-xs uppercase tracking-widest text-cyber-cyan">
            Match Matrix (Results Grid)
          </h3>
          <div className="w-full overflow-x-auto rounded-xl border border-gray-900 bg-cyber-dark/20">
            <table className="w-full text-center border-collapse">
              <thead>
                <tr className="border-b border-gray-900 bg-cyber-black/80 font-display uppercase tracking-wider text-4xs font-bold text-gray-500">
                  <th className="py-4 px-6 text-left w-36">TEAM</th>
                  {teams.map((t) => (
                    <th key={t.id || t.teamId} className="py-4 px-6 truncate max-w-[120px]">
                      {t.teamName || t.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-900 font-sans text-xs text-gray-300">
                {teams.map((rowTeam) => {
                  const rowId = rowTeam.id || rowTeam.teamId;
                  return (
                    <tr key={rowId} className="hover:bg-white/[0.01]">
                      <td className="py-3.5 px-6 text-left font-display font-bold text-gray-400 border-r border-gray-900/50">
                        {rowTeam.teamName || rowTeam.name}
                      </td>
                      {teams.map((colTeam) => {
                        const colId = colTeam.id || colTeam.teamId;
                        const cellVal = getMatrixCell(rowId, colId);
                        return (
                          <td 
                            key={colId} 
                            className={`py-3.5 px-6 font-display font-bold text-[10px] ${
                              cellVal === "-" 
                                ? "text-gray-700 bg-black/20" 
                                : cellVal === "N/A" 
                                ? "text-gray-600" 
                                : "text-cyber-cyan shadow-[inset_0_0_10px_rgba(0,245,212,0.01)]"
                            }`}
                          >
                            {cellVal}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default RoundRobinTable;
