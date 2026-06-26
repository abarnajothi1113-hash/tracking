import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, CartesianGrid,
} from "recharts";
import toast from "react-hot-toast";
import DashboardLayout from "../layouts/DashboardLayout";
import StatCard from "../components/StatCard";
import API from "../services/api";
import {
  FaUsers, FaBus, FaRoute, FaMoneyBill, FaDownload,
  FaUserTie, FaChartLine,
} from "react-icons/fa";

const PIE_COLORS = ["#7c3aed", "#3b82f6", "#10b981", "#f59e0b", "#ef4444"];

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get("/analytics/dashboard")
      .then((res) => setData(res.data.dashboard))
      .catch(() => toast.error("Failed to load dashboard"))
      .finally(() => setLoading(false));
  }, []);

  const exportFile = async (type) => {
    try {
      const res = await API.get(`/analytics/export/${type}`, { responseType: "blob" });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement("a");
      a.href = url;
      a.download = `smartbus-report.${type === "excel" ? "xlsx" : "pdf"}`;
      a.click();
      toast.success("Export downloaded!");
    } catch {
      toast.error("Export failed");
    }
  };

  if (loading) {
    return (
      <DashboardLayout title="Admin Dashboard" role="admin">
        <div className="flex items-center justify-center h-64">
          <div className="w-10 h-10 rounded-xl bg-primary-200 animate-pulse" />
        </div>
      </DashboardLayout>
    );
  }

  const d = data || {};
  const dailyData = (d.dailyTrips || []).map((t) => ({ date: t._id?.slice(5), trips: t.count }));
  const monthlyData = (d.monthlyTrips || []).map((t) => ({ month: `M${t._id}`, trips: t.count }));
  const busPie = (d.busStatus || []).map((s) => ({ name: s._id, value: s.count }));
  const driverPie = (d.driverStatus || []).map((s) => ({ name: s._id, value: s.count }));

  const manageLinks = [
    { to: "/admin/drivers", label: "Drivers", icon: FaUserTie },
    { to: "/admin/buses", label: "Buses", icon: FaBus },
    { to: "/admin/routes", label: "Routes", icon: FaRoute },
    { to: "/admin/stops", label: "Stops", icon: FaRoute },
    { to: "/admin/schedules", label: "Schedules", icon: FaChartLine },
    { to: "/admin/complaints", label: "Complaints", icon: FaUsers },
    { to: "/admin/payments", label: "Payments", icon: FaMoneyBill },
  ];

  return (
    <DashboardLayout title="Admin Dashboard" role="admin">
      <div className="flex flex-wrap gap-3 mb-6">
        <button onClick={() => exportFile("excel")} className="btn-primary flex items-center gap-2 text-sm !py-2">
          <FaDownload /> Export Excel
        </button>
        <button onClick={() => exportFile("pdf")} className="px-4 py-2 rounded-xl border border-gray-200 text-sm font-medium flex items-center gap-2 hover:bg-gray-50">
          <FaDownload /> Export PDF
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard icon={FaUsers} label="Total Users" value={d.totalUsers || 0} delay={0} />
        <StatCard icon={FaUsers} label="Passengers" value={d.passengers || 0} color="blue" delay={0.05} />
        <StatCard icon={FaUserTie} label="Drivers" value={d.drivers || 0} color="green" delay={0.1} />
        <StatCard icon={FaBus} label="Active Buses" value={d.activeBuses || 0} color="purple" delay={0.15} />
        <StatCard icon={FaBus} label="Inactive Buses" value={d.inactiveBuses || 0} color="orange" delay={0.2} />
        <StatCard icon={FaRoute} label="Total Trips" value={d.totalTrips || 0} color="blue" delay={0.25} />
        <StatCard icon={FaMoneyBill} label="Revenue" value={`₹${(d.revenue || 0).toLocaleString()}`} color="green" delay={0.3} />
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        <div className="glass-card p-6">
          <h3 className="font-bold mb-4">Daily Trips (7 days)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={dailyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="trips" fill="#7c3aed" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="glass-card p-6">
          <h3 className="font-bold mb-4">Monthly Trips</h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Line type="monotone" dataKey="trips" stroke="#3b82f6" strokeWidth={2} dot={{ fill: "#3b82f6" }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        <div className="glass-card p-6">
          <h3 className="font-bold mb-4">Bus Status</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={busPie} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70} label>
                {busPie.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="glass-card p-6">
          <h3 className="font-bold mb-4">Driver Status</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={driverPie} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70} label>
                {driverPie.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="glass-card p-6">
        <h3 className="font-bold mb-4">Manage</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {manageLinks.map(({ to, label, icon: Icon }) => (
            <Link key={to} to={to} className="flex items-center gap-3 p-4 rounded-xl bg-gray-50 dark:bg-gray-800 hover:bg-primary-50 hover:text-primary-700 transition-colors">
              <Icon className="text-primary-500" />
              <span className="font-medium text-sm">{label}</span>
            </Link>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
