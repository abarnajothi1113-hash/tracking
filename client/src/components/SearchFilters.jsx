import { motion, AnimatePresence } from "framer-motion";
import { FaExchangeAlt } from "react-icons/fa";

const BUS_TYPES = ["AC", "Non-AC", "Electric", "Mini", "Luxury"];
const SORT_OPTIONS = [
  { value: "eta", label: "ETA" },
  { value: "fastest", label: "Fastest" },
  { value: "cheapest", label: "Cheapest" },
  { value: "nearest", label: "Nearest" },
  { value: "rating", label: "Highest Rating" },
  { value: "newest", label: "Newest" },
];

export default function SearchFilters({ filters, setFilters, onSearch, stats, mobileOpen, setMobileOpen }) {
  const update = (key, value) => setFilters((f) => ({ ...f, [key]: value }));
  const toggleAmenity = (key) => update(key, !filters[key]);

  const FilterPanel = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Operator</h3>
        <input
          className="input-field text-sm"
          placeholder="e.g. SmartBus"
          value={filters.operator}
          onChange={(e) => update("operator", e.target.value)}
        />
      </div>

      <div>
        <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Bus Type</h3>
        <div className="flex flex-wrap gap-2">
          {BUS_TYPES.map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => update("busType", filters.busType === type ? "" : type)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                filters.busType === type
                  ? "bg-primary-600 text-white shadow-md"
                  : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-primary-50"
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Price (₹)</h3>
        <div className="flex gap-2">
          <input type="number" className="input-field text-sm" placeholder="Min" value={filters.minPrice} onChange={(e) => update("minPrice", e.target.value)} />
          <input type="number" className="input-field text-sm" placeholder="Max" value={filters.maxPrice} onChange={(e) => update("maxPrice", e.target.value)} />
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Minimum Rating</h3>
        <input type="range" min="0" max="5" step="0.5" value={filters.minRating || 0} onChange={(e) => update("minRating", e.target.value)} className="w-full accent-primary-600" />
        <p className="text-xs text-gray-500 mt-1">{filters.minRating || 0}+ stars</p>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Departure / Arrival</h3>
        <div className="space-y-2">
          <input type="time" className="input-field text-sm" value={filters.departureTime} onChange={(e) => update("departureTime", e.target.value)} />
          <input type="time" className="input-field text-sm" value={filters.arrivalTime} onChange={(e) => update("arrivalTime", e.target.value)} />
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Amenities</h3>
        <div className="space-y-2">
          {[
            { key: "liveOnly", label: "Live Only" },
            { key: "wheelchair", label: "Wheelchair" },
            { key: "wifi", label: "WiFi" },
            { key: "charging", label: "Charging" },
            { key: "womenFriendly", label: "Women Friendly" },
          ].map(({ key, label }) => (
            <label key={key} className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300 cursor-pointer">
              <input type="checkbox" checked={!!filters[key]} onChange={() => toggleAmenity(key)} className="rounded accent-primary-600" />
              {label}
            </label>
          ))}
        </div>
      </div>

      <button type="button" onClick={onSearch} className="btn-gradient w-full text-sm">
        Apply Filters
      </button>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-72 shrink-0">
        <div className="glass-card p-5 sticky top-24">
          <h2 className="font-bold text-gray-900 dark:text-white mb-4">Filters</h2>
          {stats && (
            <div className="grid grid-cols-2 gap-2 mb-5 text-xs">
              <div className="bg-primary-50 dark:bg-primary-900/30 rounded-lg p-2 text-center">
                <p className="font-bold text-primary-700">{stats.total}</p>
                <p className="text-gray-500">Total</p>
              </div>
              <div className="bg-green-50 dark:bg-green-900/30 rounded-lg p-2 text-center">
                <p className="font-bold text-green-700">{stats.active}</p>
                <p className="text-gray-500">Active</p>
              </div>
              <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-2 text-center">
                <p className="font-bold">{stats.inactive}</p>
                <p className="text-gray-500">Inactive</p>
              </div>
              <div className="bg-red-50 dark:bg-red-900/30 rounded-lg p-2 text-center">
                <p className="font-bold text-red-600">{stats.cancelled}</p>
                <p className="text-gray-500">Cancelled</p>
              </div>
            </div>
          )}
          <FilterPanel />
        </div>
      </aside>

      {/* Mobile filter drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="lg:hidden fixed inset-0 z-50 bg-black/40"
            onClick={() => setMobileOpen(false)}
          >
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              className="w-80 max-w-[85vw] h-full bg-white dark:bg-gray-900 p-5 overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-4">
                <h2 className="font-bold">Filters</h2>
                <button onClick={() => setMobileOpen(false)} className="text-gray-500">✕</button>
              </div>
              <FilterPanel />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export { SORT_OPTIONS };

export function SearchBar({ from, to, date, setFrom, setTo, setDate, onSearch, onSwap }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card p-4 sm:p-6"
    >
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
        <div className="flex-1">
          <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">From</label>
          <input className="input-field mt-1" placeholder="Source station" value={from} onChange={(e) => setFrom(e.target.value)} />
        </div>
        <button
          type="button"
          onClick={onSwap}
          className="self-center p-2.5 rounded-full bg-primary-100 text-primary-600 hover:bg-primary-200 transition-colors shrink-0"
          aria-label="Swap"
        >
          <FaExchangeAlt />
        </button>
        <div className="flex-1">
          <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">To</label>
          <input className="input-field mt-1" placeholder="Destination" value={to} onChange={(e) => setTo(e.target.value)} />
        </div>
        <div className="sm:w-40">
          <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Journey Date</label>
          <input type="date" className="input-field mt-1" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
        <button type="button" onClick={onSearch} className="btn-gradient sm:w-auto w-full">
          Search Bus
        </button>
      </div>
    </motion.div>
  );
}
