import React from "react";
import * as Sentry from "@sentry/react";
import GlassCard from "./GlassCard.jsx";
import NeonButton from "./NeonButton.jsx";

function FallbackComponent({ error, resetErrorBoundary }) {
  return (
    <div className="min-h-screen bg-cyber-black text-white flex flex-col justify-center items-center p-4">
      <GlassCard className="max-w-md text-center border-cyber-pink/40 shadow-neon-pink" hoverEffect={false}>
        <h1 className="font-display text-xl text-cyber-pink uppercase mb-4 tracking-widest">SYSTEM MALFUNCTION</h1>
        <p className="text-gray-400 text-sm mb-6">
          An exception occurred in the gaming interface. The incident logs have been pushed to Sentry.
        </p>
        <div className="bg-black/80 rounded-md p-3 mb-6 text-left overflow-x-auto border border-gray-900 text-xs font-mono text-cyber-pink/80 select-all">
          {error?.toString() || "Unknown Arena Error"}
        </div>
        <NeonButton onClick={resetErrorBoundary} variant="pink" className="w-full">
          Reboot Interface
        </NeonButton>
      </GlassCard>
    </div>
  );
}

export function ErrorBoundary({ children }) {
  return (
    <Sentry.ErrorBoundary
      fallback={({ error, resetError }) => (
        <FallbackComponent error={error} resetErrorBoundary={resetError} />
      )}
      onReset={() => {
        window.location.reload();
      }}
    >
      {children}
    </Sentry.ErrorBoundary>
  );
}

export default ErrorBoundary;
