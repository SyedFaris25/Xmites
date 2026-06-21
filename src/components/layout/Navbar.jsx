import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Bell, LogOut, Shield, User, Menu, X } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext.jsx";
import { useCollection } from "../../hooks/useFirestore.js";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "../../config/firebase.js";
import { where, orderBy, limit } from "firebase/firestore";
import NeonButton from "../ui/NeonButton.jsx";

export function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showBell, setShowBell] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Subscribe to unread notifications for logged-in user
  const notifyConstraints = user 
    ? [where("userId", "==", user.uid), orderBy("createdAt", "desc"), limit(5)]
    : [];
  const { data: notifications = [] } = useCollection("notifications", notifyConstraints);

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const markAllRead = async () => {
    try {
      const promises = notifications
        .filter((n) => !n.read)
        .map((n) => updateDoc(doc(db, "notifications", n.id), { read: true }));
      await Promise.all(promises);
    } catch (err) {
      console.error("Error marking read:", err);
    }
  };

  const navLinks = [
    { label: "Tournaments", path: "/tournaments" },
    { label: "Events", path: "/events" },
    { label: "Schedule", path: "/schedule" },
    { label: "Rankings", path: "/leaderboard" },
    { label: "Announcements", path: "/announcements" },
    { label: "Shuffle", path: "/shuffle" }
  ];

  return (
    <nav className="sticky top-0 z-40 w-full border-b border-gray-900 bg-cyber-black/80 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center gap-3 group">
              <img
                src="/logo.jpg"
                alt="XMITES Logo"
                className="h-8 w-8 rounded-lg object-cover border border-cyber-purple/50 shadow-[0_0_10px_rgba(157,78,221,0.5)] group-hover:scale-110 group-hover:border-cyber-cyan transition-all duration-300"
              />
              <span className="font-display text-xl font-black uppercase tracking-widest text-cyber-glow group-hover:text-white transition-colors px-1">
                XM<span className="text-cyber-cyan">ITES</span>
              </span>
            </Link>
          </div>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`font-display text-xs uppercase tracking-wider transition-colors hover:text-cyber-cyan ${
                  location.pathname === link.path ? "text-cyber-cyan" : "text-gray-400"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* User Controls */}
          <div className="hidden md:flex items-center gap-4">
            {user ? (
              <>
                {/* Notifications Bell */}
                <div className="relative">
                  <button
                    onClick={() => {
                      setShowBell(!showBell);
                      if (!showBell && unreadCount > 0) markAllRead();
                    }}
                    className="relative p-2 text-gray-400 hover:text-white rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
                  >
                    <Bell className="h-4.5 w-4.5" />
                    {unreadCount > 0 && (
                      <span className="absolute top-1.5 right-1.5 flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyber-cyan opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-cyber-cyan"></span>
                      </span>
                    )}
                  </button>

                  {/* Notifications Dropdown */}
                  {showBell && (
                    <div className="absolute right-0 mt-2 w-80 rounded-xl border border-gray-900 bg-cyber-dark/95 backdrop-blur-lg p-2 shadow-2xl z-50">
                      <div className="px-3 py-2 border-b border-gray-900 flex justify-between items-center mb-2">
                        <span className="font-display text-2xs uppercase tracking-wider text-gray-400 font-bold">Latest Notifications</span>
                        {unreadCount > 0 && (
                          <button onClick={markAllRead} className="text-3xs uppercase tracking-wider text-cyber-cyan hover:underline cursor-pointer">
                            Mark all read
                          </button>
                        )}
                      </div>
                      <div className="max-h-60 overflow-y-auto flex flex-col gap-1">
                        {notifications.length === 0 ? (
                          <div className="py-6 text-center text-3xs font-display uppercase tracking-widest text-gray-600">
                            Clear skies. No alerts.
                          </div>
                        ) : (
                          notifications.map((n) => (
                            <div key={n.id} className={`p-2.5 rounded-lg border border-transparent text-left transition-colors ${n.read ? "bg-transparent" : "bg-white/[0.02] border-cyber-purple/10"}`}>
                              <p className="text-xs font-bold text-gray-200">{n.title}</p>
                              <p className="text-2xs text-gray-500 mt-0.5">{n.message}</p>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Dashboard / Profile */}
                <Link
                  to="/dashboard"
                  className="flex items-center gap-1.5 p-2 text-gray-400 hover:text-white rounded-lg hover:bg-white/5 transition-colors"
                >
                  <User className="h-4 w-4" />
                  <span className="text-xs font-medium max-w-[100px] truncate">{user.displayName || "Player"}</span>
                </Link>

                {/* Admin panel shortcut */}
                {isAdmin && (
                  <Link
                    to="/admin"
                    className="p-2 text-cyber-cyan hover:text-white rounded-lg hover:bg-cyber-cyan/10 border border-cyber-cyan/20 transition-colors"
                  >
                    <Shield className="h-4.5 w-4.5" />
                  </Link>
                )}

                {/* Logout */}
                <button
                  onClick={handleLogout}
                  className="p-2 text-gray-500 hover:text-cyber-pink rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
                >
                  <LogOut className="h-4.5 w-4.5" />
                </button>
              </>
            ) : (
              <div className="flex items-center gap-3">
                <Link to="/login" className="font-display text-2xs uppercase tracking-wider text-gray-400 hover:text-white transition-colors">
                  Login
                </Link>
                <Link to="/register">
                  <NeonButton variant="purple" className="px-4 py-2 text-2xs">
                    Join Platform
                  </NeonButton>
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center gap-3">
            {user && unreadCount > 0 && (
              <span className="h-2 w-2 rounded-full bg-cyber-cyan"></span>
            )}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-gray-400 hover:text-white p-2 rounded-lg cursor-pointer"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-gray-900 bg-cyber-dark/95 backdrop-blur-lg px-4 py-4 flex flex-col gap-3">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              onClick={() => setMobileMenuOpen(false)}
              className={`font-display text-xs uppercase tracking-wider py-2 border-b border-gray-900/50 ${
                location.pathname === link.path ? "text-cyber-cyan" : "text-gray-400"
              }`}
            >
              {link.label}
            </Link>
          ))}

          {user ? (
            <div className="flex flex-col gap-3 mt-2 pt-2 border-t border-gray-900">
              <Link
                to="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 text-sm text-gray-300 py-2"
              >
                <User className="h-4 w-4" />
                {user.displayName || "My Profile"}
              </Link>
              {isAdmin && (
                <Link
                  to="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 text-sm text-cyber-cyan py-2"
                >
                  <Shield className="h-4 w-4" />
                  Admin Dashboard
                </Link>
              )}
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleLogout();
                }}
                className="flex items-center gap-2 text-sm text-cyber-pink py-2 text-left cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-3 mt-4 pt-4 border-t border-gray-900">
              <Link to="/login" onClick={() => setMobileMenuOpen(false)}>
                <NeonButton variant="outline" className="w-full text-xs">
                  Login
                </NeonButton>
              </Link>
              <Link to="/register" onClick={() => setMobileMenuOpen(false)}>
                <NeonButton variant="purple" className="w-full text-xs">
                  Register
                </NeonButton>
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}

export default Navbar;
