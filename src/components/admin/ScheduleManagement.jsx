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

export function ScheduleManagement() {
  const { user } = useAuth();
  const { data: schedules = [], loading } = useCollection("schedules");
  const { data: tournaments = [] } = useCollection("tournaments");
  const { data: matches = [] } = useCollection("matches");

  // Modals
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState(null);

  // Form State
  const [tournamentId, setTournamentId] = useState("");
  const [matchId, setMatchId] = useState("");
  const [game, setGame] = useState("");
  const [teamA, setTeamA] = useState("");
  const [teamB, setTeamB] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [status, setStatus] = useState("upcoming");
  const [result, setResult] = useState("");

  const openAddModal = () => {
    setEditingSchedule(null);
    setTournamentId(tournaments[0]?.id || "");
    setMatchId(matches[0]?.id || "");
    setGame("");
    setTeamA("");
    setTeamB("");
    setDate("");
    setTime("18:00 UTC");
    setStatus("upcoming");
    setResult("");
    setModalOpen(true);
  };

  const openEditModal = (s) => {
    setEditingSchedule(s);
    setTournamentId(s.tournamentId || "");
    setMatchId(s.matchId || "");
    setGame(s.game || "");
    setTeamA(s.teamA || "");
    setTeamB(s.teamB || "");
    setDate(s.date ? new Date(s.date.seconds * 1000).toISOString().split("T")[0] : "");
    setTime(s.time || "");
    setStatus(s.status || "upcoming");
    setResult(s.result || "");
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!tournamentId || !teamA || !teamB || !date) return;

    const payload = {
      tournamentId,
      matchId,
      game,
      teamA,
      teamB,
      date: new Date(date),
      time,
      status,
      result
    };

    try {
      if (editingSchedule) {
        await firestoreService.update("schedules", editingSchedule.id, payload, user.uid);
      } else {
        await firestoreService.add("schedules", payload, user.uid);
      }
      setModalOpen(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (sId) => {
    if (!window.confirm("Are you sure you want to delete this schedule entry?")) return;
    try {
      await firestoreService.delete("schedules", sId, user.uid);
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
      cell: (row) => `${row.teamA || "TBD"} vs ${row.teamB || "TBD"}`
    },
    {
      header: "Date/Time",
      cellClass: "font-mono text-gray-500 text-[10px]",
      cell: (row) => `${formatDate(row.date)} @ ${row.time}`
    },
    {
      header: "Status",
      accessor: "status",
      cellClass: "text-center",
      cell: (row) => <StatusBadge status={row.status} />
    },
    {
      header: "Outcome",
      accessor: "result",
      cellClass: "text-cyber-cyan text-xs font-display font-bold",
      cell: (row) => row.result || "Awaiting..."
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
            Schedule Index
          </h2>
          <span className="text-4xs text-gray-500 uppercase tracking-widest font-mono">
            Direct schedule mappings for active tournament brackets
          </span>
        </div>
        <NeonButton onClick={openAddModal} variant="purple" className="text-xs gap-1.5">
          <Plus className="h-4 w-4" /> Add Schedule
        </NeonButton>
      </div>

      <DataTable 
        columns={columns} 
        data={schedules} 
        loading={loading} 
        emptyMessage="No schedules mapped in database." 
      />

      {/* Add/Edit Modal */}
      {modalOpen && (
        <Modal 
          isOpen={modalOpen} 
          onClose={() => setModalOpen(false)} 
          title={editingSchedule ? "Edit Schedule Mapping" : "Add Schedule Mapping"}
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

            <div className="flex flex-col gap-1.5">
              <label className="font-display text-4xs uppercase tracking-widest text-gray-500 font-bold">MATCH DOCUMENT ID (Optional)</label>
              <input
                type="text"
                value={matchId}
                onChange={(e) => setMatchId(e.target.value)}
                placeholder="ID of matched simulation"
                className="w-full bg-black/40 border border-gray-800 focus:border-cyber-purple/50 focus:shadow-neon-purple rounded-xl p-3 text-xs text-white outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-display text-4xs uppercase tracking-widest text-gray-500 font-bold">GAME NAME</label>
              <input
                type="text"
                value={game}
                onChange={(e) => setGame(e.target.value)}
                placeholder="e.g. Valorant, League of Legends"
                className="w-full bg-black/40 border border-gray-800 focus:border-cyber-purple/50 focus:shadow-neon-purple rounded-xl p-3 text-xs text-white outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="font-display text-4xs uppercase tracking-widest text-gray-500 font-bold">TEAM A NAME</label>
                <input
                  type="text"
                  value={teamA}
                  onChange={(e) => setTeamA(e.target.value)}
                  className="w-full bg-black/40 border border-gray-800 focus:border-cyber-purple/50 focus:shadow-neon-purple rounded-xl p-3 text-xs text-white outline-none"
                  required
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="font-display text-4xs uppercase tracking-widest text-gray-500 font-bold">TEAM B NAME</label>
                <input
                  type="text"
                  value={teamB}
                  onChange={(e) => setTeamB(e.target.value)}
                  className="w-full bg-black/40 border border-gray-800 focus:border-cyber-purple/50 focus:shadow-neon-purple rounded-xl p-3 text-xs text-white outline-none"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="font-display text-4xs uppercase tracking-widest text-gray-500 font-bold">MATCH DATE</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full bg-black/40 border border-gray-800 focus:border-cyber-purple/50 focus:shadow-neon-purple rounded-xl p-3 text-xs text-white outline-none"
                  required
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="font-display text-4xs uppercase tracking-widest text-gray-500 font-bold">MATCH TIME</label>
                <input
                  type="text"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  placeholder="e.g. 18:00 UTC"
                  className="w-full bg-black/40 border border-gray-800 focus:border-cyber-purple/50 focus:shadow-neon-purple rounded-xl p-3 text-xs text-white outline-none"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-display text-4xs uppercase tracking-widest text-gray-500 font-bold">OUTCOME / RESULT</label>
              <input
                type="text"
                value={result}
                onChange={(e) => setResult(e.target.value)}
                placeholder="e.g. Team A (3) - (1) Team B"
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
              Save Schedule Mapping
            </NeonButton>
          </form>
        </Modal>
      )}
    </div>
  );
}

export default ScheduleManagement;
