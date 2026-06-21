import React, { useState } from "react";
import PageTransition from "../components/layout/PageTransition.jsx";
import GlassCard from "../components/ui/GlassCard.jsx";
import NeonButton from "../components/ui/NeonButton.jsx";
import { Users, UserPlus, Copy, RefreshCw } from "lucide-react";
import Toast from "../components/ui/Toast.jsx";

export function Shuffle() {
  const [playersText, setPlayersText] = useState("");
  const [teamSize, setTeamSize] = useState(5);
  const [teams, setTeams] = useState([]);
  const [toastOpen, setToastOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState("");

  const handleGenerate = () => {
    // Parse players
    const roster = playersText
      .split(/[\n,]+/)
      .map((p) => p.trim())
      .filter((p) => p.length > 0);

    if (roster.length === 0) {
      setToastMsg("Roster input cannot be empty.");
      setToastOpen(true);
      return;
    }

    // Shuffle roster (Fisher-Yates)
    const shuffled = [...roster];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    // Group into teams
    const groupedTeams = [];
    let currentTeam = [];
    let teamNumber = 1;

    shuffled.forEach((player) => {
      currentTeam.push(player);
      if (currentTeam.length === Number(teamSize)) {
        groupedTeams.push({
          name: `Team ${teamNumber++}`,
          members: currentTeam
        });
        currentTeam = [];
      }
    });

    // Handle remaining players (leftovers)
    if (currentTeam.length > 0) {
      groupedTeams.push({
        name: `Team ${teamNumber++} (Sub/Incomplete)`,
        members: currentTeam
      });
    }

    setTeams(groupedTeams);
  };

  const copyToClipboard = (team) => {
    const text = `${team.name}:\n${team.members.map((m) => `- ${m}`).join("\n")}`;
    navigator.clipboard.writeText(text);
    setToastMsg(`${team.name} copied to clipboard!`);
    setToastOpen(true);
  };

  return (
    <PageTransition>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 text-left">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="font-display text-2xl uppercase tracking-widest text-white font-black">
            Squad Shuffler
          </h1>
          <p className="text-2xs text-gray-500 font-sans mt-2">
            ROSTER SHUFFLING TOOL FOR BALANCED SCRIMS AND LOBBY DRAFTS
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Input Panel */}
          <GlassCard glow="purple" className="lg:col-span-1 p-6 border-gray-800" hoverEffect={false}>
            <div className="flex flex-col gap-5">
              {/* Player Roster Input */}
              <div className="flex flex-col gap-2">
                <label className="font-display text-4xs uppercase tracking-widest text-gray-500 font-bold">
                  PLAYER ROSTER (One per line or comma separated)
                </label>
                <textarea
                  value={playersText}
                  onChange={(e) => setPlayersText(e.target.value)}
                  placeholder="e.g.&#10;Shroud&#10;Ninja&#10;TenZ&#10;S1mple"
                  rows={8}
                  className="w-full bg-black/40 border border-gray-800 focus:border-cyber-purple/50 focus:shadow-neon-purple rounded-xl py-3 px-4 text-xs font-mono text-gray-200 outline-none transition-all duration-300 resize-none"
                />
              </div>

              {/* Team Size Selector */}
              <div className="flex flex-col gap-2">
                <label className="font-display text-4xs uppercase tracking-widest text-gray-500 font-bold">
                  PLAYERS PER TEAM
                </label>
                <select
                  value={teamSize}
                  onChange={(e) => setTeamSize(Number(e.target.value))}
                  className="bg-cyber-black/60 border border-gray-800 focus:border-cyber-purple/50 focus:shadow-neon-purple rounded-xl px-4 py-3 text-xs font-display uppercase tracking-wider text-gray-400 outline-none cursor-pointer w-full"
                >
                  <option value={1}>1 (Solo Matchups)</option>
                  <option value={2}>2 (Duo Squads)</option>
                  <option value={3}>3 (3v3 Trios)</option>
                  <option value={4}>4 (4v4 Squads)</option>
                  <option value={5}>5 (5v5 Standard)</option>
                </select>
              </div>

              {/* Trigger */}
              <NeonButton onClick={handleGenerate} variant="purple" className="w-full gap-2 text-xs">
                <RefreshCw className="h-3.5 w-3.5" /> Shuffle Teams
              </NeonButton>
            </div>
          </GlassCard>

          {/* Results Panel */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            <h3 className="font-display text-xs uppercase tracking-widest text-cyber-cyan border-b border-gray-900 pb-2">
              Generated Formations
            </h3>

            {teams.length === 0 ? (
              <div className="py-16 text-center text-gray-600 font-display uppercase tracking-widest text-xs border border-dashed border-gray-900 rounded-xl bg-cyber-dark/5">
                Draft a roster on the left panel to display teams.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {teams.map((t, idx) => (
                  <GlassCard key={idx} glow="cyan" className="p-5 border-gray-800 text-left flex flex-col justify-between h-56">
                    <div>
                      <div className="flex justify-between items-center mb-3">
                        <span className="font-display text-xs font-bold text-gray-200 uppercase tracking-wide">
                          {t.name}
                        </span>
                        <button
                          onClick={() => copyToClipboard(t)}
                          className="text-gray-500 hover:text-white p-1 hover:bg-white/5 rounded transition-colors cursor-pointer"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <div className="flex flex-col gap-1.5 overflow-y-auto max-h-32 pr-2">
                        {t.members.map((member, mIdx) => (
                          <div key={mIdx} className="flex items-center gap-2 text-2xs text-gray-400 font-sans">
                            <span className="h-1.5 w-1.5 rounded-full bg-cyber-cyan"></span>
                            <span>{member}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </GlassCard>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Alerts */}
        <Toast isOpen={toastOpen} onClose={() => setToastOpen(false)} message={toastMsg} type="success" />
      </div>
    </PageTransition>
  );
}

export default Shuffle;
