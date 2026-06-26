import { useEffect, useState, useRef } from "react";
import { useParams } from "react-router-dom";
import L from "leaflet";
import { MapContainer, TileLayer, Marker, Popup, Polyline, Circle, useMap } from "react-leaflet";
import { motion } from "framer-motion";
import Navbar from "../components/Navbar";
import API from "../services/api";
import socket from "../socket";
import { calculateDistance, calculateETA, formatDuration } from "../utils/geo";
import { FaBus, FaBell, FaRoute, FaTachometerAlt, FaMapMarkerAlt } from "react-icons/fa";

const busIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/308/308239.png",
  iconSize: [40, 40],
  iconAnchor: [20, 20],
});

const userIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/684/684908.png",
  iconSize: [32, 32],
  iconAnchor: [16, 16],
});

const stopIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/308/308238.png",
  iconSize: [28, 28],
  iconAnchor: [14, 14],
});

function AnimatedMarker({ position, icon, children }) {
  const [pos, setPos] = useState(position);
  const posRef = useRef(position);
  const animRef = useRef(null);

  useEffect(() => {
    if (animRef.current) cancelAnimationFrame(animRef.current);
    const [sLat, sLng] = posRef.current;
    const [eLat, eLng] = position;
    if (sLat === eLat && sLng === eLng) return;
    const start = performance.now();
    const animate = (t) => {
      const p = Math.min((t - start) / 1000, 1);
      const ease = 1 - (1 - p) ** 3;
      const newPos = [sLat + (eLat - sLat) * ease, sLng + (eLng - sLng) * ease];
      setPos(newPos);
      posRef.current = newPos;
      if (p < 1) animRef.current = requestAnimationFrame(animate);
    };
    animRef.current = requestAnimationFrame(animate);
    return () => { if (animRef.current) cancelAnimationFrame(animRef.current); };
  }, [position]);

  return <Marker position={pos} icon={icon}>{children}</Marker>;
}

function MapCenter({ center }) {
  const map = useMap();
  useEffect(() => { if (center) map.setView(center, 13); }, [center, map]);
  return null;
}

