import { BrowserRouter, Routes, Route } from "react-router";

import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";

import Home from "./pages/Home";
import Scan from "./pages/Scan";
import VideoDetection from "./pages/VideoDetection";
import AudioDetection from "./pages/AudioDetection";
import History from "./pages/History";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Admin from "./pages/Admin";
import AdminStats from "./pages/admin/AdminStats";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminLogs from "./pages/admin/AdminLogs";
import AdminModels from "./pages/admin/AdminModels";
import ScanResult from "./pages/ScanResult";
import NotFound from "./pages/NotFound";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          {/* Public pages */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected pages - login required */}
          <Route element={<ProtectedRoute />}>
            <Route path="/scan" element={<Scan />} />
            <Route path="/video-detection" element={<VideoDetection />} />
            <Route path="/audio-detection" element={<AudioDetection />} />
            <Route path="/history" element={<History />} />
            <Route path="/scans/:id" element={<ScanResult />} />
          </Route>

          {/* Admin-only pages - admin role required */}
          <Route element={<ProtectedRoute requireAdmin />}>
            <Route path="/admin" element={<Admin />}>
              <Route index element={<AdminStats />} />
              <Route path="users" element={<AdminUsers />} />
              <Route path="logs" element={<AdminLogs />} />
              <Route path="models" element={<AdminModels />} />
            </Route>
          </Route>

          {/* Not found page */}
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
