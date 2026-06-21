import React from "react";
import PageTransition from "../../components/layout/PageTransition.jsx";
import GlassCard from "../../components/ui/GlassCard.jsx";
import ForgotPasswordForm from "../../components/auth/ForgotPasswordForm.jsx";

export function ForgotPassword() {
  return (
    <PageTransition>
      <div className="min-h-[80vh] flex flex-col justify-center items-center py-12 px-4">
        <div className="text-center mb-8 select-none">
          <h2 className="font-display text-xl uppercase tracking-widest text-white font-black">
            RECOVER ACCESS
          </h2>
          <p className="text-4xs text-gray-500 font-sans tracking-widest uppercase mt-1">
            DISPATCH NEW SECURITY CREDENTIALS
          </p>
        </div>

        <GlassCard glow="purple" className="w-full max-w-md p-8 border-gray-800" hoverEffect={false}>
          <ForgotPasswordForm />
        </GlassCard>
      </div>
    </PageTransition>
  );
}

export default ForgotPassword;
