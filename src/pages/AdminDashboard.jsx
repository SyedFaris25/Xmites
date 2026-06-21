import React from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../components/layout/Sidebar.jsx";
import PageTransition from "../components/layout/PageTransition.jsx";

export function AdminDashboard() {
  return (
    <PageTransition>
      <div className="flex w-full min-h-[calc(100vh-64px)]">
        {/* Sidebar */}
        <Sidebar />
        
        {/* Admin Content Area */}
        <main className="flex-1 p-6 md:p-8 overflow-y-auto bg-cyber-black text-left">
          <Outlet />
        </main>
      </div>
    </PageTransition>
  );
}

export default AdminDashboard;