export default function Tracking() {
  const { id } = useParams();
  const [bus, setBus] = useState(null);
  const [busPos, setBusPos] = useState([12.9716, 77.5946]);
  const [speed, setSpeed] = useState(0);
  const [userPos, setUserPos] = useState(null);
  const [eta, setEta] = useState(null);
  const [remainingDist, setRemainingDist] = useState(0);
  const [nearestStop, setNearestStop] = useState(null);
  const [alert, setAlert] = useState("");
  const [trafficStatus, setTrafficStatus] = useState("Normal");

  useEffect(() => {
    loadBus();
    getUserLocation();

    socket.emit("joinBusRoom", id);
    socket.on("busLocationUpdated", (data) => {
      if (data.busId === id || data.busId?._id === id) {
        setBusPos([data.latitude, data.longitude]);
        setSpeed(data.speed || 0);
        if (data.remainingDistance) setRemainingDist(data.remainingDistance);
        if (data.eta) setEta(data.eta);
        setTrafficStatus(data.speed > 40 ? "Clear" : data.speed > 20 ? "Moderate" : "Heavy");
      }
    });

    const interval = setInterval(loadBus, 10000);
    return () => {
      socket.emit("leaveBusRoom", id);
      socket.off("busLocationUpdated");
      clearInterval(interval);
    };
  }, [id]);

  useEffect(() => {
    if (!userPos || !bus?.routeId?.stops) return;
    let nearest = null;
    let minDist = Infinity;
    bus.routeId.stops.forEach((stop) => {
      const d = calculateDistance(userPos[0], userPos[1], stop.latitude, stop.longitude);
      if (d < minDist) { minDist = d; nearest = stop; }
    });
    setNearestStop(nearest);
    if (nearest && busPos) {
      const distToStop = calculateDistance(busPos[0], busPos[1], nearest.latitude, nearest.longitude);
      const etaMin = calculateETA(distToStop, speed);
      setEta(etaMin);
      setRemainingDist(distToStop);
      if (etaMin !== null && etaMin <= 3) {
        setAlert(`Bus arriving at ${nearest.name} in ${etaMin} min!`);
      }
    }
  }, [userPos, busPos, speed, bus]);

  const loadBus = async () => {
    try {
      const [busRes, locRes] = await Promise.all([
        API.get(`/buses/${id}`),
        API.get(`/locations/${id}`).catch(() => null),
      ]);
      setBus(busRes.data.bus);
      if (locRes?.data?.location) {
        const loc = locRes.data.location;
        setBusPos([loc.latitude, loc.longitude]);
        setSpeed(loc.speed || 0);
      }
    } catch { /* ignore */ }
  };

  const getUserLocation = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.watchPosition(
      (pos) => setUserPos([pos.coords.latitude, pos.coords.longitude]),
      () => {},
      { enableHighAccuracy: true, maximumAge: 3000 }
    );
  };

  const route = bus?.routeId;
  const polyline = route?.polyline?.map((p) => [p.latitude, p.longitude]) || [];
  const remainingStops = route?.stops?.length || 0;

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary-50/30 via-white to-white overflow-x-hidden">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Track Bus</h1>
          <p className="text-gray-500 text-sm">{bus?.busNumber || "Loading..."} · {bus?.busName}</p>
        </motion.div>

        {alert && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-4 p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-center gap-3">
            <FaBell className="text-amber-500" />
            <span className="text-sm font-medium text-amber-800">{alert}</span>
            <button onClick={() => setAlert("")} className="ml-auto text-amber-600">✕</button>
          </motion.div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
          {[
            { icon: FaTachometerAlt, label: "Speed", value: `${speed} km/h` },
            { icon: FaMapMarkerAlt, label: "Distance", value: `${remainingDist.toFixed(1)} km` },
            { icon: FaBus, label: "ETA", value: formatDuration(eta) },
            { icon: FaRoute, label: "Stops Left", value: remainingStops },
            { icon: FaMapMarkerAlt, label: "Current Stop", value: bus?.currentStop || "En route" },
            { icon: FaBus, label: "Traffic", value: trafficStatus },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="glass-card p-3 text-center">
              <Icon className="text-primary-500 mx-auto mb-1" />
              <p className="text-xs text-gray-500">{label}</p>
              <p className="font-bold text-sm text-gray-900">{value}</p>
            </div>
          ))}
        </div>

        <div className="glass-card overflow-hidden h-[400px] sm:h-[500px] p-0">
          <MapContainer center={busPos} zoom={13} style={{ height: "100%", width: "100%" }}>
            <MapCenter center={busPos} />
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            {polyline.length > 0 && <Polyline positions={polyline} color="#7c3aed" weight={4} opacity={0.7} />}
            {route?.stops?.map((stop) => (
              <Marker key={stop._id || stop.name} position={[stop.latitude, stop.longitude]} icon={stopIcon}>
                <Popup>{stop.name}</Popup>
              </Marker>
            ))}
            {userPos && (
              <>
                <Marker position={userPos} icon={userIcon}><Popup>Your Location</Popup></Marker>
                <Circle center={userPos} radius={80} pathOptions={{ color: "#3b82f6", fillOpacity: 0.15 }} />
              </>
            )}
            {nearestStop && userPos && (
              <Circle center={[nearestStop.latitude, nearestStop.longitude]} radius={120} pathOptions={{ color: "#f59e0b", fillOpacity: 0.2 }} />
            )}
            <AnimatedMarker position={busPos} icon={busIcon}>
              <Popup>
                <strong>{bus?.busNumber}</strong><br />
                Speed: {speed} km/h<br />
                Dest: {route?.destination}
              </Popup>
            </AnimatedMarker>
          </MapContainer>
        </div>

        <div className="mt-4 grid sm:grid-cols-2 gap-4 text-sm">
          <div className="glass-card p-4">
            <p className="text-gray-500">Destination</p>
            <p className="font-bold">{route?.destination || "—"}</p>
          </div>
          <div className="glass-card p-4">
            <p className="text-gray-500">Nearest Stop</p>
            <p className="font-bold">{nearestStop?.name || "Calculating..."}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
