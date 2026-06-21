import React, { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useDocument, useCollection } from "../hooks/useFirestore.js";
import { useAuth } from "../contexts/AuthContext.jsx";
import { firestoreService } from "../services/firestoreService.js";
import PageTransition from "../components/layout/PageTransition.jsx";
import GlassCard from "../components/ui/GlassCard.jsx";
import NeonButton from "../components/ui/NeonButton.jsx";
import StatusBadge from "../components/ui/StatusBadge.jsx";
import Modal from "../components/ui/Modal.jsx";
import Toast from "../components/ui/Toast.jsx";
import { SkeletonCard } from "../components/ui/LoadingSkeleton.jsx";
import { formatDate } from "../utils/helpers.js";
import { where } from "firebase/firestore";

// Brackets components
import BracketView from "../components/tournament/BracketView.jsx";
import RoundRobinTable from "../components/tournament/RoundRobinTable.jsx";
import SwissPairingTable from "../components/tournament/SwissPairingTable.jsx";
import TournamentTimeline from "../components/tournament/TournamentTimeline.jsx";

export function TournamentDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("overview"); // overview, brackets, timeline
  const [registerModalOpen, setRegisterModalOpen] = useState(false);
  const [loadingReg, setLoadingReg] = useState(false);
  
  // Toast alert
  const [toastOpen, setToastOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const [toastType, setToastType] = useState("success");

  // Subscribe to tournament doc
  const { data: tournament, loading: tLoading } = useDocument("tournaments", id);
  // Subscribe to matches
  const { data: matches = [] } = useCollection("matches", [where("tournamentId", "==", id)]);
  // Subscribe to approved registrations (teams)
  const { data: regs = [] } = useCollection("registrations", [
    where("tournamentId", "==", id),
    where("status", "==", "approved")
  ]);

  // Fetch all teams to get details of registered teams
  const { data: allTeams = [] } = useCollection("teams");

  // Filter approved registered teams in this tournament
  const registeredTeams = allTeams.filter((team) => 
    regs.some((r) => r.teamId === team.id)
  );

  const getFormatLabel = (fmt) => {
    switch (fmt) {
      case "single_elimination": return "Single Elimination";
      case "double_elimination": return "Double Elimination";
      case "round_robin": return "Round Robin";
      case "swiss": return "Swiss System";
      default: return "Championship Series";
    }
  };

  const handleRegisterClick = async () => {
    if (!user) {
      setToastMsg("You must be logged in to register.");
      setToastType("error");
      setToastOpen(true);
      return;
    }
    setRegisterModalOpen(true);
  };

  const handleConfirmRegistration = async () => {
    try {
      setLoadingReg(true);
      
      // Look up user's captained team
      const myTeam = await firestoreService.getTeamByCaptain(user.uid);
      if (!myTeam) {
        setToastMsg("You must create or captain a team to register.");
        setToastType("error");
        setToastOpen(true);
        setRegisterModalOpen(false);
        return;
      }

      // Check if team is already registered
      const isAlreadyReg = regs.some((r) => r.teamId === myTeam.id);
      if (isAlreadyReg) {
        setToastMsg("Your team is already registered for this tournament.");
        setToastType("warning");
        setToastOpen(true);
        setRegisterModalOpen(false);
        return;
      }

      // Add registration ticket
      await firestoreService.add("registrations", {
        registrationType: "tournament",
        userId: user.uid,
        tournamentId: id,
        teamId: myTeam.id,
        status: "pending" // Admin must approve
      });

      setToastMsg(`Registration submitted for team "${myTeam.teamName}"! Awaiting admin approval.`);
      setToastType("success");
      setToastOpen(true);
    } catch (err) {
      console.error(err);
      setToastMsg("Registration submission failed.");
      setToastType("error");
      setToastOpen(true);
    } finally {
      setLoadingReg(false);
      setRegisterModalOpen(false);
    }
  };

  if (tLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16">
        <SkeletonCard className="max-w-4xl mx-auto h-[450px]" />
      </div>
    );
  }

  if (!tournament) {
    return (
      <div className="min-h-[60vh] flex flex-col justify-center items-center text-center">
        <h2 className="font-display text-lg uppercase tracking-widest text-cyber-pink">Tournament Not Found</h2>
        <Link to="/tournaments" className="text-xs text-gray-500 hover:underline mt-4">Back to Tournaments</Link>
      </div>
    );
  }

  return (
    <PageTransition>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 text-left">
        
        {/* Tournament Hero Header Banner */}
        <div className="relative rounded-2xl overflow-hidden border border-gray-900 bg-cyber-dark/40 p-6 sm:p-8 flex flex-col md:flex-row gap-8 items-start md:items-center justify-between mb-10 shadow-lg">
          <div className="absolute inset-0 -z-10 overflow-hidden">
            <img 
              src={tournament.banner || "https://images.unsplash.com/photo-1511512578047-dfb367046420?q=80&w=1200"} 
              alt={tournament.title} 
              className="w-full h-full object-cover opacity-10 filter blur-sm scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-cyber-black to-transparent" />
          </div>

          <div className="flex-1">
            <div className="flex items-center gap-3 mb-3">
              <StatusBadge status={tournament.status} />
              <span className="font-display text-4xs uppercase tracking-widest text-cyber-cyan font-bold">
                {getFormatLabel(tournament.format)}
              </span>
            </div>
            <h1 className="font-display text-xl sm:text-2xl font-black uppercase tracking-wider text-white">
              {tournament.title}
            </h1>
            
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 text-3xs font-display uppercase tracking-wider text-gray-500">
              <div>
                <span className="block text-gray-600 text-4xs mb-0.5">Start Date</span>
                <span className="text-gray-300 font-bold">{formatDate(tournament.startDate)}</span>
              </div>
              <div>
                <span className="block text-gray-600 text-4xs mb-0.5">Prize Pool</span>
                <span className="text-cyber-cyan font-black">{tournament.prizePool || "TBD"}</span>
              </div>
              <div>
                <span className="block text-gray-600 text-4xs mb-0.5">Registered</span>
                <span className="text-gray-300 font-bold">{regs.length} / {tournament.maxTeams || 32} Teams</span>
              </div>
              <div>
                <span className="block text-gray-600 text-4xs mb-0.5">Format</span>
                <span className="text-cyber-glow font-bold">{getFormatLabel(tournament.format)}</span>
              </div>
            </div>
          </div>

          {/* Registration Trigger */}
          {tournament.status === "registration_open" && (
            <NeonButton onClick={handleRegisterClick} variant="purple" className="px-8 py-3 w-full md:w-auto text-xs font-bold shrink-0">
              Register Squad
            </NeonButton>
          )}
        </div>

        {/* Navigation Tabs */}
        <div className="flex gap-4 border-b border-gray-900 pb-3 mb-8">
          <button
            onClick={() => setActiveTab("overview")}
            className={`font-display text-xs uppercase tracking-widest px-4 py-2 border-b-2 transition-all cursor-pointer ${
              activeTab === "overview" 
                ? "border-cyber-purple text-cyber-glow font-bold" 
                : "border-transparent text-gray-500 hover:text-white"
            }`}
          >
            Overview
          </button>
          <button
            onClick={() => setActiveTab("brackets")}
            className={`font-display text-xs uppercase tracking-widest px-4 py-2 border-b-2 transition-all cursor-pointer ${
              activeTab === "brackets" 
                ? "border-cyber-purple text-cyber-glow font-bold" 
                : "border-transparent text-gray-500 hover:text-white"
            }`}
          >
            Brackets & Standings
          </button>
          <button
            onClick={() => setActiveTab("timeline")}
            className={`font-display text-xs uppercase tracking-widest px-4 py-2 border-b-2 transition-all cursor-pointer ${
              activeTab === "timeline" 
                ? "border-cyber-purple text-cyber-glow font-bold" 
                : "border-transparent text-gray-500 hover:text-white"
            }`}
          >
            Activity Timeline
          </button>
        </div>

        {/* Tab Content Panels */}
        <div className="min-h-[400px]">
          
          {/* 1. Overview */}
          {activeTab === "overview" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
              <div className="lg:col-span-2 flex flex-col gap-6">
                <GlassCard glow="none" className="p-6 border-gray-900 bg-cyber-dark/10">
                  <h3 className="font-display text-xs uppercase tracking-widest text-cyber-cyan border-b border-gray-900 pb-2 mb-4">
                    Tournament Description
                  </h3>
                  <p className="text-xs text-gray-400 font-sans leading-relaxed whitespace-pre-line">
                    {tournament.description || "No description provided."}
                  </p>
                </GlassCard>

                <GlassCard glow="none" className="p-6 border-gray-900 bg-cyber-dark/10">
                  <h3 className="font-display text-xs uppercase tracking-widest text-cyber-pink border-b border-gray-900 pb-2 mb-4">
                    Rules & Regulations
                  </h3>
                  <p className="text-xs text-gray-400 font-sans leading-relaxed whitespace-pre-line">
                    {tournament.rules || "General rules apply. Be respectful, play fair, and follow organizer guidelines."}
                  </p>
                </GlassCard>
              </div>

              {/* Sidebar */}
              <div className="lg:col-span-1 flex flex-col gap-6">
                <GlassCard glow="none" className="p-6 border-gray-900 bg-cyber-dark/10">
                  <h3 className="font-display text-xs uppercase tracking-widest text-gray-400 border-b border-gray-900 pb-2 mb-4">
                    Registered Rosters ({registeredTeams.length})
                  </h3>
                  <div className="flex flex-col gap-2 overflow-y-auto max-h-72">
                    {registeredTeams.length === 0 ? (
                      <span className="text-3xs text-gray-600 font-display uppercase tracking-widest">Awaiting approvals...</span>
                    ) : (
                      registeredTeams.map((team) => (
                        <div key={team.id} className="flex items-center gap-2 p-2 rounded border border-gray-950 bg-black/20 text-xs font-display font-bold text-gray-300">
                          <span className="h-1.5 w-1.5 rounded-full bg-cyber-purple"></span>
                          <span>{team.teamName || team.name}</span>
                        </div>
                      ))
                    )}
                  </div>
                </GlassCard>
              </div>
            </div>
          )}

          {/* 2. Brackets */}
          {activeTab === "brackets" && (
            <div>
              {tournament.format === "single_elimination" || tournament.format === "double_elimination" ? (
                <BracketView matches={matches} format={tournament.format} />
              ) : tournament.format === "round_robin" ? (
                <RoundRobinTable matches={matches} teams={registeredTeams} />
              ) : tournament.format === "swiss" ? (
                <SwissPairingTable matches={matches} teams={registeredTeams} />
              ) : (
                <div className="py-12 text-center text-gray-500 font-display uppercase tracking-widest text-xs">
                  Bracket structures for this format are currently unsupported.
                </div>
              )}
            </div>
          )}

          {/* 3. Timeline */}
          {activeTab === "timeline" && (
            <div className="max-w-xl mx-auto">
              <TournamentTimeline tournamentId={id} />
            </div>
          )}

        </div>

        {/* Register Modal */}
        {registerModalOpen && (
          <Modal isOpen={registerModalOpen} onClose={() => setRegisterModalOpen(false)} title="Submit Roster Registration">
            <div className="flex flex-col gap-5 text-center">
              <p className="text-xs text-gray-400 font-sans leading-relaxed">
                Confirming registration will query if you are a Captain of a team in the database, and submit a pending ticket to the admin desk.
              </p>
              <div className="flex gap-4 mt-2">
                <NeonButton onClick={() => setRegisterModalOpen(false)} variant="outline" className="flex-1">
                  Cancel
                </NeonButton>
                <NeonButton onClick={handleConfirmRegistration} loading={loadingReg} variant="purple" className="flex-1">
                  Confirm
                </NeonButton>
              </div>
            </div>
          </Modal>
        )}

        {/* Alerts toast */}
        <Toast isOpen={toastOpen} onClose={() => setToastOpen(false)} message={toastMsg} type={toastType} />

      </div>
    </PageTransition>
  );
}

export default TournamentDetail;
