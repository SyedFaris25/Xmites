import React from "react";
import { Link, useLocation } from "react-router-dom";
import { 
  Users, Gamepad, Calendar, Trophy, Sword, Megaphone, 
  Clock, ShieldAlert, FileText, ClipboardList, HelpCircle, Settings, LayoutDashboard 
} from "lucide-react";

export function Sidebar() {
  const location = useLocation();

  const menuItems = [
    { label: "Overview", path: "/admin", icon: LayoutDashboard },
    { label: "Users", path: "/admin/users", icon: Users },
    { label: "Games", path: "/admin/games", icon: Gamepad },
    { label: "Events", path: "/admin/events", icon: Calendar },
    { label: "Tournaments", path: "/admin/tournaments", icon: Trophy },
    { label: "Matches", path: "/admin/matches", icon: Sword },
    { label: "Announcements", path: "/admin/announcements", icon: Megaphone },
    { label: "Schedules", path: "/admin/schedules", icon: Clock },
    { label: "Teams", path: "/admin/teams", icon: ShieldAlert },
    { label: "Registrations", path: "/admin/registrations", icon: ClipboardList },
    { label: "Support", path: "/admin/contacts", icon: HelpCircle },
    { label: "Audit Logs", path: "/admin/audit-logs", icon: FileText },
    { label: "Settings", path: "/admin/settings", icon: Settings }
  ];

  return (
    <aside className="w-64 bg-cyber-dark/80 border-r border-gray-900 min-h-[calc(100vh-64px)] hidden md:block py-6 px-4">
      <div className="flex flex-col gap-1.5">
        <span className="px-3 text-3xs font-display font-bold uppercase tracking-widest text-gray-600 mb-4 block">
          Admin Portal
        </span>
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg font-display text-xs uppercase tracking-wider transition-all ${
                isActive 
                  ? "bg-cyber-purple/10 text-cyber-glow border-l-2 border-cyber-purple" 
                  : "text-gray-400 hover:bg-white/[0.02] hover:text-white"
              }`}
            >
              <Icon className="h-4.5 w-4.5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </aside>
  );
}

export default Sidebar;
