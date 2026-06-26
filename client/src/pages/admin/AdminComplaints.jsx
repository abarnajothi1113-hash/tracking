import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import DashboardLayout from "../../layouts/DashboardLayout";
import API from "../../services/api";

export default function AdminComplaints() {
  const [complaints, setComplaints] = useState([]);

  const load = () => API.get("/complaints").then((r) => setComplaints(r.data.complaints || []));
  useEffect(() => { load(); }, []);

  const updateStatus = async (id, status) => {
    await API.put(`/complaints/${id}`, { status });
    toast.success("Status updated");
    load();
  };

  return (
    <DashboardLayout title="Complaints" role="admin">
      <div className="space-y-4">
        {complaints.length === 0 ? (
          <div className="glass-card p-12 text-center text-gray-500">No complaints</div>
        ) : (
          complaints.map((c) => (
            <div key={c._id} className="glass-card p-5">
              <div className="flex flex-wrap justify-between gap-3 mb-2">
                <h3 className="font-bold">{c.subject || "Complaint"}</h3>
                <select value={c.status} onChange={(e) => updateStatus(c._id, e.target.value)} className="input-field !py-1 !px-3 text-sm w-auto">
                  {["pending", "in-progress", "resolved", "closed"].map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
              <p className="text-sm text-gray-600">{c.message}</p>
              <p className="text-xs text-gray-400 mt-2">{new Date(c.createdAt).toLocaleString()}</p>
            </div>
          ))
        )}
      </div>
    </DashboardLayout>
  );
}
