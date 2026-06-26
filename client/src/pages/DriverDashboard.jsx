import { useState, useEffect, useRef, useCallback } from "react";
import { useForm } from "react-hook-form";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import DashboardLayout from "../layouts/DashboardLayout";
import API from "../services/api";
import socket from "../socket";
import { useGeolocation } from "../hooks/useGeolocation";
import StatCard from "../components/StatCard";
import {
  FaBus, FaPlay, FaStop, FaPause, FaExclamationTriangle,
  FaTachometerAlt, FaGasPump, FaBatteryFull, FaRoute, FaClock,
} from "react-icons/fa";

export default function DriverDashboard() {
  const [bus, setBus] = useState(null);
  const [journey, setJourney] = useState(null);
  const [routes, setRoutes] = useState([]);
  const [history, setHistory] = useState([]);
  const [gpsEnabled, setGpsEnabled] = useState(false);
  const [todayDistance, setTodayDistance] = useState(0);
  const [journeyTimer, setJourneyTimer] = useState(0);
  const [showRegister, setShowRegister] = useState(false);
  const lastPos = useRef(null);
  const timerRef = useRef(null);
  const { register, handleSubmit, reset } = useForm();
  const { location, speed, heading, error: geoError } = useGeolocation(gpsEnabled, 3000);

  const loadData = useCallback(async () => {
    try {
      const [journeyRes, routesRes, historyRes] = await Promise.all([
        API.get("/journeys/active"),
        API.get("/routes"),
        API.get("/journeys?limit=5"),
      ]);
      setJourney(journeyRes.data.journey);
      setRoutes(routesRes.data.routes || []);
      setHistory(historyRes.data.journeys || []);
      if (journeyRes.data.journey?.busId) {
        setBus(journeyRes.data.journey.busId);
        setGpsEnabled(true);
      }
    } catch { /* ignore */ }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  useEffect(() => {
    if (journey?.status === "active") {
      timerRef.current = setInterval(() => setJourneyTimer((t) => t + 1), 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [journey?.status]);

  useEffect(() => {
    if (!location || !bus?._id || !gpsEnabled) return;
    if (lastPos.current) {
      const R = 6371;
      const dLat = ((location.latitude - lastPos.current.latitude) * Math.PI) / 180;
      const dLon = ((location.longitude - lastPos.current.longitude) * Math.PI) / 180;
      const a = Math.sin(dLat / 2) ** 2 + Math.cos((lastPos.current.latitude * Math.PI) / 180) * Math.cos((location.latitude * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
      setTodayDistance((d) => d + R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
    }
    lastPos.current = location;

    API.post("/locations", {
      busId: bus._id,
      latitude: location.latitude,
      longitude: location.longitude,
      speed,
      heading,
    }).catch(() => {});

    socket.emit("driverLocation", {
      busId: bus._id,
      latitude: location.latitude,
      longitude: location.longitude,
      speed,
      heading,
    });
  }, [location, bus?._id, gpsEnabled, speed, heading]);

  const onRegisterBus = async (data) => {
    try {
      const res = await API.post("/buses/register", {
        busId: data.busId,
        busNumber: data.busNumber,
        busName: data.busName || data.busNumber,
        busType: data.busType,
        capacity: parseInt(data.capacity, 10),
        currentDepot: data.currentDepot,
        routeId: data.routeId || undefined,
      });
      setBus(res.data.bus);
      setShowRegister(false);
      reset();
      toast.success("Bus registered!");
    } catch (err) {
      toast.error(err.response?.data?.message || "Registration failed");
    }
  };

  const startJourney = async () => {
    if (!bus?._id) return toast.error("Register a bus first");
    if (!location) return toast.error("Enable GPS location");
    try {
      const res = await API.post("/journeys/start", {
        busId: bus._id,
        latitude: location.latitude,
        longitude: location.longitude,
      });
      setJourney(res.data.journey);
      setGpsEnabled(true);
      setJourneyTimer(0);
      toast.success("Journey started!");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to start");
    }
  };

  const pauseJourney = async () => {
    if (!journey) return;
    await API.put(`/journeys/${journey._id}/pause`);
    setJourney((j) => ({ ...j, status: "paused" }));
    toast.success("Journey paused");
  };

  const resumeJourney = async () => {
    if (!journey) return;
    await API.put(`/journeys/${journey._id}/resume`);
    setJourney((j) => ({ ...j, status: "active" }));
    toast.success("Journey resumed");
  };

  const stopJourney = async () => {
    if (!journey) return;
    await API.put(`/journeys/${journey._id}/stop`, {
      latitude: location?.latitude,
      longitude: location?.longitude,
      distanceCovered: todayDistance,
    });
    setJourney(null);
    setGpsEnabled(false);
    toast.success("Journey stopped");
    loadData();
  };

  const triggerEmergency = async () => {
    if (!journey) return toast.error("No active journey");
    await API.post(`/journeys/${journey._id}/emergency`);
    toast.error("Emergency alert sent!");
  };

  const formatTimer = (s) => {
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}:${sec.toString().padStart(2, "0")}`;
  };

  const isActive = journey?.status === "active";
  const route = journey?.routeId || bus?.routeId;

  return (
    <DashboardLayout title="Driver Dashboard" role="driver">
      {geoError && (
        <div className="mb-4 p-3 rounded-xl bg-red-50 text-red-600 text-sm">{geoError}</div>
      )}

      {/* Status bar */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        {isActive && <span className="live-badge"><span className="live-dot" /> LIVE</span>}
        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"}`}>
          {journey ? journey.status.toUpperCase() : "IDLE"}
        </span>
        {gpsEnabled && <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-xs font-semibold">GPS Enabled</span>}
      </div>

      {!bus && !showRegister && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-8 text-center mb-6">
          <FaBus className="text-4xl text-primary-400 mx-auto mb-4" />
          <h2 className="text-xl font-bold mb-2">Register Your Bus</h2>
          <p className="text-gray-500 text-sm mb-4">Register your bus to start tracking journeys</p>
          <button onClick={() => setShowRegister(true)} className="btn-gradient">Register Bus</button>
        </motion.div>
      )}

      {showRegister && (
        <motion.form initial={{ opacity: 0 }} animate={{ opacity: 1 }} onSubmit={handleSubmit(onRegisterBus)} className="glass-card p-6 mb-6 grid sm:grid-cols-2 gap-4">
          <h2 className="sm:col-span-2 text-lg font-bold">Bus Registration</h2>
          <input {...register("busId", { required: true })} className="input-field" placeholder="Bus ID" />
          <input {...register("busNumber", { required: true })} className="input-field" placeholder="Bus Number" />
          <input {...register("busName")} className="input-field" placeholder="Bus Name" />
          <select {...register("busType")} className="input-field">
            {["AC", "Non-AC", "Electric", "Mini", "Luxury"].map((t) => <option key={t}>{t}</option>)}
          </select>
          <input {...register("capacity", { required: true })} type="number" className="input-field" placeholder="Capacity" />
          <input {...register("currentDepot")} className="input-field" placeholder="Current Depot" />
          <select {...register("routeId")} className="input-field sm:col-span-2">
            <option value="">Select Route</option>
            {routes.map((r) => <option key={r._id} value={r._id}>{r.routeName} ({r.source} → {r.destination})</option>)}
          </select>
          <div className="sm:col-span-2 flex gap-3">
            <button type="submit" className="btn-gradient flex-1">Register</button>
            <button type="button" onClick={() => setShowRegister(false)} className="px-6 py-3 rounded-xl border border-gray-200">Cancel</button>
          </div>
        </motion.form>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard icon={FaTachometerAlt} label="Speed" value={`${speed} km/h`} color="green" />
        <StatCard icon={FaGasPump} label="Fuel Level" value={`${bus?.fuelLevel ?? 100}%`} color="orange" />
        <StatCard icon={FaBatteryFull} label="Battery" value={`${bus?.batteryLevel ?? 100}%`} color="blue" />
        <StatCard icon={FaRoute} label="Today's Distance" value={`${todayDistance.toFixed(1)} km`} color="purple" />
      </div>

      <div className="grid lg:grid-cols-3 gap-6 mb-6">
        <div className="glass-card p-6 lg:col-span-2">
          <h3 className="font-bold mb-4 flex items-center gap-2"><FaClock /> Journey Timer</h3>
          <p className="text-4xl font-mono font-bold text-primary-600 mb-4">{formatTimer(journeyTimer)}</p>
          <div className="grid sm:grid-cols-2 gap-3 text-sm">
            <div><span className="text-gray-500">Current Location:</span><p className="font-medium">{location ? `${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}` : "Waiting for GPS..."}</p></div>
            <div><span className="text-gray-500">Current Stop:</span><p className="font-medium">{bus?.currentStop || "En route"}</p></div>
            <div><span className="text-gray-500">ETA:</span><p className="font-medium">{route?.estimatedTime || "--"} min</p></div>
            <div><span className="text-gray-500">Route:</span><p className="font-medium">{route ? `${route.source} → ${route.destination}` : "Not assigned"}</p></div>
          </div>
        </div>

        <div className="glass-card p-6">
          <h3 className="font-bold mb-4">Controls</h3>
          <label className="flex items-center gap-2 text-sm mb-4 cursor-pointer">
            <input type="checkbox" checked={gpsEnabled} onChange={(e) => setGpsEnabled(e.target.checked)} className="rounded accent-primary-600" />
            Location Permission
          </label>
          <div className="space-y-2">
            {!journey ? (
              <button onClick={startJourney} className="btn-gradient w-full flex items-center justify-center gap-2"><FaPlay /> Start Journey</button>
            ) : (
              <>
                {journey.status === "active" ? (
                  <button onClick={pauseJourney} className="w-full py-3 rounded-xl bg-amber-500 text-white font-semibold flex items-center justify-center gap-2"><FaPause /> Pause</button>
                ) : (
                  <button onClick={resumeJourney} className="btn-gradient w-full flex items-center justify-center gap-2"><FaPlay /> Resume</button>
                )}
                <button onClick={stopJourney} className="w-full py-3 rounded-xl bg-red-500 text-white font-semibold flex items-center justify-center gap-2"><FaStop /> Stop Journey</button>
              </>
            )}
            <button onClick={triggerEmergency} className="w-full py-3 rounded-xl bg-red-600 text-white font-bold flex items-center justify-center gap-2 animate-pulse"><FaExclamationTriangle /> Emergency</button>
          </div>
        </div>
      </div>

      {/* Journey History */}
      <div className="glass-card p-6">
        <h3 className="font-bold mb-4">Journey History</h3>
        {history.length === 0 ? (
          <p className="text-gray-500 text-sm">No journeys yet</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500 border-b">
                  <th className="pb-2 pr-4">Bus</th>
                  <th className="pb-2 pr-4">Status</th>
                  <th className="pb-2 pr-4">Distance</th>
                  <th className="pb-2">Date</th>
                </tr>
              </thead>
              <tbody>
                {history.map((j) => (
                  <tr key={j._id} className="border-b border-gray-50">
                    <td className="py-2 pr-4">{j.busId?.busNumber || "—"}</td>
                    <td className="py-2 pr-4 capitalize">{j.status}</td>
                    <td className="py-2 pr-4">{j.distanceCovered?.toFixed(1) || 0} km</td>
                    <td className="py-2">{new Date(j.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
