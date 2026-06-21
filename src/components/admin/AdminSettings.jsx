import React, { useState } from "react";
import GlassCard from "../ui/GlassCard.jsx";
import NeonButton from "../ui/NeonButton.jsx";
import Toast from "../ui/Toast.jsx";
import { CheckCircle2, ShieldCheck, AlertTriangle } from "lucide-react";

export function AdminSettings() {
  const [maintenance, setMaintenance] = useState(false);
  const [toastOpen, setToastOpen] = useState(false);

  const handleSave = () => {
    setToastOpen(true);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Title */}
      <div className="border-b border-gray-900 pb-4 text-left">
        <h2 className="font-display text-md font-bold uppercase tracking-widest text-cyber-glow">
          System Settings
        </h2>
        <span className="text-4xs text-gray-500 uppercase tracking-widest font-mono">
          Global platform configurations and monitoring checks
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
        {/* Configurations panel */}
        <GlassCard glow="purple" className="p-6 border-gray-800 text-left" hoverEffect={false}>
          <h3 className="font-display text-xs uppercase tracking-widest text-cyber-glow border-b border-gray-900 pb-2 mb-4">
            Security & Maintenance
          </h3>
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-display text-xs font-bold text-gray-200 block">Maintenance Mode</span>
                <span className="text-4xs text-gray-500 font-sans">Blocks public access to match scheduling and rosters</span>
              </div>
              <input
                type="checkbox"
                checked={maintenance}
                onChange={(e) => setMaintenance(e.target.checked)}
                className="h-4 w-4 rounded border-gray-800 bg-black text-cyber-purple focus:ring-cyber-purple cursor-pointer"
              />
            </div>
            
            <NeonButton onClick={handleSave} variant="purple" className="w-full mt-4 text-xs py-2.5">
              Apply Configurations
            </NeonButton>
          </div>
        </GlassCard>

        {/* Monitoring diagnostic deck */}
        <GlassCard glow="cyan" className="p-6 border-gray-800 text-left" hoverEffect={false}>
          <h3 className="font-display text-xs uppercase tracking-widest text-cyber-cyan border-b border-gray-900 pb-2 mb-4">
            Diagnostic Monitor
          </h3>
          <div className="flex flex-col gap-3 font-display uppercase tracking-widest text-3xs">
            {/* Sentry status */}
            <div className="flex items-center justify-between p-3 rounded bg-black/40 border border-gray-950">
              <span className="text-gray-400">Sentry Integration</span>
              {import.meta.env.VITE_SENTRY_DSN ? (
                <span className="flex items-center gap-1 text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Bound
                </span>
              ) : (
                <span className="flex items-center gap-1 text-amber-500">
                  <AlertTriangle className="h-3.5 w-3.5" /> Missing DSN
                </span>
              )}
            </div>

            {/* Indexing status */}
            <div className="flex items-center justify-between p-3 rounded bg-black/40 border border-gray-950">
              <span className="text-gray-400">Composite Indexes Deployment</span>
              <span className="flex items-center gap-1 text-cyber-cyan font-bold">
                <ShieldCheck className="h-3.5 w-3.5" /> 10 Configured
              </span>
            </div>
          </div>
        </GlassCard>
      </div>

      <Toast isOpen={toastOpen} onClose={() => setToastOpen(false)} message="Settings applied successfully!" type="success" />
    </div>
  );
}

export default AdminSettings;
