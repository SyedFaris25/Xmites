import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import PageTransition from "../../components/layout/PageTransition.jsx";
import GlassCard from "../../components/ui/GlassCard.jsx";
import NeonButton from "../../components/ui/NeonButton.jsx";
import RegisterForm from "../../components/auth/RegisterForm.jsx";

// Custom SVG WhatsApp icon
const WhatsAppIcon = (props) => (
  <svg 
    viewBox="0 0 24 24" 
    fill="currentColor" 
    {...props}
  >
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.746.953 3.71 1.458 5.704 1.46h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
);

export function Register() {
  const [isRegistered, setIsRegistered] = useState(false);
  const [registeredName, setRegisteredName] = useState("");
  const navigate = useNavigate();

  const handleSuccess = (name) => {
    setRegisteredName(name);
    setIsRegistered(true);
  };

  return (
    <PageTransition>
      <div className="min-h-[80vh] flex flex-col justify-center items-center py-12 px-4">
        <div className="text-center mb-8 select-none">
          <h2 className="font-display text-xl uppercase tracking-widest text-white font-black">
            {isRegistered ? "WELCOME TO THE GRID" : "CREATE ARENA ID"}
          </h2>
          <p className="text-4xs text-gray-500 font-sans tracking-widest uppercase mt-1">
            {isRegistered ? "CONNECTION ESTABLISHED" : "ESTABLISH INDIVIDUAL SIMULATOR PROTOCOLS"}
          </p>
        </div>

        <GlassCard glow={isRegistered ? "cyan" : "purple"} className="w-full max-w-md p-8 border-gray-800" hoverEffect={false}>
          {isRegistered ? (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4 }}
              className="flex flex-col items-center text-center gap-6"
            >
              <div className="h-16 w-16 bg-cyber-cyan/10 border border-cyber-cyan/30 rounded-full flex items-center justify-center text-cyber-cyan shadow-neon-cyan animate-pulse-slow">
                <Check className="h-8 w-8" />
              </div>

              <div>
                <h3 className="font-display text-xs font-black text-white uppercase tracking-wider">
                  COMMUNITY GRID ACTIVATED
                </h3>
                <p className="text-[11px] text-gray-400 font-sans tracking-wide mt-3 leading-relaxed">
                  Welcome to Xmites, <span className="text-cyber-cyan font-bold">{registeredName}</span>! Your profile has been successfully created. Join the official WhatsApp community to coordinate with organizers, find teammates, and stay updated on matches.
                </p>
              </div>

              <div className="flex flex-col gap-3.5 w-full mt-2">
                <a
                  href="https://chat.whatsapp.com/CMFYN0P06kiBTj9H0QEgTN?mode=gi_t"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="relative font-sans text-[11px] px-6 py-3 rounded-lg border font-bold transition-all duration-300 flex items-center justify-center gap-2 overflow-hidden select-none cursor-pointer bg-green-500/10 text-green-400 border-green-500/50 hover:bg-green-500 hover:text-white hover:shadow-[0_0_15px_rgba(37,211,102,0.6)] hover:border-green-500"
                >
                  <WhatsAppIcon className="h-4 w-4 shrink-0" />
                  <span className="truncate">https://chat.whatsapp.com/CMFYN0P06kiBTj9H0QEgTN?mode=gi_t</span>
                </a>

                <NeonButton
                  onClick={() => navigate("/dashboard")}
                  variant="purple"
                  className="w-full text-xs"
                >
                  Continue to Dashboard
                </NeonButton>
              </div>
            </motion.div>
          ) : (
            <RegisterForm onSuccess={handleSuccess} />
          )}
        </GlassCard>
      </div>
    </PageTransition>
  );
}

export default Register;
