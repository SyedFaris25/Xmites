import React, { useState } from "react";
import { useAuth } from "../contexts/AuthContext.jsx";
import { useDocument, useCollection } from "../hooks/useFirestore.js";
import { firestoreService } from "../services/firestoreService.js";
import { storageService } from "../services/storageService.js";
import PageTransition from "../components/layout/PageTransition.jsx";
import GlassCard from "../components/ui/GlassCard.jsx";
import NeonButton from "../components/ui/NeonButton.jsx";
import StatusBadge from "../components/ui/StatusBadge.jsx";
import Toast from "../components/ui/Toast.jsx";
import { SkeletonCard } from "../components/ui/LoadingSkeleton.jsx";
import { formatDate } from "../utils/helpers.js";
import { User, Shield, Image, Plus, Check } from "lucide-react";
import { where, orderBy, limit } from "firebase/firestore";

export function Dashboard() {
  const { user } = useAuth();
  const [editingName, setEditingName] = useState(false);
  const [newName, setNewName] = useState(user?.displayName || "");
  const [uploading, setUploading] = useState(false);
  
  // Team Form
  const [creatingTeam, setCreatingTeam] = useState(false);
  const [teamName, setTeamName] = useState("");
  const [teamDesc, setTeamDesc] = useState("");
  const [teamLogoFile, setTeamLogoFile] = useState(null);

  // Toast Alerts
  const [toastOpen, setToastOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const [toastType, setToastType] = useState("success");

  // Subscribe to user doc
  const { data: userDoc, loading: uLoading } = useDocument("users", user?.uid);
  
  // Subscribe to user registrations
  const { data: regs = [], loading: rLoading } = useCollection("registrations", [
    where("userId", "==", user?.uid || "none")
  ]);

  // Subscribe to user's captained team
  const { data: teams = [] } = useCollection("teams", [
    where("captain", "==", user?.uid || "none")
  ]);
  const myTeam = teams[0] || null;

  // Subscribe to personal activity feed
  const { data: personalFeed = [] } = useCollection("activityFeed", [
    orderBy("createdAt", "desc"),
    limit(5)
  ]);

  const handleUpdateName = async () => {
    try {
      await firestoreService.update("users", user.uid, { name: newName });
      setEditingName(false);
      setToastMsg("Name updated successfully!");
      setToastType("success");
      setToastOpen(true);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      setUploading(true);
      const downloadUrl = await storageService.uploadAvatar(user.uid, file);
      await firestoreService.update("users", user.uid, { photoURL: downloadUrl });
      setToastMsg("Avatar uploaded successfully!");
      setToastType("success");
      setToastOpen(true);
    } catch (err) {
      console.error(err);
      setToastMsg(err.message || "Failed to upload avatar.");
      setToastType("error");
      setToastOpen(true);
    } finally {
      setUploading(false);
    }
  };

  const handleCreateTeam = async (e) => {
    e.preventDefault();
    if (!teamName || !teamDesc) return;

    try {
      setLoadingReg(true);
      // Create team document first
      const newTeam = await firestoreService.add("teams", {
        teamName,
        description: teamDesc,
        captain: user.uid,
        members: [user.uid],
        wins: 0,
        losses: 0,
        points: 0,
        logo: ""
      }, user.uid);

      // Upload logo if selected
      if (teamLogoFile) {
        const logoUrl = await storageService.uploadTeamLogo(newTeam.id, teamLogoFile);
        await firestoreService.update("teams", newTeam.id, { logo: logoUrl }, user.uid);
      }

      setToastMsg(`Team "${teamName}" formed successfully!`);
      setToastType("success");
      setToastOpen(true);
      setCreatingTeam(false);
      setTeamName("");
      setTeamDesc("");
      setTeamLogoFile(null);
    } catch (err) {
      console.error(err);
      setToastMsg("Failed to create team.");
      setToastType("error");
      setToastOpen(true);
    } finally {
      setLoadingReg(false);
    }
  };

  const [loadingReg, setLoadingReg] = useState(false);

  if (uLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16">
        <SkeletonCard className="max-w-4xl mx-auto h-[400px]" />
      </div>
    );
  }

  return (
    <PageTransition>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 text-left">
        
        {/* Header Title */}
        <div className="border-b border-gray-900 pb-6 mb-10">
          <h1 className="font-display text-2xl uppercase tracking-widest text-white font-black">
            Dashboard
          </h1>
          <p className="text-2xs text-gray-500 font-sans mt-2">
            MANAGE PROFILE, TEAM ROSTERS, AND TOURNAMENT TICKETS
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Column 1: Profile & Team details */}
          <div className="lg:col-span-1 flex flex-col gap-6">
            
            {/* User Profile Info Card */}
            <GlassCard glow="purple" className="p-6 border-gray-800" hoverEffect={false}>
              <div className="flex flex-col items-center text-center gap-4">
                <div className="relative group">
                  <div className="h-20 w-20 rounded-full bg-cyber-purple/10 border border-cyber-purple/20 flex items-center justify-center shrink-0 shadow-neon-purple overflow-hidden">
                    {userDoc?.photoURL ? (
                      <img src={userDoc.photoURL} alt={user.displayName} className="h-full w-full object-cover rounded-full" />
                    ) : (
                      <User className="h-10 w-10 text-cyber-glow" />
                    )}
                  </div>
                  <label className="absolute inset-0 flex items-center justify-center bg-black/60 opacity-0 group-hover:opacity-100 rounded-full cursor-pointer transition-opacity">
                    <input type="file" onChange={handleAvatarUpload} className="hidden" accept="image/*" disabled={uploading} />
                    <Image className="h-5 w-5 text-white" />
                  </label>
                </div>

                <div>
                  {editingName ? (
                    <div className="flex gap-2 items-center">
                      <input 
                        type="text" 
                        value={newName} 
                        onChange={(e) => setNewName(e.target.value)} 
                        className="bg-black border border-gray-800 rounded px-2 py-1 text-xs text-white"
                      />
                      <button onClick={handleUpdateName} className="text-cyber-cyan cursor-pointer"><Check className="h-4 w-4" /></button>
                    </div>
                  ) : (
                    <h3 className="font-display text-xs font-bold text-gray-200 uppercase tracking-wide flex items-center gap-2 justify-center">
                      {userDoc?.name || "Gamer"}
                      <button onClick={() => setEditingName(true)} className="text-gray-500 hover:text-white text-3xs font-sans font-normal hover:underline cursor-pointer">(Edit)</button>
                    </h3>
                  )}
                  <span className="text-[10px] text-gray-500 font-mono block mt-1">{user.email}</span>
                  <StatusBadge status={userDoc?.role} className="mt-3" />
                </div>
              </div>
            </GlassCard>

            {/* Team Management Panel */}
            <GlassCard glow="cyan" className="p-6 border-gray-800 text-left" hoverEffect={false}>
              <h3 className="font-display text-xs uppercase tracking-widest text-cyber-cyan border-b border-gray-900 pb-2 mb-4">
                My Team
              </h3>

              {myTeam ? (
                <div className="flex flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 bg-cyber-cyan/10 border border-cyber-cyan/20 rounded-lg flex items-center justify-center shrink-0">
                      {myTeam.logo ? (
                        <img src={myTeam.logo} alt={myTeam.teamName} className="h-full w-full object-cover rounded-lg" />
                      ) : (
                        <Shield className="h-5 w-5 text-cyber-cyan" />
                      )}
                    </div>
                    <div>
                      <h4 className="font-display text-xs font-bold text-gray-200 uppercase tracking-wide">
                        {myTeam.teamName}
                      </h4>
                      <span className="text-4xs text-gray-500 uppercase tracking-widest font-mono">
                        Record: {myTeam.wins}W - {myTeam.losses}L
                      </span>
                    </div>
                  </div>
                  <p className="text-3xs text-gray-400 font-sans leading-relaxed">
                    {myTeam.description}
                  </p>
                </div>
              ) : creatingTeam ? (
                <form onSubmit={handleCreateTeam} className="flex flex-col gap-3">
                  <input
                    type="text"
                    value={teamName}
                    onChange={(e) => setTeamName(e.target.value)}
                    placeholder="Team Name"
                    className="w-full bg-black/40 border border-gray-800 rounded-lg p-2 text-xs text-white outline-none"
                    required
                  />
                  <textarea
                    value={teamDesc}
                    onChange={(e) => setTeamDesc(e.target.value)}
                    placeholder="Team Bio"
                    rows={3}
                    className="w-full bg-black/40 border border-gray-800 rounded-lg p-2 text-xs text-white outline-none resize-none"
                    required
                  />
                  <div className="flex flex-col gap-1.5">
                    <label className="text-4xs text-gray-500 uppercase font-display font-bold">Team Logo</label>
                    <input
                      type="file"
                      onChange={(e) => setTeamLogoFile(e.target.files[0])}
                      className="text-4xs text-gray-500 cursor-pointer"
                      accept="image/*"
                    />
                  </div>
                  <div className="flex gap-2 mt-2">
                    <NeonButton onClick={() => setCreatingTeam(false)} variant="outline" className="flex-1 py-1.5 text-3xs">
                      Cancel
                    </NeonButton>
                    <NeonButton type="submit" loading={loadingReg} variant="cyan" className="flex-1 py-1.5 text-3xs">
                      Form Team
                    </NeonButton>
                  </div>
                </form>
              ) : (
                <div className="text-center py-6">
                  <p className="text-3xs text-gray-500 font-display uppercase tracking-widest mb-4">You are not in a team.</p>
                  <NeonButton onClick={() => setCreatingTeam(true)} variant="cyan" className="w-full text-xs gap-1">
                    <Plus className="h-3.5 w-3.5" /> Create Team
                  </NeonButton>
                </div>
              )}
            </GlassCard>

          </div>

          {/* Column 2 & 3: Personal Feed & Registrations */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            
            {/* My Registrations */}
            <GlassCard glow="none" className="p-6 border-gray-900 bg-cyber-dark/10 text-left" hoverEffect={false}>
              <h3 className="font-display text-xs uppercase tracking-widest text-cyber-purple border-b border-gray-900 pb-2 mb-4">
                Tournament Tickets & Registrations
              </h3>

              {rLoading ? (
                <span className="text-3xs text-gray-600 font-display uppercase tracking-widest">Checking database...</span>
              ) : regs.length === 0 ? (
                <div className="py-8 text-center text-gray-500 font-display uppercase tracking-widest text-3xs border border-dashed border-gray-900 rounded-xl bg-black/20">
                  You are not registered in any current competitive brackets.
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {regs.map((reg) => (
                    <div 
                      key={reg.id} 
                      className="flex items-center justify-between p-3 rounded-xl border border-gray-950 bg-black/20"
                    >
                      <div>
                        <span className="font-display text-4xs uppercase tracking-widest text-cyber-cyan font-bold block">
                          {reg.registrationType} REGISTRATION
                        </span>
                        <span className="text-xs text-gray-300 font-display font-bold">
                          ID: {reg.tournamentId || reg.eventId}
                        </span>
                      </div>
                      <StatusBadge status={reg.status} />
                    </div>
                  ))}
                </div>
              )}
            </GlassCard>

            {/* Personal Activity Log Feed */}
            <GlassCard glow="none" className="p-6 border-gray-900 bg-cyber-dark/10 text-left" hoverEffect={false}>
              <h3 className="font-display text-xs uppercase tracking-widest text-gray-400 border-b border-gray-900 pb-2 mb-4">
                Personal Activity Feed
              </h3>

              <div className="flex flex-col gap-4 max-h-[300px] overflow-y-auto pr-2">
                {personalFeed.length === 0 ? (
                  <span className="text-3xs text-gray-600 font-display uppercase tracking-widest">Clear skies...</span>
                ) : (
                  personalFeed.map((feed) => (
                    <div key={feed.id} className="border-b border-gray-900/40 pb-2 last:border-b-0">
                      <span className="text-4xs text-gray-500 font-mono block">
                        {formatDate(feed.createdAt)}
                      </span>
                      <h4 className="font-display text-xs font-bold text-gray-300 uppercase mt-0.5">
                        {feed.title}
                      </h4>
                      <p className="text-3xs text-gray-400 mt-0.5">
                        {feed.description}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </GlassCard>

          </div>
        </div>

        {/* Success Alert toast */}
        <Toast isOpen={toastOpen} onClose={() => setToastOpen(false)} message={toastMsg} type={toastType} />

      </div>
    </PageTransition>
  );
}

export default Dashboard;
