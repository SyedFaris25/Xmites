import React from "react";
import PageTransition from "../components/layout/PageTransition.jsx";
import GlassCard from "../components/ui/GlassCard.jsx";
import { Shield, Sparkles, Target, Zap } from "lucide-react";

export function About() {
  const values = [
    { title: "Fair Play", desc: "Automated ranking updates, anti-cheat regulations, and verified match score checking.", icon: Shield },
    { title: "Scale", desc: "Built with Firebase serverless microservices and high-throughput real-time indexing.", icon: Zap },
    { title: "Aesthetics", desc: "Vibrant cyber purple animations, neon accent details, and gaming themes.", icon: Sparkles }
  ];

  return (
    <PageTransition>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 flex flex-col items-center">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="font-display text-2xl uppercase tracking-widest text-white font-black">
            The XMITES Vision
          </h1>
          <p className="text-2xs text-gray-500 font-sans mt-2">
            DESIGNED BY GAMERS, POWERED BY SERVERLESS REAL-TIME CLOUD SYSTEMS
          </p>
        </div>

        {/* Mission Card */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center w-full mb-20">
          <div className="text-left">
            <h2 className="font-display text-lg uppercase tracking-wider text-cyber-glow font-bold mb-4">
              Our Core Objective
            </h2>
            <p className="font-sans text-sm text-gray-400 leading-relaxed">
              XMITES represents a paradigm shift in competitive local and online esports hosting. By isolating community events from high-stakes bracket-driven tournaments, the platform provides clean, automated workflows for organizers and fluid, visual profiles for players.
            </p>
            <p className="font-sans text-sm text-gray-400 mt-4 leading-relaxed">
              Every detail is engineered with absolute performance in mind: from automatic leaderboard updates on match completions to client-side caching of tournament brackets. Sentry catches exceptions instantly to guarantee uninterrupted gameplay.
            </p>
          </div>

          <div className="flex justify-center">
            <div className="relative h-64 w-64 rounded-full bg-cyber-purple/5 border border-cyber-purple/20 flex items-center justify-center">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(157,78,221,0.2),transparent_60%)] animate-pulse" />
              <Target className="h-20 w-20 text-cyber-glow filter drop-shadow-[0_0_15px_rgba(157,78,221,0.5)]" />
            </div>
          </div>
        </div>

        {/* Values Section */}
        <div className="w-full flex flex-col gap-6">
          <h3 className="font-display text-xs uppercase tracking-widest text-cyber-cyan text-center mb-6">
            Our Architectural Core Values
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {values.map((v, idx) => {
              const Icon = v.icon;
              return (
                <GlassCard key={idx} glow="purple" className="flex flex-col items-center text-center p-6 border-gray-800">
                  <div className="h-10 w-10 rounded-lg bg-cyber-purple/10 border border-cyber-purple/20 flex items-center justify-center mb-4 text-cyber-glow">
                    <Icon className="h-4.5 w-4.5" />
                  </div>
                  <h4 className="font-display text-xs font-bold uppercase tracking-wider text-gray-200">
                    {v.title}
                  </h4>
                  <p className="text-2xs text-gray-400 font-sans mt-2">
                    {v.desc}
                  </p>
                </GlassCard>
              );
            })}
          </div>
        </div>
      </div>
    </PageTransition>
  );
}

export default About;
