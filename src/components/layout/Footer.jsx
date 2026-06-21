import React from "react";
import { Link } from "react-router-dom";

export function Footer() {
  return (
    <footer className="w-full border-t border-gray-900 bg-cyber-black py-8 mt-auto">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center sm:text-left flex flex-col sm:flex-row justify-between items-center gap-4">
        {/* Branding */}
        <div className="flex items-center gap-3">
          <img
            src="/logo.jpg"
            alt="XMITES Logo"
            className="h-10 w-10 rounded-lg object-cover border border-cyber-purple/50 shadow-[0_0_10px_rgba(157,78,221,0.3)]"
          />
          <div>
            <span className="font-display text-base font-black uppercase tracking-widest text-cyber-glow">
              XM<span className="text-cyber-cyan">ITES</span>
            </span>
            <p className="text-3xs font-display text-gray-600 mt-1 uppercase tracking-widest">
              The Cyber Arena. © {new Date().getFullYear()} All Rights Reserved.
            </p>
          </div>
        </div>

        {/* Links */}
        <div className="flex items-center gap-6">
          <Link to="/about" className="text-3xs font-display uppercase tracking-widest text-gray-500 hover:text-cyber-cyan transition-colors">
            About
          </Link>
          <Link to="/contact" className="text-3xs font-display uppercase tracking-widest text-gray-500 hover:text-cyber-cyan transition-colors">
            Support
          </Link>
          <a href="https://discord.gg/Jjhf96ks" target="_blank" rel="noreferrer" className="text-3xs font-display uppercase tracking-widest text-gray-500 hover:text-cyber-cyan transition-colors">
            Discord
          </a>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
