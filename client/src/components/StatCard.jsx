import { motion } from "framer-motion";

export default function StatCard({ icon: Icon, label, value, color = "primary", delay = 0 }) {
  const colors = {
    primary: "from-primary-500 to-indigo-600",
    green: "from-emerald-500 to-teal-600",
    blue: "from-blue-500 to-cyan-600",
    orange: "from-orange-500 to-amber-600",
    purple: "from-purple-500 to-pink-600",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="glass-card p-5 sm:p-6 hover:shadow-2xl transition-all duration-300"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">{label}</p>
          <p className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">{value}</p>
        </div>
        {Icon && (
          <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${colors[color]} flex items-center justify-center shadow-lg`}>
            <Icon className="text-white text-lg" />
          </div>
        )}
      </div>
    </motion.div>
  );
}
