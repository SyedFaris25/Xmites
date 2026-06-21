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

export function TournamentManagement() {
  const { user } = useAuth();
  const { data: tournaments = [], loading } = useCollection("tournaments");
  const { data: games = [] } = useCollection("games");

  // Modals
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTournament, setEditingTournament] = useState(null);

  // Form State
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [banner, setBanner] = useState("");
  const [gameId, setGameId] = useState("");
  const [format, setFormat] = useState("single_elimination");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [prizePool, setPrizePool] = useState("");
  const [maxTeams, setMaxTeams] = useState(16);
  const [status, setStatus] = useState("upcoming");

  const openAddModal = () => {
    setEditingTournament(null);
    setTitle("");
    setDescription("");
    setBanner("");
    setGameId(games[0]?.id || "");
    setFormat("single_elimination");
    setStartDate("");
    setEndDate("");
    setPrizePool("");
    setMaxTeams(16);
    setStatus("upcoming");
    setModalOpen(true);
  };

  const openEditModal = (t) => {
    setEditingTournament(t);
    setTitle(t.title || "");
    setDescription(t.description || "");
    setBanner(t.banner || "");
    setGameId(t.gameId || "");
    setFormat(t.format || "single_elimination");
    setStartDate(t.startDate ? new Date(t.startDate.seconds * 1000).toISOString().split("T")[0] : "");
    setEndDate(t.endDate ? new Date(t.endDate.seconds * 1000).toISOString().split("T")[0] : "");
    setPrizePool(t.prizePool || "");
    setMaxTeams(t.maxTeams || 16);
    setStatus(t.status || "upcoming");
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !startDate || !gameId) return;

    const payload = {
      title,
      description,
      banner,
      gameId,
      format,
      startDate: new Date(startDate),
      endDate: endDate ? new Date(endDate) : new Date(startDate),
      prizePool,
      maxTeams: Number(maxTeams),
      status
    };

    try {
      if (editingTournament) {
        await firestoreService.update("tournaments", editingTournament.id, payload, user.uid);
      } else {
        await firestoreService.add("tournaments", payload, user.uid);
      }
      setModalOpen(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (tId) => {
    if (!window.confirm("Are you sure you want to delete this tournament?")) return;
    try {
      await firestoreService.delete("tournaments", tId, user.uid);
    } catch (err) {
      console.error(err);
    }
  };

  const getGameName = (gid) => {
    const g = games.find((game) => game.id === gid);
    return g ? g.name : "Unknown Game";
  };

  const columns = [
    {
      header: "Title",
      accessor: "title",
      cellClass: "font-display text-xs text-gray-200 font-bold"
    },
    {
      header: "Game",
      accessor: "gameId",
      cellClass: "font-display text-4xs uppercase tracking-widest text-cyber-cyan font-bold",
      cell: (row) => getGameName(row.gameId)
    },
    {
      header: "Format",
      accessor: "format",
      cellClass: "text-gray-400 text-xs font-display",
      cell: (row) => row.format?.replace("_", " ")
    },
    {
      header: "Start Date",
      accessor: "startDate",
      cellClass: "font-mono text-gray-500 text-[10px]",
      cell: (row) => formatDate(row.startDate)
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
            Tournaments
          </h2>
          <span className="text-4xs text-gray-500 uppercase tracking-widest font-mono">
            Register competitive seasons and formats
          </span>
        </div>
        <NeonButton onClick={openAddModal} variant="purple" className="text-xs gap-1.5">
          <Plus className="h-4 w-4" /> Add Tournament
        </NeonButton>
      </div>

      <DataTable 
        columns={columns} 
        data={tournaments} 
        loading={loading} 
        emptyMessage="No competitive tournaments recorded in database." 
      />

      {/* Add/Edit Modal */}
      {modalOpen && (
        <Modal 
          isOpen={modalOpen} 
          onClose={() => setModalOpen(false)} 
          title={editingTournament ? "Edit Tournament Record" : "Add Tournament"}
        >
          <form onSubmit={handleSubmit} className="flex flex-col gap-4 text-left">
            <div className="flex flex-col gap-1.5">
              <label className="font-display text-4xs uppercase tracking-widest text-gray-500 font-bold">TOURNAMENT TITLE</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-black/40 border border-gray-800 focus:border-cyber-purple/50 focus:shadow-neon-purple rounded-xl p-3 text-xs text-white outline-none"
                required
              />
            </div>
            
            <div className="flex flex-col gap-1.5">
              <label className="font-display text-4xs uppercase tracking-widest text-gray-500 font-bold">GAME TITLE</label>
              <select
                value={gameId}
                onChange={(e) => setGameId(e.target.value)}
                className="bg-cyber-black border border-gray-800 focus:border-cyber-purple/50 focus:shadow-neon-purple rounded-xl p-3 text-xs text-gray-400 outline-none w-full"
                required
              >
                {games.map((g) => (
                  <option key={g.id} value={g.id}>{g.name}</option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-display text-4xs uppercase tracking-widest text-gray-500 font-bold">FORMAT</label>
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value)}
                className="bg-cyber-black border border-gray-800 focus:border-cyber-purple/50 focus:shadow-neon-purple rounded-xl p-3 text-xs text-gray-400 outline-none w-full"
                required
              >
                <option value="single_elimination">Single Elimination</option>
                <option value="double_elimination">Double Elimination</option>
                <option value="round_robin">Round Robin</option>
                <option value="swiss">Swiss</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="font-display text-4xs uppercase tracking-widest text-gray-500 font-bold">START DATE</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full bg-black/40 border border-gray-800 focus:border-cyber-purple/50 focus:shadow-neon-purple rounded-xl p-3 text-xs text-white outline-none"
                  required
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="font-display text-4xs uppercase tracking-widest text-gray-500 font-bold">END DATE</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full bg-black/40 border border-gray-800 focus:border-cyber-purple/50 focus:shadow-neon-purple rounded-xl p-3 text-xs text-white outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="font-display text-4xs uppercase tracking-widest text-gray-500 font-bold">PRIZE POOL</label>
                <input
                  type="text"
                  value={prizePool}
                  onChange={(e) => setPrizePool(e.target.value)}
                  placeholder="e.g. $5,000 USD"
                  className="w-full bg-black/40 border border-gray-800 focus:border-cyber-purple/50 focus:shadow-neon-purple rounded-xl p-3 text-xs text-white outline-none"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="font-display text-4xs uppercase tracking-widest text-gray-500 font-bold">MAX SQUADS</label>
                <input
                  type="number"
                  value={maxTeams}
                  onChange={(e) => setMaxTeams(e.target.value)}
                  className="w-full bg-black/40 border border-gray-800 focus:border-cyber-purple/50 focus:shadow-neon-purple rounded-xl p-3 text-xs text-white outline-none"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-display text-4xs uppercase tracking-widest text-gray-500 font-bold">BANNER COVER URL</label>
              <input
                type="text"
                value={banner}
                onChange={(e) => setBanner(e.target.value)}
                placeholder="https://example.com/banner.png"
                className="w-full bg-black/40 border border-gray-800 focus:border-cyber-purple/50 focus:shadow-neon-purple rounded-xl p-3 text-xs text-white outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-display text-4xs uppercase tracking-widest text-gray-500 font-bold">DESCRIPTION</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className="w-full bg-black/40 border border-gray-800 focus:border-cyber-purple/50 focus:shadow-neon-purple rounded-xl p-3 text-xs text-white outline-none resize-none"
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
                <option value="registration_open">Open Regs</option>
                <option value="live">Live</option>
                <option value="completed">Completed</option>
              </select>
            </div>

            <NeonButton type="submit" variant="purple" className="w-full mt-2 py-2.5 text-xs">
              Save Tournament
            </NeonButton>
          </form>
        </Modal>
      )}
    </div>
  );
}

export default TournamentManagement;
