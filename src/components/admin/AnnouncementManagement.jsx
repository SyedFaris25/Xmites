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

export function AnnouncementManagement() {
  const { user } = useAuth();
  const { data: announcements = [], loading } = useCollection("announcements");

  // Modals
  const [modalOpen, setModalOpen] = useState(false);
  const [editingAnn, setEditingAnn] = useState(null);

  // Form State
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [image, setImage] = useState("");
  const [category, setCategory] = useState("Platform Update");
  const [priority, setPriority] = useState("medium");

  const openAddModal = () => {
    setEditingAnn(null);
    setTitle("");
    setContent("");
    setImage("");
    setCategory("Platform Update");
    setPriority("medium");
    setModalOpen(true);
  };

  const openEditModal = (a) => {
    setEditingAnn(a);
    setTitle(a.title || "");
    setContent(a.content || "");
    setImage(a.image || "");
    setCategory(a.category || "Platform Update");
    setPriority(a.priority || "medium");
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !content) return;

    const payload = {
      title,
      content,
      image,
      category,
      priority
    };

    try {
      if (editingAnn) {
        await firestoreService.update("announcements", editingAnn.id, payload, user.uid);
      } else {
        await firestoreService.add("announcements", payload, user.uid);
      }
      setModalOpen(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (annId) => {
    if (!window.confirm("Are you sure you want to delete this bulletin?")) return;
    try {
      await firestoreService.delete("announcements", annId, user.uid);
    } catch (err) {
      console.error(err);
    }
  };

  const columns = [
    {
      header: "Published",
      accessor: "createdAt",
      cellClass: "font-mono text-gray-500 text-[10px]",
      cell: (row) => formatDate(row.createdAt)
    },
    {
      header: "Headline",
      accessor: "title",
      cellClass: "font-display text-xs text-gray-200 font-bold"
    },
    {
      header: "Category",
      accessor: "category",
      cellClass: "font-display text-4xs uppercase tracking-widest text-cyber-cyan font-bold"
    },
    {
      header: "Priority",
      accessor: "priority",
      cellClass: "text-center",
      cell: (row) => <StatusBadge status={row.priority} />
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
            Bulletins & Updates
          </h2>
          <span className="text-4xs text-gray-500 uppercase tracking-widest font-mono">
            Publish announcements, patches, and tournament warnings
          </span>
        </div>
        <NeonButton onClick={openAddModal} variant="purple" className="text-xs gap-1.5">
          <Plus className="h-4 w-4" /> Add Bulletin
        </NeonButton>
      </div>

      <DataTable 
        columns={columns} 
        data={announcements} 
        loading={loading} 
        emptyMessage="No bulletins logged in database." 
      />

      {/* Add/Edit Modal */}
      {modalOpen && (
        <Modal 
          isOpen={modalOpen} 
          onClose={() => setModalOpen(false)} 
          title={editingAnn ? "Edit Bulletin" : "Publish Bulletin"}
        >
          <form onSubmit={handleSubmit} className="flex flex-col gap-4 text-left">
            <div className="flex flex-col gap-1.5">
              <label className="font-display text-4xs uppercase tracking-widest text-gray-500 font-bold">BULLETIN HEADLINE</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-black/40 border border-gray-800 focus:border-cyber-purple/50 focus:shadow-neon-purple rounded-xl p-3 text-xs text-white outline-none"
                required
              />
            </div>
            
            <div className="flex flex-col gap-1.5">
              <label className="font-display text-4xs uppercase tracking-widest text-gray-500 font-bold">CATEGORY TAG</label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="e.g. Patch Notes, Event Rules"
                className="w-full bg-black/40 border border-gray-800 focus:border-cyber-purple/50 focus:shadow-neon-purple rounded-xl p-3 text-xs text-white outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-display text-4xs uppercase tracking-widest text-gray-500 font-bold">IMAGE URL</label>
              <input
                type="text"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                placeholder="https://example.com/image.png"
                className="w-full bg-black/40 border border-gray-800 focus:border-cyber-purple/50 focus:shadow-neon-purple rounded-xl p-3 text-xs text-white outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-display text-4xs uppercase tracking-widest text-gray-500 font-bold">PRIORITY STATE</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="bg-cyber-black border border-gray-800 focus:border-cyber-purple/50 focus:shadow-neon-purple rounded-xl p-3 text-xs text-gray-400 outline-none w-full"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="pinned">Pinned (Banner display)</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-display text-4xs uppercase tracking-widest text-gray-500 font-bold">CONTENT BODY</label>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={6}
                className="w-full bg-black/40 border border-gray-800 focus:border-cyber-purple/50 focus:shadow-neon-purple rounded-xl p-3 text-xs text-white outline-none resize-none"
                required
              />
            </div>

            <NeonButton type="submit" variant="purple" className="w-full mt-2 py-2.5 text-xs">
              Publish Bulletin
            </NeonButton>
          </form>
        </Modal>
      )}
    </div>
  );
}

export default AnnouncementManagement;
