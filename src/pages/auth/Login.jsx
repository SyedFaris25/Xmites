import React from "react";
import PageTransition from "../../components/layout/PageTransition.jsx";
import GlassCard from "../../components/ui/GlassCard.jsx";
import LoginForm from "../../components/auth/LoginForm.jsx";

export function Login() {
  return (
    <PageTransition>
      <div className="min-h-[80vh] flex flex-col justify-center items-center py-12 px-4">
        <div className="text-center mb-8 select-none">
          <h2 className="font-display text-xl uppercase tracking-widest text-white font-black">
            SYSTEM IDENTIFICATION
          </h2>
          <p className="text-4xs text-gray-500 font-sans tracking-widest uppercase mt-1">
            AUTHORIZED PERSONNEL PROTOCOLS
          </p>
        </div>

        <GlassCard glow="purple" className="w-full max-w-md p-8 border-gray-800" hoverEffect={false}>
          <LoginForm />
        </GlassCard>
      </div>
    </PageTransition>
  );
}

export default Login;
