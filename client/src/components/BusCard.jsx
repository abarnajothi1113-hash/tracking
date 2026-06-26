import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { FaBus, FaMapMarkerAlt, FaTachometerAlt, FaUsers, FaRoute } from "react-icons/fa";

export default function BusCard({ bus, index = 0 }) {
  const navigate = useNavigate();
  const driver = bus.driverId;
  const route = bus.routeId;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      whileHover={{ y: -4, boxShadow: "0 20px 40px rgba(139,92,246,0.15)" }}
      className="glass-card p-5 flex flex-col gap-4"
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-100 to-indigo-100 flex items-center justify-center">
            <FaBus className="text-primary-600 text-xl" />
          </div>
          <div>
            <h3 className="font-bold text-gray-900 dark:text-white">{bus.busNumber}</h3>
            <p className="text-sm text-gray-500">{bus.busName || bus.busType}</p>
          </div>
        </div>
        {bus.isLive && (
          <span className="live-badge"><span className="live-dot" /> LIVE</span>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3 text-sm">
        <div className="flex items-center gap-2 text-gray-600">
          <FaUsers className="text-primary-400" />
          <span>{driver?.name || "Unassigned"}</span>
        </div>
        <div className="flex items-center gap-2 text-gray-600">
          <FaRoute className="text-primary-400" />
          <span>{route ? `${route.source} → ${route.destination}` : "No route"}</span>
        </div>
        <div className="flex items-center gap-2 text-gray-600">
          <FaTachometerAlt className="text-primary-400" />
          <span>{bus.currentSpeed || bus.location?.speed || 0} km/h</span>
        </div>
        <div className="flex items-center gap-2 text-gray-600">
          <FaMapMarkerAlt className="text-primary-400" />
          <span>{bus.currentStop || bus.location?.currentStop || "En route"}</span>
        </div>
        {bus.location && (
          <div className="flex items-center gap-2 text-gray-600 col-span-2">
            <span className="text-xs text-gray-400">Distance: {bus.remainingDistance || bus.location?.remainingDistance || "--"} km</span>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-gray-100">
        <div className="text-sm">
          <span className="text-gray-400">ETA: </span>
          <span className="font-semibold text-primary-600">{bus.eta || route?.estimatedTime || "--"} min</span>
        </div>
        <div className="flex items-center gap-2">
          <span className={`w-2.5 h-2.5 rounded-full ${bus.status === "active" ? "bg-green-500" : "bg-gray-300"}`} />
          <span className="text-xs text-gray-500 capitalize">{bus.status}</span>
        </div>
      </div>

      <button onClick={() => navigate(`/tracking/${bus._id}`)} className="btn-gradient w-full text-sm !py-2.5">
        Track Bus
      </button>
    </motion.div>
  );
}
