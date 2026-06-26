import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import LoadingSkeleton from "../components/LoadingSkeleton";
import API from "../services/api";
import { FaRoute, FaClock, FaRupeeSign, FaMapMarkerAlt } from "react-icons/fa";

export default function RoutesPage() {
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get("/routes")
      .then((res) => setRoutes(res.data.routes || []))
      .catch(() => setRoutes([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary-50/30 via-white to-white overflow-x-hidden">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Explore Routes</h1>
          <p className="text-gray-500 mt-2">Browse all available bus routes</p>
        </motion.div>

        {loading ? (
          <LoadingSkeleton count={4} />
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {routes.map((route, i) => (
              <motion.div
                key={route._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                whileHover={{ y: -4 }}
                className="glass-card p-6"
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <span className="text-xs font-semibold text-primary-600 bg-primary-50 px-2 py-1 rounded-lg">{route.routeNumber}</span>
                    <h3 className="font-bold text-lg text-gray-900 mt-2">{route.routeName}</h3>
                  </div>
                  <FaRoute className="text-2xl text-primary-400" />
                </div>

                <div className="flex items-center gap-2 text-sm text-gray-600 mb-3">
                  <FaMapMarkerAlt className="text-green-500 shrink-0" />
                  <span>{route.source}</span>
                  <span className="text-gray-300">→</span>
                  <span>{route.destination}</span>
                </div>

                <div className="grid grid-cols-3 gap-3 text-sm">
                  <div className="bg-gray-50 rounded-lg p-2 text-center">
                    <FaClock className="text-primary-500 mx-auto mb-1" />
                    <p className="font-semibold">{route.estimatedTime} min</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-2 text-center">
                    <FaRoute className="text-primary-500 mx-auto mb-1" />
                    <p className="font-semibold">{route.distance} km</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-2 text-center">
                    <FaRupeeSign className="text-primary-500 mx-auto mb-1" />
                    <p className="font-semibold">₹{route.fare}</p>
                  </div>
                </div>

                <p className="text-xs text-gray-500 mt-3">{route.stops?.length || 0} stops</p>

                <Link to="/search" className="btn-gradient w-full text-sm mt-4 text-center block !py-2.5">
                  Search Buses
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}
