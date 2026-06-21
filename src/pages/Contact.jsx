import React, { useState } from "react";
import PageTransition from "../components/layout/PageTransition.jsx";
import GlassCard from "../components/ui/GlassCard.jsx";
import NeonButton from "../components/ui/NeonButton.jsx";
import Toast from "../components/ui/Toast.jsx";
import { firestoreService } from "../services/firestoreService.js";
import { Mail, MessageSquare, Tag, User } from "lucide-react";

export function Contact() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [toastOpen, setToastOpen] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email || !subject || !message) return;

    try {
      setLoading(true);
      await firestoreService.add("contacts", {
        name,
        email,
        subject,
        message,
        status: "unread",
        assignedTo: null,
        resolvedAt: null
      });

      setToastOpen(true);
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
    } catch (err) {
      console.error("Support ticket write failed:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageTransition>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 flex flex-col items-center">
        <div className="text-center mb-12">
          <h1 className="font-display text-2xl uppercase tracking-widest text-white font-black">
            Support Headquarters
          </h1>
          <p className="text-2xs text-gray-500 font-sans mt-2">
            DISPATCH AN INQUIRY OR BUG REPORT TO THE ADMIN DECK
          </p>
        </div>

        <GlassCard glow="purple" className="w-full max-w-xl p-8 border-gray-800" hoverEffect={false}>
          <form onSubmit={handleSubmit} className="flex flex-col gap-5 text-left">
            
            {/* Sender Name */}
            <div className="flex flex-col gap-2">
              <label className="font-display text-4xs uppercase tracking-widest text-gray-500 font-bold">
                YOUR NAME
              </label>
              <div className="relative flex items-center">
                <User className="absolute left-4 h-4 w-4 text-gray-500" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Spartan-117"
                  className="w-full bg-black/40 border border-gray-800 focus:border-cyber-purple/50 focus:shadow-neon-purple rounded-xl py-3 pl-12 pr-4 text-sm text-gray-200 placeholder-gray-600 outline-none transition-all duration-300"
                  required
                />
              </div>
            </div>

            {/* Sender Email */}
            <div className="flex flex-col gap-2">
              <label className="font-display text-4xs uppercase tracking-widest text-gray-500 font-bold">
                EMAIL ADDRESS
              </label>
              <div className="relative flex items-center">
                <Mail className="absolute left-4 h-4 w-4 text-gray-500" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. masterchief@unsc.org"
                  className="w-full bg-black/40 border border-gray-800 focus:border-cyber-purple/50 focus:shadow-neon-purple rounded-xl py-3 pl-12 pr-4 text-sm text-gray-200 placeholder-gray-600 outline-none transition-all duration-300"
                  required
                />
              </div>
            </div>

            {/* Subject */}
            <div className="flex flex-col gap-2">
              <label className="font-display text-4xs uppercase tracking-widest text-gray-500 font-bold">
                SUBJECT
              </label>
              <div className="relative flex items-center">
                <Tag className="absolute left-4 h-4 w-4 text-gray-500" />
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g. Bracket Issue or Tournament Query"
                  className="w-full bg-black/40 border border-gray-800 focus:border-cyber-purple/50 focus:shadow-neon-purple rounded-xl py-3 pl-12 pr-4 text-sm text-gray-200 placeholder-gray-600 outline-none transition-all duration-300"
                  required
                />
              </div>
            </div>

            {/* Message Body */}
            <div className="flex flex-col gap-2">
              <label className="font-display text-4xs uppercase tracking-widest text-gray-500 font-bold">
                MESSAGE
              </label>
              <div className="relative flex">
                <MessageSquare className="absolute left-4 top-4.5 h-4 w-4 text-gray-500" />
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write details of your issue here..."
                  rows={5}
                  className="w-full bg-black/40 border border-gray-800 focus:border-cyber-purple/50 focus:shadow-neon-purple rounded-xl py-3 pl-12 pr-4 text-sm text-gray-200 placeholder-gray-600 outline-none transition-all duration-300 resize-none"
                  required
                />
              </div>
            </div>

            {/* Submit Button */}
            <NeonButton type="submit" loading={loading} variant="purple" className="w-full mt-4">
              Dispatch Ticket
            </NeonButton>
          </form>
        </GlassCard>

        {/* Success Alert toast */}
        <Toast
          isOpen={toastOpen}
          onClose={() => setToastOpen(false)}
          message="Ticket dispatched successfully! Check back for admin updates."
          type="success"
        />
      </div>
    </PageTransition>
  );
}

export default Contact;
