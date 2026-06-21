import React from "react";
import NeonButton from "../ui/NeonButton.jsx";
import GlassCard from "../ui/GlassCard.jsx";
import { MessageSquare, Heart } from "lucide-react";

export function CommunitySection() {
  return (
    <div className="max-w-4xl mx-auto px-4 text-center">
      <GlassCard glow="purple" className="relative p-10 overflow-hidden border-gray-800">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_right,rgba(157,78,221,0.1),transparent_50%)]" />

        <div className="relative z-10 flex flex-col items-center">
          <div className="h-12 w-12 rounded-full bg-cyber-purple/10 border border-cyber-purple/20 flex items-center justify-center mb-6">
            <MessageSquare className="h-5 w-5 text-cyber-glow" />
          </div>

          <h2 className="font-display text-lg sm:text-2xl uppercase tracking-widest text-white font-black">
            Join the Vanguard Community
          </h2>
          
          <p className="font-sans text-xs sm:text-sm text-gray-400 max-w-xl mt-4 leading-relaxed">
            Connect with other gamers, coordinate scrims, share tournament highlights, and get direct assistance from XMITES administrators. Engage in the ultimate community deck.
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-4 mt-8">
            <a href="https://discord.gg/Jjhf96ks" target="_blank" rel="noreferrer" className="w-full sm:w-auto">
              <NeonButton variant="purple" className="w-full px-8 py-3 text-xs font-bold gap-2">
                Join Discord Server
              </NeonButton>
            </a>
            <a href="https://chat.whatsapp.com/CMFYN0P06kiBTj9H0QEgTN?mode=gi_t" target="_blank" rel="noreferrer" className="w-full sm:w-auto">
              <NeonButton variant="outline" className="w-full px-8 py-3 text-xs font-bold gap-2">
                Follow Updates
              </NeonButton>
            </a>
          </div>

          <div className="flex items-center gap-1 text-3xs font-display uppercase tracking-widest text-gray-600 mt-8">
            <span>Built for gamers with</span>
            <Heart className="h-3 w-3 text-cyber-pink animate-pulse fill-current" />
            <span>by XMITES Deck</span>
          </div>
        </div>
      </GlassCard>
    </div>
  );
}

export default CommunitySection;
