import React, { useState } from "react";
import MatchCard from "./MatchCard.jsx";
import GlassCard from "../ui/GlassCard.jsx";

export function BracketView({ matches = [], format = "single_elimination" }) {
  const [activeTab, setActiveTab] = useState("winners"); // winners, losers, final (for double elimination)

  // Group matches by round
  const getRoundColumns = (matchList) => {
    const rounds = {};
    matchList.forEach((m) => {
      if (!rounds[m.round]) rounds[m.round] = [];
      rounds[m.round].push(m);
    });
    // Sort matches in each round by position
    Object.keys(rounds).forEach((r) => {
      rounds[r].sort((a, b) => a.bracketPosition - b.bracketPosition);
    });
    return rounds;
  };

  // If Double Elimination, we need to filter matches based on structure
  // In our model:
  // - Winners bracket matches can be designated under normal round indices.
  // - Losers bracket matches might be marked or have negative rounds, or we distinguish them.
  // Let's assume standard classification: 
  // - Matches with round > 100 or matching identifiers are losers.
  // For standard rendering in MVP, we can separate:
  // - Winners: standard matches.
  // - Losers: matches where tournament format is double and they belong to losers tracking (e.g. round numbers that are even/odd decimals, or custom properties).
  // Let's implement a clean classification:
  // - Winners matches: matches where round <= 10 (or standard progression)
  // - Losers matches: matches where round > 10 and round <= 20
  // - Grand Final: round >= 20
  
  const winnersMatches = matches.filter(m => m.round <= 5);
  const losersMatches = matches.filter(m => m.round > 5 && m.round <= 10);
  const grandFinalMatches = matches.filter(m => m.round > 10);

  const winnersRounds = getRoundColumns(winnersMatches);
  const losersRounds = getRoundColumns(losersMatches);

  const renderRoundColumns = (roundsData) => {
    const roundKeys = Object.keys(roundsData).sort((a, b) => Number(a) - Number(b));
    
    if (roundKeys.length === 0) {
      return (
        <div className="py-12 text-center text-gray-500 font-display uppercase tracking-widest text-xs">
          No matches scheduled for this bracket section.
        </div>
      );
    }

    return (
      <div className="flex gap-8 overflow-x-auto pb-6 pt-2 scrollbar-thin">
        {roundKeys.map((roundNum) => (
          <div key={roundNum} className="flex flex-col gap-6 min-w-[280px] w-[300px] shrink-0 justify-around">
            <div className="border-b border-gray-900 pb-2 mb-2 text-center">
              <h4 className="font-display font-bold uppercase text-xs tracking-widest text-cyber-glow">
                Round {roundNum}
              </h4>
              <span className="text-4xs text-gray-600 tracking-wider">
                {roundsData[roundNum].length} Match(es)
              </span>
            </div>
            <div className="flex flex-col gap-8 justify-center h-full">
              {roundsData[roundNum].map((match) => (
                <MatchCard key={match.id} match={match} />
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  };

  if (format === "double_elimination") {
    return (
      <div className="flex flex-col gap-6">
        {/* Toggle tabs */}
        <div className="flex gap-4 border-b border-gray-900 pb-3">
          <button
            onClick={() => setActiveTab("winners")}
            className={`font-display text-xs uppercase tracking-widest px-4 py-2 border-b-2 transition-all cursor-pointer ${
              activeTab === "winners" 
                ? "border-cyber-purple text-cyber-glow font-bold" 
                : "border-transparent text-gray-500 hover:text-white"
            }`}
          >
            Winners Bracket
          </button>
          <button
            onClick={() => setActiveTab("losers")}
            className={`font-display text-xs uppercase tracking-widest px-4 py-2 border-b-2 transition-all cursor-pointer ${
              activeTab === "losers" 
                ? "border-cyber-cyan text-cyber-cyan font-bold" 
                : "border-transparent text-gray-500 hover:text-white"
            }`}
          >
            Losers Bracket
          </button>
          <button
            onClick={() => setActiveTab("final")}
            className={`font-display text-xs uppercase tracking-widest px-4 py-2 border-b-2 transition-all cursor-pointer ${
              activeTab === "final" 
                ? "border-cyber-pink text-cyber-pink font-bold" 
                : "border-transparent text-gray-500 hover:text-white"
            }`}
          >
            Grand Finals
          </button>
        </div>

        {/* Bracket Content */}
        {activeTab === "winners" && renderRoundColumns(winnersRounds)}
        {activeTab === "losers" && renderRoundColumns(losersRounds)}
        {activeTab === "final" && (
          <div className="max-w-md mx-auto py-12 flex flex-col gap-6">
            <h3 className="text-center font-display text-xs uppercase tracking-widest text-cyber-pink">
              Championship Showdown
            </h3>
            {grandFinalMatches.length === 0 ? (
              <div className="text-center text-gray-600 font-display text-xs uppercase tracking-widest py-8">
                Awaiting bracket champions
              </div>
            ) : (
              grandFinalMatches.map((m) => <MatchCard key={m.id} match={m} />)
            )}
          </div>
        )}
      </div>
    );
  }

  // Single Elimination
  return renderRoundColumns(winnersRounds);
}

export default BracketView;
