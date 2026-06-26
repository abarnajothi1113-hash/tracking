import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import DashboardLayout from "../../layouts/DashboardLayout";
import API from "../../services/api";
import { FaPlus, FaTrash } from "react-icons/fa";

export default function AdminSchedules() {
  const [schedules, setSchedules] = useState([]);
  const [buses, setBuses] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const { register, handleSubmit, reset } = useForm();

  const load = async () => {
    const [s, b, r] = await Promise.all([API.get("/schedules"), API.get("/buses"), API.get("/routes")]);
    setSchedules(s.data.schedules || []);
    setBuses(b.data.buses || []);
    setRoutes(r.data.routes || []);
  };
  useEffect(() => { load(); }, []);

  const onSubmit = async (data) => {
    try {
      await API.post("/schedules", data);
      toast.success("Schedule created");
      setShowForm(false);
      reset();
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed");
    }
  };

  const remove = async (id) => {
    if (!confirm("Delete schedule?")) return;
    await API.delete(`/schedules/${id}`);
    toast.success("Deleted");
    load();
  };

  return (
    <DashboardLayout title="Schedules" role="admin">
      <div className="flex justify-between mb-6">
        <p className="text-sm text-gray-500">{schedules.length} schedules</p>
        <button onClick={() => setShowForm(true)} className="btn-gradient flex items-center gap-2 text-sm !py-2"><FaPlus /> Add Schedule</button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit(onSubmit)} className="glass-card p-6 mb-6 grid sm:grid-cols-2 gap-4">
          <select {...register("busId", { required: true })} className="input-field">
            <option value="">Select Bus</option>
            {buses.map((b) => <option key={b._id} value={b._id}>{b.busNumber}</option>)}
          </select>
          <select {...register("routeId", { required: true })} className="input-field">
            <option value="">Select Route</option>
            {routes.map((r) => <option key={r._id} value={r._id}>{r.routeName}</option>)}
          </select>
          <input {...register("departureTime", { required: true })} type="time" className="input-field" />
          <input {...register("arrivalTime", { required: true })} type="time" className="input-field" />
          <select {...register("days")} className="input-field">
            {["Daily", "Weekdays", "Weekends"].map((d) => <option key={d}>{d}</option>)}
          </select>
          <div className="sm:col-span-2 flex gap-3">
            <button type="submit" className="btn-gradient">Create</button>
            <button type="button" onClick={() => setShowForm(false)} className="px-6 py-3 rounded-xl border">Cancel</button>
          </div>
        </form>
      )}

      <div className="glass-card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50"><tr>{["Bus", "Route", "Departure", "Arrival", "Days", "Actions"].map((h) => <th key={h} className="text-left p-4 font-semibold">{h}</th>)}</tr></thead>
          <tbody>
            {schedules.map((s) => (
              <tr key={s._id} className="border-t">
                <td className="p-4">{s.busId?.busNumber || "—"}</td>
                <td className="p-4">{s.routeId?.routeName || "—"}</td>
                <td className="p-4">{s.departureTime}</td>
                <td className="p-4">{s.arrivalTime}</td>
                <td className="p-4">{s.days || "Daily"}</td>
                <td className="p-4"><button onClick={() => remove(s._id)} className="p-2 text-red-600"><FaTrash /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DashboardLayout>
  );
}
