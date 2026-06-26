import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import DashboardLayout from "../../layouts/DashboardLayout";
import API from "../../services/api";
import { FaPlus, FaEdit, FaTrash } from "react-icons/fa";

export default function AdminStops() {
  const [stops, setStops] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const { register, handleSubmit, reset, setValue } = useForm();

  const load = () => API.get("/stops").then((r) => setStops(r.data.stops || []));
  useEffect(() => { load(); }, []);

  const onSubmit = async (data) => {
    try {
      const payload = { ...data, latitude: parseFloat(data.latitude), longitude: parseFloat(data.longitude) };
      if (editing) {
        await API.put(`/stops/${editing}`, payload);
        toast.success("Stop updated");
      } else {
        await API.post("/stops", payload);
        toast.success("Stop created");
      }
      setShowForm(false);
      setEditing(null);
      reset();
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed");
    }
  };

  const edit = (s) => {
    setEditing(s._id);
    setShowForm(true);
    ["stopName", "latitude", "longitude", "arrivalTime", "city"].forEach((k) => setValue(k, s[k]));
  };

  const remove = async (id) => {
    if (!confirm("Delete stop?")) return;
    await API.delete(`/stops/${id}`);
    toast.success("Deleted");
    load();
  };

  return (
    <DashboardLayout title="Bus Stops" role="admin">
      <div className="flex justify-between mb-6">
        <p className="text-sm text-gray-500">{stops.length} stops</p>
        <button onClick={() => { setShowForm(true); setEditing(null); reset(); }} className="btn-gradient flex items-center gap-2 text-sm !py-2"><FaPlus /> Add Stop</button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit(onSubmit)} className="glass-card p-6 mb-6 grid sm:grid-cols-2 gap-4">
          <input {...register("stopName", { required: true })} className="input-field" placeholder="Stop Name" />
          <input {...register("city")} className="input-field" placeholder="City" />
          <input {...register("latitude", { required: true })} type="number" step="any" className="input-field" placeholder="Latitude" />
          <input {...register("longitude", { required: true })} type="number" step="any" className="input-field" placeholder="Longitude" />
          <input {...register("arrivalTime")} type="time" className="input-field" placeholder="Arrival Time" />
          <div className="sm:col-span-2 flex gap-3">
            <button type="submit" className="btn-gradient">{editing ? "Update" : "Create"}</button>
            <button type="button" onClick={() => setShowForm(false)} className="px-6 py-3 rounded-xl border">Cancel</button>
          </div>
        </form>
      )}

      <div className="glass-card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50"><tr>{["Stop Name", "City", "Latitude", "Longitude", "Arrival", "Actions"].map((h) => <th key={h} className="text-left p-4 font-semibold">{h}</th>)}</tr></thead>
          <tbody>
            {stops.map((s) => (
              <tr key={s._id} className="border-t">
                <td className="p-4 font-medium">{s.stopName}</td>
                <td className="p-4">{s.city || "—"}</td>
                <td className="p-4">{s.latitude}</td>
                <td className="p-4">{s.longitude}</td>
                <td className="p-4">{s.arrivalTime || "—"}</td>
                <td className="p-4 flex gap-2">
                  <button onClick={() => edit(s)} className="p-2 text-blue-600"><FaEdit /></button>
                  <button onClick={() => remove(s._id)} className="p-2 text-red-600"><FaTrash /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DashboardLayout>
  );
}
