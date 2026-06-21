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

export function EventManagement() {
  const { user } = useAuth();
  const { data: events = [], loading } = useCollection("events");

  // Modals
  const [modalOpen, setModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);

  // Form State
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");
  const [date, setDate] = useState("");
  const [location, setLocation] = useState("");
  const [game, setGame] = useState("");
  const [registrationFee, setRegistrationFee] = useState("Free");
  const [maxParticipants, setMaxParticipants] = useState(100);
  const [status, setStatus] = useState("upcoming");

  const openAddModal = () => {
    setEditingEvent(null);
    setTitle("");
    setDescription("");
    setImage("");
    setDate("");
    setLocation("");
    setGame("");
    setRegistrationFee("Free");
    setMaxParticipants(100);
    setStatus("upcoming");
    setModalOpen(true);
  };

  const openEditModal = (ev) => {
    setEditingEvent(ev);
    setTitle(ev.title || "");
    setDescription(ev.description || "");
    setImage(ev.image || "");
    setDate(ev.date ? new Date(ev.date.seconds * 1000).toISOString().split("T")[0] : "");
    setLocation(ev.location || "");
    setGame(ev.game || "");
    setRegistrationFee(ev.registrationFee || "Free");
    setMaxParticipants(ev.maxParticipants || 100);
    setStatus(ev.status || "upcoming");
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !date) return;

    const payload = {
      title,
      description,
      image,
      date: new Date(date),
      location,
      game,
      registrationFee,
      maxParticipants: Number(maxParticipants),
      status
    };

    try {
      if (editingEvent) {
        await firestoreService.update("events", editingEvent.id, payload, user.uid);
      } else {
        await firestoreService.add("events", payload, user.uid);
      }
      setModalOpen(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (eventId) => {
    if (!window.confirm("Are you sure you want to delete this event?")) return;
    try {
      await firestoreService.delete("events", eventId, user.uid);
    } catch (err) {
      console.error(err);
    }
  };

  const columns = [
    {
      header: "Title",
      accessor: "title",
      cellClass: "font-display text-xs text-gray-200 font-bold"
    },
    {
      header: "Date",
      accessor: "date",
      cellClass: "font-mono text-gray-500 text-[10px]",
      cell: (row) => formatDate(row.date)
    },
    {
      header: "Location",
      accessor: "location",
      cellClass: "text-gray-400 font-display text-2xs uppercase"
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
            Community Events
          </h2>
          <span className="text-4xs text-gray-500 uppercase tracking-widest font-mono">
            LAN meetups and non-bracket community labs
          </span>
        </div>
        <NeonButton onClick={openAddModal} variant="purple" className="text-xs gap-1.5">
          <Plus className="h-4 w-4" /> Add Event
        </NeonButton>
      </div>

      <DataTable 
        columns={columns} 
        data={events} 
        loading={loading} 
        emptyMessage="No community events added in database." 
      />

      {/* Add/Edit Modal */}
      {modalOpen && (
        <Modal 
          isOpen={modalOpen} 
          onClose={() => setModalOpen(false)} 
          title={editingEvent ? "Edit Event Record" : "Add Community Event"}
        >
          <form onSubmit={handleSubmit} className="flex flex-col gap-4 text-left">
            <div className="flex flex-col gap-1.5">
              <label className="font-display text-4xs uppercase tracking-widest text-gray-500 font-bold">EVENT TITLE</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-black/40 border border-gray-800 focus:border-cyber-purple/50 focus:shadow-neon-purple rounded-xl p-3 text-xs text-white outline-none"
                required
              />
            </div>
            
            <div className="flex flex-col gap-1.5">
              <label className="font-display text-4xs uppercase tracking-widest text-gray-500 font-bold">DATE</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-black/40 border border-gray-800 focus:border-cyber-purple/50 focus:shadow-neon-purple rounded-xl p-3 text-xs text-white outline-none"
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-display text-4xs uppercase tracking-widest text-gray-500 font-bold">LOCATION / HOST</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Discord Stage, LAN Arena"
                className="w-full bg-black/40 border border-gray-800 focus:border-cyber-purple/50 focus:shadow-neon-purple rounded-xl p-3 text-xs text-white outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-display text-4xs uppercase tracking-widest text-gray-500 font-bold">GAME NAME</label>
              <input
                type="text"
                value={game}
                onChange={(e) => setGame(e.target.value)}
                className="w-full bg-black/40 border border-gray-800 focus:border-cyber-purple/50 focus:shadow-neon-purple rounded-xl p-3 text-xs text-white outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-display text-4xs uppercase tracking-widest text-gray-500 font-bold">REGISTRATION FEE</label>
              <input
                type="text"
                value={registrationFee}
                onChange={(e) => setRegistrationFee(e.target.value)}
                className="w-full bg-black/40 border border-gray-800 focus:border-cyber-purple/50 focus:shadow-neon-purple rounded-xl p-3 text-xs text-white outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-display text-4xs uppercase tracking-widest text-gray-500 font-bold">MAX PARTICIPANTS</label>
              <input
                type="number"
                value={maxParticipants}
                onChange={(e) => setMaxParticipants(e.target.value)}
                className="w-full bg-black/40 border border-gray-800 focus:border-cyber-purple/50 focus:shadow-neon-purple rounded-xl p-3 text-xs text-white outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-display text-4xs uppercase tracking-widest text-gray-500 font-bold">COVER IMAGE URL</label>
              <input
                type="text"
                value={image}
                onChange={(e) => setImage(e.target.value)}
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
                <option value="live">Live</option>
                <option value="completed">Completed</option>
              </select>
            </div>

            <NeonButton type="submit" variant="purple" className="w-full mt-2 py-2.5 text-xs">
              Save Event
            </NeonButton>
          </form>
        </Modal>
      )}
    </div>
  );
}

export default EventManagement;
