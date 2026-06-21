import React from "react";
import { Link } from "react-router-dom";
import PageTransition from "../components/layout/PageTransition.jsx";
import GlassCard from "../components/ui/GlassCard.jsx";
import NeonButton from "../components/ui/NeonButton.jsx";

export function NotFound() {
  return (
    <PageTransition>
      <div className="min-h-[70vh] flex flex-col justify-center items-center p-4">
        <GlassCard glow="pink" className="max-w-md text-center border-cyber-pink/40 shadow-neon-pink" hoverEffect={false}>
          <h1 className="font-display text-4xl font-black text-cyber-pink tracking-widest uppercase mb-4 animate-pulse">
            404
          </h1>
          <h3 className="font-display text-xs font-bold text-gray-200 uppercase tracking-widest mb-2">
            OUT OF BOUNDS ARENA
          </h3>
          <p className="text-2xs text-gray-400 font-sans leading-relaxed mb-6">
            The simulation coordinates you requested do not exist in the XMITES registry. Return to base immediately.
          </p>
          <Link to="/">
            <NeonButton variant="pink" className="w-full text-xs">
              Return to Base
            </NeonButton>
          </Link>
        </GlassCard>
      </div>
    </PageTransition>
  );
}

export default NotFound;
