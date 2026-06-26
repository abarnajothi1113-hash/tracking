import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import LoadingSkeleton from "./components/LoadingSkeleton";

const Home = lazy(() => import("./pages/Home"));
const Search = lazy(() => import("./pages/Search"));
const RoutesPage = lazy(() => import("./pages/Routes"));
const LiveTracking = lazy(() => import("./pages/LiveTracking"));
const About = lazy(() => import("./pages/About"));
const Contact = lazy(() => import("./pages/Contact"));
const Register = lazy(() => import("./pages/Register"));
const Tracking = lazy(() => import("./pages/Tracking"));
const DriverLogin = lazy(() => import("./pages/DriverLogin"));
const DriverDashboard = lazy(() => import("./pages/DriverDashboard"));
const PassengerLogin = lazy(() => import("./pages/PassengerLogin"));
const PassengerDashboard = lazy(() => import("./pages/PassengerDashboard"));
const AdminLogin = lazy(() => import("./pages/AdminLogin"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const AdminBuses = lazy(() => import("./pages/admin/AdminBuses"));
const AdminDrivers = lazy(() => import("./pages/admin/AdminDrivers"));
const AdminRoutes = lazy(() => import("./pages/admin/AdminRoutes"));
const AdminStops = lazy(() => import("./pages/admin/AdminStops"));
const AdminSchedules = lazy(() => import("./pages/admin/AdminSchedules"));
const AdminComplaints = lazy(() => import("./pages/admin/AdminComplaints"));
const AdminPayments = lazy(() => import("./pages/admin/AdminPayments"));

function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<LoadingSkeleton fullPage />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/search" element={<Search />} />
          <Route path="/routes" element={<RoutesPage />} />
          <Route path="/live-tracking" element={<LiveTracking />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/register" element={<Register />} />
          <Route path="/tracking/:id" element={<Tracking />} />

          <Route path="/driver/login" element={<DriverLogin />} />
          <Route
            path="/driver/dashboard"
            element={
              <ProtectedRoute roles={["driver"]}>
                <DriverDashboard />
              </ProtectedRoute>
            }
          />

          <Route path="/passenger/login" element={<PassengerLogin />} />
          <Route
            path="/passenger/dashboard"
            element={
              <ProtectedRoute roles={["passenger"]}>
                <PassengerDashboard />
              </ProtectedRoute>
            }
          />

          <Route path="/admin/login" element={<AdminLogin />} />
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute roles={["admin"]}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/buses"
            element={
              <ProtectedRoute roles={["admin"]}>
                <AdminBuses />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/drivers"
            element={
              <ProtectedRoute roles={["admin"]}>
                <AdminDrivers />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/routes"
            element={
              <ProtectedRoute roles={["admin"]}>
                <AdminRoutes />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/stops"
            element={
              <ProtectedRoute roles={["admin"]}>
                <AdminStops />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/schedules"
            element={
              <ProtectedRoute roles={["admin"]}>
                <AdminSchedules />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/complaints"
            element={
              <ProtectedRoute roles={["admin"]}>
                <AdminComplaints />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/payments"
            element={
              <ProtectedRoute roles={["admin"]}>
                <AdminPayments />
              </ProtectedRoute>
            }
          />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
