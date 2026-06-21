import React, { useState } from "react";
import MatchCard from "./MatchCard.jsx";

export function SwissPairingTable({ matches = [], teams = [] }) {
  const [selectedRound, setSelectedRound] = useState(1);

  // 1. Calculate Swiss Standings
  const standings = teams.map((team) => {
    const stats = {
      teamId: team.id || team.teamId,
      name: team.teamName || team.name || "Unknown Team",
      wins: 0,
      losses: 0,
      points: 0
    };

    matches.forEach((m) => {
      if (m.status === "completed" && (m.teamA?.teamId === stats.teamId || m.teamB?.teamId === stats.teamId)) {
        const isTeamA = m.teamA?.teamId === stats.teamId;
        const winnerId = m.winner;

        if (winnerId === stats.teamId) {
          stats.wins++;
          stats.points += 3;
        } else if (winnerId) {
          stats.losses++;
        }
      }
    });

    return stats;
  }).sort((a, b) => b.points - a.points || b.wins - a.wins);

  // Group matches by round for selection
  const roundsMap = {};
  matches.forEach((m) => {
    if (!roundsMap[m.round]) roundsMap[m.round] = [];
    roundsMap[m.round].push(m);
  });
  
  const roundKeys = Object.keys(roundsMap).sort((a, b) => Number(a) - Number(b));

  return (
    <div className="flex flex-col gap-8">
      {/* Swiss Standings */}
      <div className="flex flex-col gap-4">
        <h3 className="font-display text-xs uppercase tracking-widest text-cyber-glow">
          Swiss Standings Board
        </h3>
        <div className="w-full overflow-x-auto rounded-xl border border-gray-900 bg-cyber-dark/20">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-900 bg-cyber-black/80 font-display uppercase tracking-wider text-4xs font-bold text-gray-500">
                <th className="py-4 px-6 text-center w-12">POS</th>
                <th className="py-4 px-6">TEAM</th>
                <th className="py-4 px-6 text-center text-emerald-400">RECORD (W-L)</th>
                <th className="py-4 px-6 text-center text-cyber-cyan font-black">POINTS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-900 font-sans text-xs text-gray-300">
              {standings.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-12 text-center text-gray-600 font-display uppercase tracking-widest text-[10px]">
                    No teams registered in this Swiss bracket.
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
                    <td className="py-3 px-6 text-center font-mono">
                      {team.wins} - {team.losses}
                    </td>
                    <td className="py-3 px-6 text-center text-cyber-cyan font-black">
                      {team.points}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Swiss Round Match Pairings */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-gray-900 pb-3 gap-2">
          <h3 className="font-display text-xs uppercase tracking-widest text-cyber-cyan">
            Round-by-Round Pairings
          </h3>

          {/* Round Selector Tabs */}
          {roundKeys.length > 0 && (
            <div className="flex gap-2 bg-black/40 p-1 rounded-lg border border-gray-900">
              {roundKeys.map((rKey) => {
                const rNum = Number(rKey);
                return (
                  <button
                    key={rKey}
                    onClick={() => setSelectedRound(rNum)}
                    className={`font-display text-[10px] uppercase tracking-wider px-3 py-1 rounded transition-colors cursor-pointer ${
                      selectedRound === rNum
                        ? "bg-cyber-purple text-white"
                        : "text-gray-500 hover:text-gray-300"
                    }`}
                  >
                    Round {rNum}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Pairing Matches List */}
        {roundKeys.length === 0 ? (
          <div className="py-12 text-center text-gray-500 font-display uppercase tracking-widest text-xs">
            No matches generated for this Swiss stage.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {roundsMap[selectedRound]?.map((match) => (
              <MatchCard key={match.id} match={match} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default SwissPairingTable;
