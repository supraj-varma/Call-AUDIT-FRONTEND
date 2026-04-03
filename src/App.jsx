import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider } from "./context/ThemeContext";
import { AuthProvider } from "./context/AuthContext";
import { TranscribeProvider } from "./context/TranscribeContext";
import ProtectedRoute from "./components/ProtectedRoute";

import LoginPage from "./pages/Login";
import DashboardPage from "./pages/Dashboard";
import MemberDashboardPage from "./pages/MemberDashboard";
import AuditDashboardPage from "./pages/AuditDashboard";
import CallRecordsPage from "./pages/CallRecords";
import TranscribePage from "./pages/Transcribe";
import CounselorsPage from "./pages/Counselors";
import UserManagementPage from "./pages/UserManagement";
import LeaderboardPage from "./pages/Leaderboard";
import NotFoundPage from "./pages/NotFound";
import { useAuth } from "./context/AuthContext";

const RootDashboard = () => {
  const { user, isAdmin, isAuditor, isLoading } = useAuth();
  if (isLoading)
    return (
      <div className="min-h-screen bg-background-base flex items-center justify-center font-black text-text-dim/20 animate-pulse uppercase tracking-[1rem]">
        Initializing Logic...
      </div>
    );
  if (!user) return <Navigate to="/login" replace />;
  if (isAdmin) return <DashboardPage />;
  if (isAuditor) return <AuditDashboardPage />;
  return <MemberDashboardPage />;
};

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <TranscribeProvider>
          <BrowserRouter>
            <main className="min-h-screen flex flex-col antialiased bg-background-base text-text-main selection:bg-primary/20">
              <Routes>
                {/* Public Access */}
                <Route path="/login" element={<LoginPage />} />

                {/* Protected Access with Intelligent Redirection */}
                <Route
                  path="/dashboard"
                  element={
                    <ProtectedRoute>
                      <RootDashboard />
                    </ProtectedRoute>
                  }
                />

                {/* Unified Tooling */}
                <Route
                  path="/"
                  element={
                    <ProtectedRoute>
                      <TranscribePage />
                    </ProtectedRoute>
                  }
                />
                <Route path="/transcribe" element={<Navigate to="/" replace />} />

                {/* Data & Personnel Management */}
                <Route
                  path="/records"
                  element={
                    <ProtectedRoute>
                      <CallRecordsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/counselors"
                  element={
                    <ProtectedRoute>
                      <CounselorsPage />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/users"
                  element={
                    <ProtectedRoute adminOnly>
                      <UserManagementPage />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/leaderboard"
                  element={
                    <ProtectedRoute adminOnly>
                      <LeaderboardPage />
                    </ProtectedRoute>
                  }
                />

                {/* Navigation Utility Linkages */}
                <Route
                  path="/settings"
                  element={<Navigate to="/users" replace />}
                />

                {/* Neural Catch-all Protocol */}
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </main>
          </BrowserRouter>
        </TranscribeProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
