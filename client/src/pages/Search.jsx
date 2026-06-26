import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { FaFilter, FaSort } from "react-icons/fa";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import BusCard from "../components/BusCard";
import SearchFilters, { SearchBar, SORT_OPTIONS } from "../components/SearchFilters";
import LoadingSkeleton from "../components/LoadingSkeleton";
import API from "../services/api";

const today = new Date().toISOString().split("T")[0];

export default function Search() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [date, setDate] = useState(today);
  const [buses, setBuses] = useState([]);
  const [stats, setStats] = useState({ total: 0, active: 0, inactive: 0, cancelled: 0 });
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState("eta");
  const [mobileFilters, setMobileFilters] = useState(false);
  const [filters, setFilters] = useState({
    operator: "",
    busType: "",
    minPrice: "",
    maxPrice: "",
    minRating: "",
    departureTime: "",
    arrivalTime: "",
    liveOnly: false,
    wheelchair: false,
    wifi: false,
    charging: false,
    womenFriendly: false,
  });

  const searchBuses = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (from) params.set("from", from);
      if (to) params.set("to", to);
      if (date) params.set("date", date);
      if (sort) params.set("sort", sort);
      Object.entries(filters).forEach(([k, v]) => {
        if (v === true) params.set(k, "true");
        else if (v) params.set(k, v);
      });
      const { data } = await API.get(`/search?${params}`);
      setBuses(data.buses || []);
      setStats(data.stats || { total: 0, active: 0, inactive: 0, cancelled: 0 });
    } catch {
      setBuses([]);
    } finally {
      setLoading(false);
    }
  }, [from, to, date, sort, filters]);

  useEffect(() => {
    searchBuses();
  }, [searchBuses]);

  const handleSwap = () => {
    setFrom(to);
    setTo(from);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary-50/40 via-white to-white dark:from-gray-950 dark:via-gray-900 dark:to-gray-950 overflow-x-hidden">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">Search Buses</h1>
          <p className="text-gray-500 text-sm mt-1">Find and track buses in real time</p>
        </motion.div>

        <SearchBar
          from={from}
          to={to}
          date={date}
          setFrom={setFrom}
          setTo={setTo}
          setDate={setDate}
          onSearch={searchBuses}
          onSwap={handleSwap}
        />

        <div className="flex gap-6 mt-6">
          <SearchFilters
            filters={filters}
            setFilters={setFilters}
            onSearch={searchBuses}
            stats={stats}
            mobileOpen={mobileFilters}
            setMobileOpen={setMobileFilters}
          />

          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <p className="text-sm text-gray-500">
                <span className="font-semibold text-gray-900 dark:text-white">{buses.length}</span> buses found
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setMobileFilters(true)}
                  className="lg:hidden flex items-center gap-2 px-3 py-2 rounded-xl border border-gray-200 text-sm"
                >
                  <FaFilter /> Filters
                </button>
                <div className="flex items-center gap-2">
                  <FaSort className="text-gray-400" />
                  <select
                    value={sort}
                    onChange={(e) => setSort(e.target.value)}
                    className="input-field !py-2 !px-3 text-sm w-auto"
                  >
                    {SORT_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {loading ? (
              <LoadingSkeleton count={6} />
            ) : buses.length === 0 ? (
              <div className="glass-card p-12 text-center">
                <p className="text-4xl mb-3">🚌</p>
                <p className="font-semibold text-gray-700 dark:text-gray-300">No buses found</p>
                <p className="text-sm text-gray-500 mt-1">Try adjusting your search or filters</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-2 gap-4">
                {buses.map((bus, i) => (
                  <BusCard key={bus._id} bus={bus} index={i} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
