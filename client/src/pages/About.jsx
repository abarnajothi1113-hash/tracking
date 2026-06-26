import { motion } from "framer-motion";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { FaShieldAlt, FaUsers, FaGlobe, FaAward } from "react-icons/fa";

const values = [
  { icon: FaShieldAlt, title: "Safety First", desc: "Emergency alerts, live tracking, and verified drivers ensure your safety on every journey." },
  { icon: FaUsers, title: "Community Driven", desc: "Built for commuters, students, and daily travelers across cities." },
  { icon: FaGlobe, title: "Nationwide Vision", desc: "Expanding smart transit solutions to connect every corner of the country." },
  { icon: FaAward, title: "Award Winning", desc: "Recognized for innovation in public transportation technology." },
];

export default function About() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-primary-50/30 via-white to-white overflow-x-hidden">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-16">
          <h1 className="text-4xl font-bold text-gray-900">About SmartBus</h1>
          <p className="text-gray-500 mt-4 max-w-2xl mx-auto leading-relaxed">
            SmartBus is a next-generation bus tracking platform that brings real-time GPS tracking,
            intelligent ETAs, and premium travel experience to public transportation.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-8 mb-16">
          <motion.div initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="glass-card p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Our Mission</h2>
            <p className="text-gray-600 leading-relaxed">
              To eliminate uncertainty from daily commutes by providing accurate, real-time bus tracking
              accessible to everyone. We believe technology should make public transport as reliable as
              ride-hailing services.
            </p>
          </motion.div>
          <motion.div initial={{ opacity: 0, x: 20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="glass-card p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Our Technology</h2>
            <p className="text-gray-600 leading-relaxed">
              Built on MERN stack with Socket.io for real-time updates, Leaflet maps for live tracking,
              and AI-powered ETA calculations. Our platform processes location updates every 3 seconds
              for pinpoint accuracy.
            </p>
          </motion.div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {values.map(({ icon: Icon, title, desc }, i) => (
            <motion.div key={title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="glass-card p-6 text-center">
              <Icon className="text-3xl text-primary-500 mx-auto mb-3" />
              <h3 className="font-bold text-gray-900 mb-2">{title}</h3>
              <p className="text-sm text-gray-500">{desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
      <Footer />
    </div>
  );
}
