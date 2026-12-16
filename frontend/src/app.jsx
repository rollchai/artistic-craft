import { BrowserRouter, Routes, Route } from "react-router-dom";

import ProtectedRoute from "./routes/ProtectedRoute";

import CustomerDashboard from "./pages/customer/CustomerDashboard";
import ArtistDashboard from "./pages/artist/ArtistDashboard";
import Unauthorized from "./pages/Unauthorized";

// Replace this with your actual Login component.
import Login from "./pages/login";
import Register from "./pages/Register";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        {/* <Route path="/" element={<Login />} /> */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/unauthorized" element={<Unauthorized />} />

        {/* Customer protected routes */}
        <Route element={<ProtectedRoute allowedRoles={["customer"]} />}>
          <Route
            path="/customer/dashboard"
            element={<CustomerDashboard />}
          />
        </Route>

        {/* Artist protected routes */}
        <Route element={<ProtectedRoute allowedRoles={["artist"]} />}>
          <Route
            path="/artist/dashboard"
            element={<ArtistDashboard />}
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;