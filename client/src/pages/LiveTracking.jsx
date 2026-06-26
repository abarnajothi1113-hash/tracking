import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import L from "leaflet";
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from "react-leaflet";
import { motion } from "framer-motion";
import Navbar from "../components/Navbar";
import API from "../services/api";
import socket from "../socket";
import { FaBus, FaTachometerAlt, FaSync } from "react-icons/fa";

const busIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/308/308239.png",
  iconSize: [36, 36],
  iconAnchor: [18, 18],
});

function MapUpdater({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center) map.setView(center, map.getZoom());
  }, [center, map]);
  return null;
}

export default function LiveTracking() {
  const [locations, setLocations] = useState([]);
  const [buses, setBuses] = useState([]);
  const [center, setCenter] = useState([12.9716, 77.5946]);
  const [refreshing, setRefreshing] = useState(false);
  const navigate = useNavigate();

  const loadData = async () => {
    setRefreshing(true);
    try {
      const [locRes, busRes] = await Promise.all([
        API.get("/locations"),
        API.get("/buses?liveOnly=true"),
      ]);
      const locs = locRes.data.locations || [];
      setLocations(locs);
      setBuses(busRes.data.buses || []);
      if (locs.length > 0) {
        setCenter([locs[0].latitude, locs[0].longitude]);
      }
    } catch { /* ignore */ }
    setRefreshing(false);
  };

  useEffect(() => {
    loadData();
    socket.on("busLocationUpdated", (data) => {
      setLocations((prev) => {
        const idx = prev.findIndex((l) => l.busId?._id === data.busId || l.busId === data.busId);
        if (idx >= 0) {
          const updated = [...prev];
          updated[idx] = { ...updated[idx], ...data, latitude: data.latitude, longitude: data.longitude, speed: data.speed };
          return updated;
        }
        return [...prev, data];
      });
    });
    const interval = setInterval(loadData, 15000);
    return () => {
      socket.off("busLocationUpdated");
      clearInterval(interval);
    };
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary-50/30 via-white to-white overflow-x-hidden">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Live Tracking</h1>
            <p className="text-gray-500 text-sm">{locations.length} buses on map</p>
          </div>
          <button onClick={loadData} disabled={refreshing} className="btn-primary flex items-center gap-2 text-sm !py-2">
            <FaSync className={refreshing ? "animate-spin" : ""} /> Refresh
          </button>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 glass-card overflow-hidden h-[400px] sm:h-[500px] lg:h-[600px] p-0">
            <MapContainer center={center} zoom={12} style={{ height: "100%", width: "100%", borderRadius: "1rem" }}>
              <MapUpdater center={center} />
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap" />
              {locations.map((loc) => {
                const busId = loc.busId?._id || loc.busId;
                const busNum = loc.busId?.busNumber || "Bus";
                return (
                  <Marker key={busId || `${loc.latitude}-${loc.longitude}`} position={[loc.latitude, loc.longitude]} icon={busIcon}>
                    <Popup>
                      <strong>{busNum}</strong><br />
                      Speed: {loc.speed || 0} km/h
                      <br />
                      <button onClick={() => navigate(`/tracking/${busId}`)} className="text-primary-600 text-sm mt-1">Track →</button>
                    </Popup>
                  </Marker>
                );
              })}
              {buses.map((bus) => {
                const poly = bus.routeId?.polyline;
                if (!poly?.length) return null;
                return (
                  <Polyline
                    key={`route-${bus._id}`}
                    positions={poly.map((p) => [p.latitude, p.longitude])}
                    color="#7c3aed"
                    weight={3}
                    opacity={0.6}
                  />
                );
              })}
            </MapContainer>
          </div>

          <div className="space-y-3 max-h-[600px] overflow-y-auto">
            {locations.length === 0 ? (
              <div className="glass-card p-8 text-center">
                <FaBus className="text-4xl text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">No live buses right now</p>
              </div>
            ) : (
              locations.map((loc, i) => {
                const busId = loc.busId?._id || loc.busId;
                const busNum = loc.busId?.busNumber || "Unknown";
                return (
                  <motion.div
                    key={busId || i}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="glass-card p-4 cursor-pointer hover:shadow-xl transition-shadow"
                    onClick={() => navigate(`/tracking/${busId}`)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-primary-100 flex items-center justify-center">
                          <FaBus className="text-primary-600" />
                        </div>
                        <div>
                          <p className="font-bold text-gray-900">{busNum}</p>
                          <p className="text-xs text-gray-500 flex items-center gap-1">
                            <FaTachometerAlt /> {loc.speed || 0} km/h
                          </p>
                        </div>
                      </div>
                      <span className="live-badge"><span className="live-dot" /> LIVE</span>
                    </div>
                  </motion.div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
