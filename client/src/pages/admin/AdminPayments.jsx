import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import DashboardLayout from "../../layouts/DashboardLayout";
import API from "../../services/api";
import StatCard from "../../components/StatCard";
import { FaMoneyBill, FaCheckCircle, FaClock } from "react-icons/fa";

export default function AdminPayments() {
  const [payments, setPayments] = useState([]);

  const load = () => API.get("/payments").then((r) => setPayments(r.data.payments || []));
  useEffect(() => { load(); }, []);

  const total = payments.reduce((s, p) => s + (p.amount || 0), 0);
  const completed = payments.filter((p) => p.status === "completed").length;
  const pending = payments.filter((p) => p.status === "pending").length;

  const updateStatus = async (id, status) => {
    await API.put(`/payments/${id}`, { status });
    toast.success("Updated");
    load();
  };

  return (
    <DashboardLayout title="Payments" role="admin">
      <div className="grid grid-cols-3 gap-4 mb-6">
        <StatCard icon={FaMoneyBill} label="Total Revenue" value={`₹${total.toLocaleString()}`} />
        <StatCard icon={FaCheckCircle} label="Completed" value={completed} color="green" />
        <StatCard icon={FaClock} label="Pending" value={pending} color="orange" />
      </div>

      <div className="glass-card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50"><tr>{["User", "Amount", "Method", "Status", "Date", "Action"].map((h) => <th key={h} className="text-left p-4 font-semibold">{h}</th>)}</tr></thead>
          <tbody>
            {payments.map((p) => (
              <tr key={p._id} className="border-t">
                <td className="p-4">{p.userId?.name || p.passengerName || "—"}</td>
                <td className="p-4 font-medium">₹{p.amount}</td>
                <td className="p-4 capitalize">{p.method || "—"}</td>
                <td className="p-4 capitalize">{p.status}</td>
                <td className="p-4">{new Date(p.createdAt).toLocaleDateString()}</td>
                <td className="p-4">
                  {p.status === "pending" && (
                    <button onClick={() => updateStatus(p._id, "completed")} className="text-xs text-green-600 font-medium">Mark Paid</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DashboardLayout>
  );
}
