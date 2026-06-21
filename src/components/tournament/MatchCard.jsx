import React, { useState } from "react";
import { Tv, ExternalLink } from "lucide-react";
import GlassCard from "../ui/GlassCard.jsx";
import NeonButton from "../ui/NeonButton.jsx";
import StatusBadge from "../ui/StatusBadge.jsx";
import Modal from "../ui/Modal.jsx";

export function MatchCard({ match }) {
  const [showStream, setShowStream] = useState(false);

  const teamAName = match.teamA?.name || "TBD";
  const teamBName = match.teamB?.name || "TBD";
  const scoreA = match.scoreA ?? 0;
  const scoreB = match.scoreB ?? 0;
  const isCompleted = match.status === "completed";

  // Identify stream provider and create embed link
  const getEmbedUrl = (url) => {
    if (!url) return null;
    try {
      if (url.includes("youtube.com") || url.includes("youtu.be")) {
        const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
        const match = url.match(regExp);
        if (match && match[2].length === 11) {
          return `https://www.youtube.com/embed/${match[2]}`;
        }
      }
      if (url.includes("twitch.tv")) {
        const channel = url.split("twitch.tv/").pop().split("/")[0].split("?")[0];
        return `https://player.twitch.tv/?channel=${channel}&parent=${window.location.hostname}`;
      }
    } catch (e) {
      console.error("Failed to parse stream URL:", e);
    }
    return null;
  };

  const embedUrl = getEmbedUrl(match.streamUrl);

  return (
    <GlassCard glow={match.status === "live" ? "cyan" : "purple"} className="relative">
      <div className="flex flex-col gap-4">
        {/* Match Header */}
        <div className="flex items-center justify-between">
          <span className="font-display text-3xs tracking-widest text-gray-500 uppercase">
            ROUND {match.round} • POSITION {match.bracketPosition + 1}
          </span>
          <StatusBadge status={match.status} />
        </div>

        {/* Competitors & Scores */}
        <div className="flex flex-col gap-3 my-2">
          {/* Team A */}
          <div className="flex items-center justify-between">
            <span className={`font-display text-xs ${isCompleted && match.winner === match.teamA?.teamId ? "text-cyber-cyan font-bold" : "text-gray-300"}`}>
              {teamAName}
            </span>
            <span className="font-display text-sm font-black bg-black/40 px-2.5 py-0.5 rounded border border-gray-900">
              {scoreA}
            </span>
          </div>

          {/* VS Divider */}
          <div className="relative flex items-center justify-center">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-900/60" />
            </div>
            <span className="relative font-display text-[9px] font-bold text-gray-600 bg-cyber-dark px-2 uppercase tracking-widest">
              VS
            </span>
          </div>

          {/* Team B */}
          <div className="flex items-center justify-between">
            <span className={`font-display text-xs ${isCompleted && match.winner === match.teamB?.teamId ? "text-cyber-cyan font-bold" : "text-gray-300"}`}>
              {teamBName}
            </span>
            <span className="font-display text-sm font-black bg-black/40 px-2.5 py-0.5 rounded border border-gray-900">
              {scoreB}
            </span>
          </div>
        </div>

        {/* Live Stream actions */}
        {match.streamUrl && (
          <div className="flex items-center justify-between pt-2 border-t border-gray-900">
            <div className="flex items-center gap-1.5 text-cyber-cyan">
              <Tv className="h-4 w-4 animate-pulse" />
              <span className="font-display text-3xs uppercase tracking-widest font-bold">Broadcast Ready</span>
            </div>
            <div className="flex gap-2">
              {embedUrl ? (
                <NeonButton variant="cyan" onClick={() => setShowStream(true)} className="px-3 py-1.5 text-4xs">
                  Watch Live
                </NeonButton>
              ) : (
                <a href={match.streamUrl} target="_blank" rel="noreferrer">
                  <NeonButton variant="outline" className="px-3 py-1.5 text-4xs gap-1">
                    Stream <ExternalLink className="h-3 w-3" />
                  </NeonButton>
                </a>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Stream Modal embed */}
      {showStream && embedUrl && (
        <Modal isOpen={showStream} onClose={() => setShowStream(false)} title={`Broadcast: ${teamAName} vs ${teamBName}`} glow="cyan" className="max-w-2xl">
          <div className="aspect-video w-full rounded-xl overflow-hidden border border-cyber-cyan/30 shadow-neon-cyan">
            <iframe
              src={embedUrl}
              allowFullScreen
              title="Match Stream"
              className="w-full h-full border-none"
            />
          </div>
        </Modal>
      )}
    </GlassCard>
  );
}

export default MatchCard;
