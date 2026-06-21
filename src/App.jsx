import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext.jsx";
import ErrorBoundary from "./components/ui/ErrorBoundary.jsx";
import ParticleBackground from "./components/ui/ParticleBackground.jsx";
import Navbar from "./components/layout/Navbar.jsx";
import Footer from "./components/layout/Footer.jsx";

// Route guards
import ProtectedRoute from "./utils/ProtectedRoute.jsx";
import AdminRoute from "./utils/AdminRoute.jsx";

// Public Pages
import Home from "./pages/Home.jsx";
import About from "./pages/About.jsx";
import Contact from "./pages/Contact.jsx";
import Announcements from "./pages/Announcements.jsx";
import Events from "./pages/Events.jsx";
import Schedule from "./pages/Schedule.jsx";
import Shuffle from "./pages/Shuffle.jsx";
import Leaderboard from "./pages/Leaderboard.jsx";
import TournamentList from "./pages/TournamentList.jsx";
import TournamentDetail from "./pages/TournamentDetail.jsx";
import TeamDetail from "./pages/TeamDetail.jsx";
import PlayerProfile from "./pages/PlayerProfile.jsx";
import NotFound from "./pages/NotFound.jsx";

// Auth Pages
import Login from "./pages/auth/Login.jsx";
import Register from "./pages/auth/Register.jsx";
import ForgotPassword from "./pages/auth/ForgotPassword.jsx";

// User Protected Page
import Dashboard from "./pages/Dashboard.jsx";

// Admin Portal Pages
import AdminDashboard from "./pages/AdminDashboard.jsx";
import AdminOverview from "./pages/AdminOverview.jsx";
import UserManagement from "./components/admin/UserManagement.jsx";
import GameManagement from "./components/admin/GameManagement.jsx";
import EventManagement from "./components/admin/EventManagement.jsx";
import TournamentManagement from "./components/admin/TournamentManagement.jsx";
import MatchManagement from "./components/admin/MatchManagement.jsx";
import AnnouncementManagement from "./components/admin/AnnouncementManagement.jsx";
import ScheduleManagement from "./components/admin/ScheduleManagement.jsx";
import TeamManagement from "./components/admin/TeamManagement.jsx";
import RegistrationManagement from "./components/admin/RegistrationManagement.jsx";
import ContactManagement from "./components/admin/ContactManagement.jsx";
import AuditLogViewer from "./components/admin/AuditLogViewer.jsx";
import AdminSettings from "./components/admin/AdminSettings.jsx";

export function App() {
  return (
    <Router>
      <AuthProvider>
        <ErrorBoundary>
          {/* Animated Background */}
          <ParticleBackground />

          <div className="flex flex-col min-h-screen">
            {/* Top Navigation */}
            <Navbar />

            {/* Main Application Container */}
            <main className="flex-1 w-full flex flex-col">
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<Home />} />
                <Route path="/about" element={<About />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/events" element={<Events />} />
                <Route path="/announcements" element={<Announcements />} />
                <Route path="/schedule" element={<Schedule />} />
                <Route path="/shuffle" element={<Shuffle />} />
                <Route path="/leaderboard" element={<Leaderboard />} />
                <Route path="/tournaments" element={<TournamentList />} />
                <Route path="/tournaments/:id" element={<TournamentDetail />} />
                <Route path="/teams/:id" element={<TeamDetail />} />
                <Route path="/profile/:uid" element={<PlayerProfile />} />

                {/* Auth Routes */}
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />

                {/* Protected User Dashboard */}
                <Route 
                  path="/dashboard" 
                  element={
                    <ProtectedRoute>
                      <Dashboard />
                    </ProtectedRoute>
                  } 
                />

                {/* Protected Admin Portal */}
                <Route 
                  path="/admin" 
                  element={
                    <AdminRoute>
                      <AdminDashboard />
                    </AdminRoute>
                  }
                >
                  <Route index element={<AdminOverview />} />
                  <Route path="users" element={<UserManagement />} />
                  <Route path="games" element={<GameManagement />} />
                  <Route path="events" element={<EventManagement />} />
                  <Route path="tournaments" element={<TournamentManagement />} />
                  <Route path="matches" element={<MatchManagement />} />
                  <Route path="announcements" element={<AnnouncementManagement />} />
                  <Route path="schedules" element={<ScheduleManagement />} />
                  <Route path="teams" element={<TeamManagement />} />
                  <Route path="registrations" element={<RegistrationManagement />} />
                  <Route path="contacts" element={<ContactManagement />} />
                  <Route path="audit-logs" element={<AuditLogViewer />} />
                  <Route path="settings" element={<AdminSettings />} />
                </Route>

                {/* Wildcard 404 Route */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </main>

            {/* Footer */}
            <Footer />
          </div>
        </ErrorBoundary>
      </AuthProvider>
    </Router>
  );
}

export default App;
