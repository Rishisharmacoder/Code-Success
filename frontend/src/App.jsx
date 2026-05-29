import { Routes, Route, Navigate } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { useEffect } from "react";
import { checkAuth } from "./authSlice";
import { setTheme } from "./themeSlice";
import Loading from "./components/ui/Loading";
import ProtectedRoute from "./components/ProtectedRoute";

import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Problems from "./pages/Problems";
import ProblemPage from "./pages/ProblemPage";
import LearningDashboard from "./pages/LearningDashboard";
import Contests from "./pages/Contests";
import GameMode from "./pages/GameMode";
import InterviewPrep from "./pages/InterviewPrep";
import InterviewSession from "./pages/InterviewSession";
import Discuss from "./pages/Discuss";
import CommunityChat from "./pages/CommunityChat";
import Profile from "./pages/Profile";
import Leaderboard from "./pages/Leaderboard";
import Admin from "./pages/Admin";
import AdminPanel from "./components/AdminPanel";
import AdminDelete from "./components/AdminDelete";
import AdminVideo from "./components/AdminVideo";
import AdminUpload from "./components/AdminUpload";
import AdminContest from "./components/AdminContest";

function AdminRoute({ children }) {
  const { isAuthenticated, user } = useSelector((s) => s.auth);
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (user?.role !== "admin") return <Navigate to="/problems" replace />;
  return children;
}

function App() {
  const dispatch = useDispatch();
  const { isAuthenticated, loading } = useSelector((s) => s.auth);
  const { mode } = useSelector((s) => s.theme);

  useEffect(() => {
    dispatch(checkAuth());
  }, [dispatch]);

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme-mode") || "dark";
    if (savedTheme !== mode) {
      dispatch(setTheme(savedTheme));
    }
  }, [dispatch, mode]);

  if (loading) {
    return <Loading fullScreen label="Loading Code Success..." />;
  }

  return (
    <>
      <div className="relative z-10">
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route
            path="/login"
            element={
              isAuthenticated ? <Navigate to="/problems" replace /> : <Login />
            }
          />
          <Route
            path="/signup"
            element={
              isAuthenticated ? <Navigate to="/problems" replace /> : <Signup />
            }
          />

          <Route path="/problems" element={<Problems />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <LearningDashboard />
              </ProtectedRoute>
            }
          />
          <Route path="/contests" element={<Contests />} />
          <Route
            path="/game"
            element={
              <ProtectedRoute>
                <GameMode />
              </ProtectedRoute>
            }
          />
          <Route
            path="/interview"
            element={
              <ProtectedRoute>
                <InterviewPrep />
              </ProtectedRoute>
            }
          />
          <Route
            path="/interview/session/:role"
            element={
              <ProtectedRoute>
                <InterviewSession />
              </ProtectedRoute>
            }
          />
          <Route path="/discuss" element={<Discuss />} />
          <Route
            path="/chat"
            element={
              <ProtectedRoute>
                <CommunityChat />
              </ProtectedRoute>
            }
          />
          <Route path="/leaderboard" element={<Leaderboard />} />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/problem/:problemId"
            element={
              <ProtectedRoute>
                <ProblemPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin"
            element={
              <AdminRoute>
                <Admin />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/create"
            element={
              <AdminRoute>
                <AdminPanel />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/delete"
            element={
              <AdminRoute>
                <AdminDelete />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/video"
            element={
              <AdminRoute>
                <AdminVideo />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/contest"
            element={
              <AdminRoute>
                <AdminContest />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/upload/:problemId"
            element={
              <AdminRoute>
                <AdminUpload />
              </AdminRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </>
  );
}

export default App;
