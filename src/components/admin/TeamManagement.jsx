import React, { useState } from "react";
import { useCollection } from "../../hooks/useFirestore.js";
import { useAuth } from "../../contexts/AuthContext.jsx";
import { firestoreService } from "../../services/firestoreService.js";
import DataTable from "../ui/DataTable.jsx";
import NeonButton from "../ui/NeonButton.jsx";
import Modal from "../ui/Modal.jsx";
import { Edit2, Plus, Trash2 } from "lucide-react";

export function TeamManagement() {
  const { user } = useAuth();
  const { data: teams = [], loading } = useCollection("teams");
  const { data: users = [] } = useCollection("users");

  // Modals
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTeam, setEditingTeam] = useState(null);

  // Form State
  const [teamName, setTeamName] = useState("");
  const [description, setDescription] = useState("");
  const [logo, setLogo] = useState("");
  const [captain, setCaptain] = useState("");

  const openAddModal = () => {
    setEditingTeam(null);
    setTeamName("");
    setDescription("");
    setLogo("");
    setCaptain(users[0]?.id || "");
    setModalOpen(true);
  };

  const openEditModal = (t) => {
    setEditingTeam(t);
    setTeamName(t.teamName || "");
    setDescription(t.description || "");
    setLogo(t.logo || "");
    setCaptain(t.captain || "");
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!teamName || !captain) return;

    const payload = {
      teamName,
      description,
      logo,
      captain,
      members: [captain] // Auto-initialize with captain
    };

    try {
      if (editingTeam) {
        await firestoreService.update("teams", editingTeam.id, payload, user.uid);
      } else {
        await firestoreService.add("teams", payload, user.uid);
      }
      setModalOpen(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (tId) => {
    if (!window.confirm("Are you sure you want to disband this team?")) return;
    try {
      await firestoreService.delete("teams", tId, user.uid);
    } catch (err) {
      console.error(err);
    }
  };

  const getCaptainName = (cuid) => {
    const u = users.find((usr) => usr.id === cuid);
    return u ? u.name : "Unknown User";
  };

  const columns = [
    {
      header: "Logo",
      accessor: "logo",
      cellClass: "w-16 text-center",
      cell: (row) => (
        <div className="h-8 w-8 rounded bg-black/40 border border-gray-950 flex items-center justify-center shrink-0 mx-auto">
          {row.logo ? (
            <img src={row.logo} alt={row.teamName} className="h-full w-full object-cover rounded" />
          ) : (
            <span className="text-4xs text-gray-700 font-bold font-display">T</span>
          )}
        </div>
      )
    },
    {
      header: "Team Name",
      accessor: "teamName",
      cellClass: "font-display text-xs text-gray-200 font-bold"
    },
    {
      header: "Captain",
      accessor: "captain",
      cellClass: "font-display text-2xs text-gray-400 font-bold",
      cell: (row) => getCaptainName(row.captain)
    },
    {
      header: "Points",
      accessor: "points",
      headerClass: "text-center text-cyber-cyan",
      cellClass: "text-center text-cyber-cyan font-display font-black",
      cell: (row) => `${row.points ?? 0} PTS`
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
            Team Vanguard Roster
          </h2>
          <span className="text-4xs text-gray-500 uppercase tracking-widest font-mono">
            Disband or manage competitive esports teams and captains
          </span>
        </div>
        <NeonButton onClick={openAddModal} variant="purple" className="text-xs gap-1.5">
          <Plus className="h-4 w-4" /> Form Team
        </NeonButton>
      </div>

      <DataTable 
        columns={columns} 
        data={teams} 
        loading={loading} 
        emptyMessage="No competitive squads formed in database." 
      />

      {/* Add/Edit Modal */}
      {modalOpen && (
        <Modal 
          isOpen={modalOpen} 
          onClose={() => setModalOpen(false)} 
          title={editingTeam ? "Edit Team Record" : "Form Squad"}
        >
          <form onSubmit={handleSubmit} className="flex flex-col gap-4 text-left">
            <div className="flex flex-col gap-1.5">
              <label className="font-display text-4xs uppercase tracking-widest text-gray-500 font-bold">TEAM NAME</label>
              <input
                type="text"
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
                className="w-full bg-black/40 border border-gray-800 focus:border-cyber-purple/50 focus:shadow-neon-purple rounded-xl p-3 text-xs text-white outline-none"
                required
              />
            </div>
            
            <div className="flex flex-col gap-1.5">
              <label className="font-display text-4xs uppercase tracking-widest text-gray-500 font-bold">ASSIGN CAPTAIN</label>
              <select
                value={captain}
                onChange={(e) => setCaptain(e.target.value)}
                className="bg-cyber-black border border-gray-800 focus:border-cyber-purple/50 focus:shadow-neon-purple rounded-xl p-3 text-xs text-gray-400 outline-none w-full"
                required
              >
                {users.map((u) => (
                  <option key={u.id} value={u.id}>{u.name}</option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-display text-4xs uppercase tracking-widest text-gray-500 font-bold">LOGO IMAGE URL</label>
              <input
                type="text"
                value={logo}
                onChange={(e) => setLogo(e.target.value)}
                placeholder="https://example.com/logo.png"
                className="w-full bg-black/40 border border-gray-800 focus:border-cyber-purple/50 focus:shadow-neon-purple rounded-xl p-3 text-xs text-white outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-display text-4xs uppercase tracking-widest text-gray-500 font-bold">DESCRIPTION / BIO</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className="w-full bg-black/40 border border-gray-800 focus:border-cyber-purple/50 focus:shadow-neon-purple rounded-xl p-3 text-xs text-white outline-none resize-none"
              />
            </div>

            <NeonButton type="submit" variant="purple" className="w-full mt-2 py-2.5 text-xs">
              Save Squad
            </NeonButton>
          </form>
        </Modal>
      )}
    </div>
  );
}

export default TeamManagement;
