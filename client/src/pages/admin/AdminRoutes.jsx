import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import DashboardLayout from "../../layouts/DashboardLayout";
import API from "../../services/api";
import { FaPlus, FaEdit, FaTrash } from "react-icons/fa";

export default function AdminRoutes() {
  const [routes, setRoutes] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const { register, handleSubmit, reset, setValue } = useForm();

  const load = () => API.get("/routes").then((r) => setRoutes(r.data.routes || []));
  useEffect(() => { load(); }, []);

  const onSubmit = async (data) => {
    try {
      const payload = { ...data, distance: parseFloat(data.distance), estimatedTime: parseInt(data.estimatedTime, 10), fare: parseFloat(data.fare) };
      if (editing) {
        await API.put(`/routes/${editing}`, payload);
        toast.success("Route updated");
      } else {
        await API.post("/routes", payload);
        toast.success("Route created");
      }
      setShowForm(false);
      setEditing(null);
      reset();
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed");
    }
  };

  const edit = (r) => {
    setEditing(r._id);
    setShowForm(true);
    ["routeNumber", "routeName", "source", "destination", "distance", "estimatedTime", "fare"].forEach((k) => setValue(k, r[k]));
  };

  const remove = async (id) => {
    if (!confirm("Delete route?")) return;
    await API.delete(`/routes/${id}`);
    toast.success("Deleted");
    load();
  };

  return (
    <DashboardLayout title="Route Management" role="admin">
      <div className="flex justify-between mb-6">
        <p className="text-sm text-gray-500">{routes.length} routes</p>
        <button onClick={() => { setShowForm(true); setEditing(null); reset(); }} className="btn-gradient flex items-center gap-2 text-sm !py-2"><FaPlus /> Add Route</button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit(onSubmit)} className="glass-card p-6 mb-6 grid sm:grid-cols-2 gap-4">
          <input {...register("routeNumber", { required: true })} className="input-field" placeholder="Route Number" />
          <input {...register("routeName", { required: true })} className="input-field" placeholder="Route Name" />
          <input {...register("source", { required: true })} className="input-field" placeholder="Start" />
          <input {...register("destination", { required: true })} className="input-field" placeholder="End" />
          <input {...register("distance")} type="number" className="input-field" placeholder="Distance (km)" />
          <input {...register("estimatedTime")} type="number" className="input-field" placeholder="Est. Time (min)" />
          <input {...register("fare")} type="number" className="input-field" placeholder="Fare (₹)" />
          <div className="sm:col-span-2 flex gap-3">
            <button type="submit" className="btn-gradient">{editing ? "Update" : "Create"}</button>
            <button type="button" onClick={() => setShowForm(false)} className="px-6 py-3 rounded-xl border">Cancel</button>
          </div>
        </form>
      )}

      <div className="grid md:grid-cols-2 gap-4">
        {routes.map((r) => (
          <div key={r._id} className="glass-card p-5">
            <div className="flex justify-between items-start mb-3">
              <div>
                <span className="text-xs font-semibold text-primary-600 bg-primary-50 px-2 py-1 rounded">{r.routeNumber}</span>
                <h3 className="font-bold mt-2">{r.routeName}</h3>
                <p className="text-sm text-gray-500">{r.source} → {r.destination}</p>
              </div>
              <div className="flex gap-1">
                <button onClick={() => edit(r)} className="p-2 text-blue-600"><FaEdit /></button>
                <button onClick={() => remove(r._id)} className="p-2 text-red-600"><FaTrash /></button>
              </div>
            </div>
            <div className="flex gap-4 text-xs text-gray-500">
              <span>{r.distance} km</span>
              <span>{r.estimatedTime} min</span>
              <span>₹{r.fare}</span>
              <span>{r.stops?.length || 0} stops</span>
            </div>
          </div>
        ))}
      </div>
    </DashboardLayout>
  );
}
