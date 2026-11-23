import ScanResult from "./pages/ScanResult";
import { BrowserRouter, Routes, Route } from "react-router";

import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";

import Home from "./pages/Home";
import Scan from "./pages/Scan";
import History from "./pages/History";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Admin from "./pages/Admin";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Public pages */}
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected pages */}
          <Route element={<ProtectedRoute />}>
            <Route path="/scan" element={<Scan />} />
            <Route path="/history" element={<History />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="/scans/:id" element={<ScanResult />} />
          </Route>

          {/* Not found page */}
          <Route
            path="*"
            element={<h1 className="text-3xl font-bold p-6">404 - Page Not Found</h1>}
          />
        </Route>

      </Routes>
    </BrowserRouter>
  );
}

export default App;
