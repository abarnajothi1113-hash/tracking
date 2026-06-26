import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import API from "../services/api";
import { FaBus, FaUsers, FaRoute, FaShieldAlt, FaWifi, FaMapMarkedAlt, FaClock, FaStar } from "react-icons/fa";

const stats = [
  { icon: FaBus, label: "Active Buses", key: "active" },
  { icon: FaUsers, label: "Passengers Today", key: "passengers" },
  { icon: FaUsers, label: "Drivers", key: "drivers" },
  { icon: FaRoute, label: "Routes", key: "routes" },
];

const features = [
  { icon: FaMapMarkedAlt, title: "Real-Time Tracking", desc: "Live GPS tracking with 3-second updates via Socket.io" },
  { icon: FaClock, title: "Smart ETA", desc: "AI-powered arrival predictions based on traffic and speed" },
  { icon: FaWifi, title: "Live Notifications", desc: "Instant alerts for delays, arrivals, and emergencies" },
  { icon: FaShieldAlt, title: "Safe Travel", desc: "Emergency button and women-friendly route filters" },
];

const testimonials = [
  { name: "Priya Sharma", role: "Daily Commuter", text: "SmartBus changed my daily commute. I always know exactly when my bus arrives!", rating: 5 },
  { name: "Rajesh Kumar", role: "Bus Driver", text: "The driver dashboard is intuitive. GPS tracking works flawlessly even on mobile.", rating: 5 },
  { name: "Anita Desai", role: "Student", text: "Love the Amazon-style filters! Finding AC buses with WiFi is so easy now.", rating: 4 },
];

export default function Home() {
  const [liveStats, setLiveStats] = useState({ active: 0, passengers: 1250, drivers: 3, routes: 0 });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [busRes, routeRes] = await Promise.all([
          API.get("/search/stats"),
          API.get("/routes"),
        ]);
        setLiveStats((s) => ({
          ...s,
          active: busRes.data.stats?.active || 0,
          routes: routeRes.data.count || routeRes.data.routes?.length || 0,
        }));
      } catch { /* use defaults */ }
    };
    fetchStats();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary-50/30 via-white to-white overflow-x-hidden">
      <Navbar />

      {/* Hero */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 pb-20">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}>
            <span className="inline-block px-4 py-1.5 rounded-full bg-primary-100 text-primary-700 text-sm font-semibold mb-6">
              🚀 Next-Gen Bus Tracking
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-gray-900 leading-tight">
              Track Your Bus{" "}
              <span className="bg-gradient-to-r from-primary-600 to-indigo-600 bg-clip-text text-transparent">
                In Real Time
              </span>
            </h1>
            <p className="text-gray-500 text-lg mt-6 leading-relaxed max-w-lg">
              Never miss your bus again. SmartBus provides live GPS tracking, accurate ETAs, and premium travel experience.
            </p>
            <div className="flex flex-wrap gap-4 mt-8">
              <Link to="/search" className="btn-gradient">Search Bus</Link>
              <Link to="/routes" className="px-6 py-3 rounded-xl border-2 border-primary-200 text-primary-700 font-semibold hover:bg-primary-50 transition-all">
                Explore Routes
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="relative"
          >
            <div className="glass-card p-8 relative overflow-hidden">
              <div className="absolute -top-20 -right-20 w-60 h-60 bg-primary-200/30 rounded-full blur-3xl" />
              <div className="text-center relative z-10">
                <motion.div
                  animate={{ y: [0, -10, 0] }}
                  transition={{ repeat: Infinity, duration: 3 }}
                  className="text-8xl mb-4"
                >
                  🚌
                </motion.div>
                <div className="flex justify-center gap-4">
                  <span className="live-badge"><span className="live-dot" /> 3 Buses Live</span>
                  <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-xs font-semibold">GPS Active</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {stats.map(({ icon: Icon, label, key }, i) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="stat-card text-center"
            >
              <Icon className="text-3xl text-primary-500 mx-auto mb-3" />
              <p className="text-2xl sm:text-3xl font-bold text-gray-900">{liveStats[key]}</p>
              <p className="text-sm text-gray-500 mt-1">{label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Why SmartBus */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900">Why SmartBus?</h2>
          <p className="text-gray-500 mt-3 max-w-2xl mx-auto">Premium features designed for modern commuters</p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map(({ icon: Icon, title, desc }, i) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              whileHover={{ y: -4 }}
              className="glass-card p-6"
            >
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-100 to-indigo-100 flex items-center justify-center mb-4">
                <Icon className="text-primary-600 text-xl" />
              </div>
              <h3 className="font-bold text-gray-900 mb-2">{title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed">{desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-gradient-to-r from-primary-600 to-indigo-700 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <h2 className="text-3xl font-bold text-white text-center mb-12">What People Say</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <motion.div
                key={t.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20"
              >
                <div className="flex gap-1 mb-3">
                  {Array.from({ length: t.rating }).map((_, j) => (
                    <FaStar key={j} className="text-yellow-400 text-sm" />
                  ))}
                </div>
                <p className="text-white/90 text-sm leading-relaxed mb-4">"{t.text}"</p>
                <p className="text-white font-semibold">{t.name}</p>
                <p className="text-white/60 text-xs">{t.role}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Download App */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 text-center">
        <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="glass-card p-10 sm:p-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Download SmartBus App</h2>
          <p className="text-gray-500 mb-8 max-w-lg mx-auto">Get real-time notifications and track buses on the go. Available on iOS and Android.</p>
          <div className="flex flex-wrap justify-center gap-4">
            <button className="btn-gradient">App Store</button>
            <button className="px-6 py-3 rounded-xl bg-gray-900 text-white font-semibold hover:bg-gray-800 transition-all">Google Play</button>
          </div>
        </motion.div>
      </section>

      <Footer />
    </div>
  );
}
