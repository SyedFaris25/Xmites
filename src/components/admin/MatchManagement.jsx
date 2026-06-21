import React, { useState } from "react";
import { useCollection } from "../../hooks/useFirestore.js";
import { useAuth } from "../../contexts/AuthContext.jsx";
import { firestoreService } from "../../services/firestoreService.js";
import DataTable from "../ui/DataTable.jsx";
import StatusBadge from "../ui/StatusBadge.jsx";
import NeonButton from "../ui/NeonButton.jsx";
import Modal from "../ui/Modal.jsx";
import { Edit2, Plus, Trash2 } from "lucide-react";
import { formatDate } from "../../utils/helpers.js";

export function MatchManagement() {
  const { user } = useAuth();
  const { data: matches = [], loading } = useCollection("matches");
  const { data: tournaments = [] } = useCollection("tournaments");
  const { data: teams = [] } = useCollection("teams");

  // Modals
  const [modalOpen, setModalOpen] = useState(false);
  const [editingMatch, setEditingMatch] = useState(null);

  // Form State
  const [tournamentId, setTournamentId] = useState("");
  const [teamAId, setTeamAId] = useState("");
  const [teamBId, setTeamBId] = useState("");
  const [scoreA, setScoreA] = useState(0);
  const [scoreB, setScoreB] = useState(0);
  const [winner, setWinner] = useState("");
  const [matchDate, setMatchDate] = useState("");
  const [status, setStatus] = useState("upcoming");
  const [round, setRound] = useState(1);
  const [bracketPosition, setBracketPosition] = useState(0);
  const [streamUrl, setStreamUrl] = useState("");

  const openAddModal = () => {
    setEditingMatch(null);
    setTournamentId(tournaments[0]?.id || "");
    setTeamAId(teams[0]?.id || "");
    setTeamBId(teams[1]?.id || "");
    setScoreA(0);
    setScoreB(0);
    setWinner("");
    setMatchDate("");
    setStatus("upcoming");
    setRound(1);
    setBracketPosition(0);
    setStreamUrl("");
    setModalOpen(true);
  };

  const openEditModal = (m) => {
    setEditingMatch(m);
    setTournamentId(m.tournamentId || "");
    setTeamAId(m.teamA?.teamId || "");
    setTeamBId(m.teamB?.teamId || "");
    setScoreA(m.scoreA ?? 0);
    setScoreB(m.scoreB ?? 0);
    setWinner(m.winner || "");
    setMatchDate(m.matchDate ? new Date(m.matchDate.seconds * 1000).toISOString().split("T")[0] : "");
    setStatus(m.status || "upcoming");
    setRound(m.round || 1);
    setBracketPosition(m.bracketPosition || 0);
    setStreamUrl(m.streamUrl || "");
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!tournamentId || !teamAId || !teamBId) return;

    const teamAObj = teams.find((t) => t.id === teamAId);
    const teamBObj = teams.find((t) => t.id === teamBId);

    const payload = {
      tournamentId,
      teamA: {
        teamId: teamAId,
        name: teamAObj ? teamAObj.teamName : "Team A"
      },
      teamB: {
        teamId: teamBId,
        name: teamBObj ? teamBObj.teamName : "Team B"
      },
      scoreA: Number(scoreA),
      scoreB: Number(scoreB),
      winner: winner || null,
      matchDate: matchDate ? new Date(matchDate) : new Date(),
      status,
      round: Number(round),
      bracketPosition: Number(bracketPosition),
      streamUrl
    };

    try {
      if (editingMatch) {
        await firestoreService.update("matches", editingMatch.id, payload, user.uid);
      } else {
        await firestoreService.add("matches", payload, user.uid);
      }
      setModalOpen(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (matchId) => {
    if (!window.confirm("Are you sure you want to delete this match?")) return;
    try {
      await firestoreService.delete("matches", matchId, user.uid);
    } catch (err) {
      console.error(err);
    }
  };

  const getTournamentTitle = (tid) => {
    const t = tournaments.find((tour) => tour.id === tid);
    return t ? t.title : "Unknown Tournament";
  };

  const columns = [
    {
      header: "Tournament",
      accessor: "tournamentId",
      cellClass: "font-display text-[10px] text-cyber-cyan font-bold uppercase truncate max-w-[120px]",
      cell: (row) => getTournamentTitle(row.tournamentId)
    },
    {
      header: "Matchup",
      cellClass: "font-display text-xs text-gray-200 font-bold",
      cell: (row) => `${row.teamA?.name || "TBD"} vs ${row.teamB?.name || "TBD"}`
    },
    {
      header: "Score",
      cellClass: "font-mono font-black text-xs text-center",
      headerClass: "text-center",
      cell: (row) => `${row.scoreA ?? 0} - ${row.scoreB ?? 0}`
    },
    {
      header: "Date",
      accessor: "matchDate",
      cellClass: "font-mono text-gray-500 text-[10px]",
      cell: (row) => formatDate(row.matchDate)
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
          <NeonButton 
            variant="outline" 
            onClick={() => openEditModal(row)}
            className="p-1.5 border-gray-800"
          >
            <Edit2 className="h-3.5 w-3.5" />
          </NeonButton>
          <NeonButton 
            variant="outline" 
            onClick={() => handleDelete(row.id)}
            className="p-1.5 border-gray-800 text-gray-400 hover:text-cyber-pink hover:border-cyber-pink/50"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </NeonButton>
        </div>
      )
    }
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-gray-900 pb-4 gap-4">
        <div>
          <h2 className="font-display text-md font-bold uppercase tracking-widest text-cyber-glow">
            Match Simulations
          </h2>
          <span className="text-4xs text-gray-500 uppercase tracking-widest font-mono">
            Directly manipulate scores, bracket positions, and stream embeds
          </span>
        </div>
        <NeonButton onClick={openAddModal} variant="purple" className="text-xs gap-1.5">
          <Plus className="h-4 w-4" /> Add Match
        </NeonButton>
      </div>

      <DataTable 
        columns={columns} 
        data={matches} 
        loading={loading} 
        emptyMessage="No match records saved in database." 
      />

      {/* Add/Edit Modal */}
      {modalOpen && (
        <Modal 
          isOpen={modalOpen} 
          onClose={() => setModalOpen(false)} 
          title={editingMatch ? "Edit Match Record" : "Add Match Record"}
        >
          <form onSubmit={handleSubmit} className="flex flex-col gap-4 text-left">
            
            <div className="flex flex-col gap-1.5">
              <label className="font-display text-4xs uppercase tracking-widest text-gray-500 font-bold">TOURNAMENT</label>
              <select
                value={tournamentId}
                onChange={(e) => setTournamentId(e.target.value)}
                className="bg-cyber-black border border-gray-800 focus:border-cyber-purple/50 focus:shadow-neon-purple rounded-xl p-3 text-xs text-gray-400 outline-none w-full"
                required
              >
                {tournaments.map((t) => (
                  <option key={t.id} value={t.id}>{t.title}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="font-display text-4xs uppercase tracking-widest text-gray-500 font-bold">TEAM A</label>
                <select
                  value={teamAId}
                  onChange={(e) => setTeamAId(e.target.value)}
                  className="bg-cyber-black border border-gray-800 focus:border-cyber-purple/50 focus:shadow-neon-purple rounded-xl p-3 text-xs text-gray-400 outline-none w-full"
                  required
                >
                  {teams.map((t) => (
                    <option key={t.id} value={t.id}>{t.teamName}</option>
                  ))}
                </select>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="font-display text-4xs uppercase tracking-widest text-gray-500 font-bold">TEAM B</label>
                <select
                  value={teamBId}
                  onChange={(e) => setTeamBId(e.target.value)}
                  className="bg-cyber-black border border-gray-800 focus:border-cyber-purple/50 focus:shadow-neon-purple rounded-xl p-3 text-xs text-gray-400 outline-none w-full"
                  required
                >
                  {teams.map((t) => (
                    <option key={t.id} value={t.id}>{t.teamName}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="font-display text-4xs uppercase tracking-widest text-gray-500 font-bold">SCORE TEAM A</label>
                <input
                  type="number"
                  value={scoreA}
                  onChange={(e) => setScoreA(e.target.value)}
                  className="w-full bg-black/40 border border-gray-800 focus:border-cyber-purple/50 focus:shadow-neon-purple rounded-xl p-3 text-xs text-white outline-none"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="font-display text-4xs uppercase tracking-widest text-gray-500 font-bold">SCORE TEAM B</label>
                <input
                  type="number"
                  value={scoreB}
                  onChange={(e) => setScoreB(e.target.value)}
                  className="w-full bg-black/40 border border-gray-800 focus:border-cyber-purple/50 focus:shadow-neon-purple rounded-xl p-3 text-xs text-white outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="font-display text-4xs uppercase tracking-widest text-gray-500 font-bold">ROUND NUMBER</label>
                <input
                  type="number"
                  value={round}
                  onChange={(e) => setRound(e.target.value)}
                  className="w-full bg-black/40 border border-gray-800 focus:border-cyber-purple/50 focus:shadow-neon-purple rounded-xl p-3 text-xs text-white outline-none"
                  required
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="font-display text-4xs uppercase tracking-widest text-gray-500 font-bold">BRACKET POSITION</label>
                <input
                  type="number"
                  value={bracketPosition}
                  onChange={(e) => setBracketPosition(e.target.value)}
                  className="w-full bg-black/40 border border-gray-800 focus:border-cyber-purple/50 focus:shadow-neon-purple rounded-xl p-3 text-xs text-white outline-none"
                  required
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-display text-4xs uppercase tracking-widest text-gray-500 font-bold">DECLARED WINNER</label>
              <select
                value={winner}
                onChange={(e) => setWinner(e.target.value)}
                className="bg-cyber-black border border-gray-800 focus:border-cyber-purple/50 focus:shadow-neon-purple rounded-xl p-3 text-xs text-gray-400 outline-none w-full"
              >
                <option value="">Awaiting Winner...</option>
                <option value={teamAId}>Team A</option>
                <option value={teamBId}>Team B</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-display text-4xs uppercase tracking-widest text-gray-500 font-bold">MATCH DATE</label>
              <input
                type="date"
                value={matchDate}
                onChange={(e) => setMatchDate(e.target.value)}
                className="w-full bg-black/40 border border-gray-800 focus:border-cyber-purple/50 focus:shadow-neon-purple rounded-xl p-3 text-xs text-white outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-display text-4xs uppercase tracking-widest text-gray-500 font-bold">STREAM BROADCAST URL</label>
              <input
                type="text"
                value={streamUrl}
                onChange={(e) => setStreamUrl(e.target.value)}
                placeholder="https://twitch.tv/streamer"
                className="w-full bg-black/40 border border-gray-800 focus:border-cyber-purple/50 focus:shadow-neon-purple rounded-xl p-3 text-xs text-white outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-display text-4xs uppercase tracking-widest text-gray-500 font-bold">STATUS</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="bg-cyber-black border border-gray-800 focus:border-cyber-purple/50 focus:shadow-neon-purple rounded-xl p-3 text-xs text-gray-400 outline-none w-full"
              >
                <option value="upcoming">Upcoming</option>
                <option value="live">Live</option>
                <option value="completed">Completed</option>
              </select>
            </div>

            <NeonButton type="submit" variant="purple" className="w-full mt-2 py-2.5 text-xs">
              Save Match Records
            </NeonButton>
          </form>
        </Modal>
      )}
    </div>
  );
}

export default MatchManagement;
