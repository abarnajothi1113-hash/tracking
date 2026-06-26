import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import DashboardLayout from "../layouts/DashboardLayout";
import API from "../services/api";
import socket from "../socket";
import BusCard from "../components/BusCard";
import StatCard from "../components/StatCard";
import { FaHeart, FaBookmark, FaHistory, FaBell, FaBus, FaStar } from "react-icons/fa";

export default function PassengerDashboard() {
  const [profile, setProfile] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [journeys, setJourneys] = useState([]);
  const [liveBuses, setLiveBuses] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    loadProfile();
    loadNotifications();
    loadLiveBuses();
    socket.on("busLocationUpdated", () => loadLiveBuses());
    socket.on("notification", (n) => setNotifications((prev) => [n, ...prev].slice(0, 10)));
    return () => {
      socket.off("busLocationUpdated");
      socket.off("notification");
    };
  }, []);

  const loadProfile = async () => {
    try {
      const [profileRes, journeyRes] = await Promise.all([
        API.get("/passengers/me"),
        API.get("/journeys?limit=5"),
      ]);
      setProfile(profileRes.data);
      setJourneys(journeyRes.data.journeys || []);
    } catch { /* ignore */ }
  };

  const loadNotifications = async () => {
    try {
      const res = await API.get("/notifications");
      setNotifications(res.data.notifications || []);
    } catch { /* ignore */ }
  };

  const loadLiveBuses = async () => {
    try {
      const res = await API.get("/buses?liveOnly=true&limit=6");
      setLiveBuses(res.data.buses || []);
    } catch { /* ignore */ }
  };

  const saveBus = async (busId) => {
    try {
      await API.post(`/passengers/saved-buses/${busId}`);
      toast.success("Bus saved!");
      loadProfile();
    } catch {
      toast.error("Failed to save bus");
    }
  };

  const submitFeedback = async () => {
    const message = prompt("Enter your feedback:");
    if (!message) return;
    try {
      await API.post("/feedback", { message, rating: 5 });
      toast.success("Thank you for your feedback!");
    } catch {
      toast.error("Failed to submit feedback");
    }
  };

  const user = profile?.user;
  const favorites = user?.favorites || [];
  const savedBuses = user?.savedBuses || [];
  const recentSearches = user?.recentSearches || [];

  return (
    <DashboardLayout title="Passenger Dashboard" role="passenger">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard icon={FaHeart} label="Favorite Routes" value={favorites.length} color="purple" />
        <StatCard icon={FaBookmark} label="Saved Buses" value={savedBuses.length} color="blue" />
        <StatCard icon={FaHistory} label="Journeys" value={journeys.length} color="green" />
        <StatCard icon={FaBell} label="Notifications" value={notifications.length} color="orange" />
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        {/* Favorite Routes */}
        <div className="glass-card p-6">
          <h3 className="font-bold mb-4 flex items-center gap-2"><FaHeart className="text-red-400" /> Favorite Routes</h3>
          {favorites.length === 0 ? (
            <p className="text-sm text-gray-500">No favorite routes yet. <button onClick={() => navigate("/routes")} className="text-primary-600">Browse routes</button></p>
          ) : (
            <div className="space-y-2">
              {favorites.map((r) => (
                <div key={r._id} className="flex justify-between items-center p-3 rounded-xl bg-gray-50 dark:bg-gray-800">
                  <div>
                    <p className="font-medium text-sm">{r.routeName}</p>
                    <p className="text-xs text-gray-500">{r.source} → {r.destination}</p>
                  </div>
                  <button onClick={() => navigate("/search")} className="text-xs text-primary-600 font-medium">Search</button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Searches */}
        <div className="glass-card p-6">
          <h3 className="font-bold mb-4 flex items-center gap-2"><FaHistory /> Recent Searches</h3>
          {recentSearches.length === 0 ? (
            <p className="text-sm text-gray-500">No recent searches</p>
          ) : (
            <div className="space-y-2">
              {recentSearches.map((s, i) => (
                <div key={i} className="p-3 rounded-xl bg-gray-50 dark:bg-gray-800 text-sm">
                  <span className="font-medium">{s.from}</span> → <span className="font-medium">{s.to}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Notifications */}
      <div className="glass-card p-6 mb-6">
        <h3 className="font-bold mb-4 flex items-center gap-2"><FaBell className="text-amber-500" /> Notifications</h3>
        {notifications.length === 0 ? (
          <p className="text-sm text-gray-500">No notifications</p>
        ) : (
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {notifications.map((n) => (
              <motion.div key={n._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-3 rounded-xl bg-primary-50 dark:bg-primary-900/20 text-sm">
                <p className="font-medium">{n.title}</p>
                <p className="text-gray-500 text-xs">{n.message}</p>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Live Buses */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold flex items-center gap-2"><FaBus /> Live Buses</h3>
          <button onClick={() => navigate("/live-tracking")} className="text-sm text-primary-600 font-medium">View Map →</button>
        </div>
        {liveBuses.length === 0 ? (
          <div className="glass-card p-8 text-center text-gray-500 text-sm">No live buses at the moment</div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {liveBuses.map((bus, i) => (
              <div key={bus._id} className="relative">
                <BusCard bus={bus} index={i} />
                <button onClick={() => saveBus(bus._id)} className="absolute top-4 right-14 p-1.5 rounded-lg bg-white/80 text-primary-600 hover:bg-primary-50" title="Save bus">
                  <FaBookmark className="text-sm" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Journey History */}
      <div className="glass-card p-6 mb-6">
        <h3 className="font-bold mb-4">Journey History</h3>
        {journeys.length === 0 ? (
          <p className="text-sm text-gray-500">No journey history</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500 border-b">
                  <th className="pb-2">Bus</th>
                  <th className="pb-2">Status</th>
                  <th className="pb-2">Date</th>
                </tr>
              </thead>
              <tbody>
                {journeys.map((j) => (
                  <tr key={j._id} className="border-b border-gray-50">
                    <td className="py-2">{j.busId?.busNumber || "—"}</td>
                    <td className="py-2 capitalize">{j.status}</td>
                    <td className="py-2">{new Date(j.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <button onClick={submitFeedback} className="btn-gradient flex items-center gap-2">
        <FaStar /> Submit Feedback
      </button>
    </DashboardLayout>
  );
}
