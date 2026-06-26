import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import DashboardLayout from "../../layouts/DashboardLayout";
import API from "../../services/api";
import { FaPlus, FaEdit, FaTrash } from "react-icons/fa";

export default function AdminBuses() {
  const [buses, setBuses] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const { register, handleSubmit, reset, setValue } = useForm();

  const load = async () => {
    const [bRes, dRes, rRes] = await Promise.all([
      API.get("/buses"),
      API.get("/drivers"),
      API.get("/routes"),
    ]);
    setBuses(bRes.data.buses || []);
    setDrivers(dRes.data.drivers || []);
    setRoutes(rRes.data.routes || []);
  };

  useEffect(() => { load(); }, []);

  const onSubmit = async (data) => {
    try {
      const payload = { ...data, capacity: parseInt(data.capacity, 10), price: parseFloat(data.price) || 50 };
      if (editing) {
        await API.put(`/buses/${editing}`, payload);
        toast.success("Bus updated");
      } else {
        await API.post("/buses", payload);
        toast.success("Bus created");
      }
      setShowForm(false);
      setEditing(null);
      reset();
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed");
    }
  };

  const editBus = (bus) => {
    setEditing(bus._id);
    setShowForm(true);
    Object.keys(bus).forEach((k) => setValue(k, bus[k]));
    setValue("driverId", bus.driverId?._id || "");
    setValue("routeId", bus.routeId?._id || "");
  };

  const deleteBus = async (id) => {
    if (!confirm("Delete this bus?")) return;
    await API.delete(`/buses/${id}`);
    toast.success("Deleted");
    load();
  };

  return (
    <DashboardLayout title="Bus Management" role="admin">
      <div className="flex justify-between items-center mb-6">
        <p className="text-sm text-gray-500">{buses.length} buses</p>
        <button onClick={() => { setShowForm(true); setEditing(null); reset(); }} className="btn-gradient flex items-center gap-2 text-sm !py-2">
          <FaPlus /> Add Bus
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit(onSubmit)} className="glass-card p-6 mb-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <input {...register("busId", { required: true })} className="input-field" placeholder="Bus ID" />
          <input {...register("busNumber", { required: true })} className="input-field" placeholder="Bus Number" />
          <input {...register("busName")} className="input-field" placeholder="Bus Name" />
          <input {...register("registration")} className="input-field" placeholder="Registration" />
          <input {...register("insurance")} className="input-field" placeholder="Insurance" />
          <select {...register("busType")} className="input-field">
            {["AC", "Non-AC", "Electric", "Mini", "Luxury"].map((t) => <option key={t}>{t}</option>)}
          </select>
          <input {...register("capacity", { required: true })} type="number" className="input-field" placeholder="Capacity" />
          <input {...register("price")} type="number" className="input-field" placeholder="Price" />
          <select {...register("status")} className="input-field">
            {["active", "inactive", "maintenance", "cancelled"].map((s) => <option key={s}>{s}</option>)}
          </select>
          <select {...register("driverId")} className="input-field">
            <option value="">Assign Driver</option>
            {drivers.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
          </select>
          <select {...register("routeId")} className="input-field">
            <option value="">Assign Route</option>
            {routes.map((r) => <option key={r._id} value={r._id}>{r.routeName}</option>)}
          </select>
          <div className="sm:col-span-2 lg:col-span-3 flex gap-3">
            <button type="submit" className="btn-gradient">{editing ? "Update" : "Create"}</button>
            <button type="button" onClick={() => { setShowForm(false); setEditing(null); }} className="px-6 py-3 rounded-xl border">Cancel</button>
          </div>
        </form>
      )}

      <div className="glass-card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 dark:bg-gray-800">
            <tr>
              {["Number", "Type", "Capacity", "Status", "Driver", "Actions"].map((h) => (
                <th key={h} className="text-left p-4 font-semibold text-gray-600">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {buses.map((bus) => (
              <tr key={bus._id} className="border-t border-gray-100">
                <td className="p-4 font-medium">{bus.busNumber}</td>
                <td className="p-4">{bus.busType}</td>
                <td className="p-4">{bus.capacity}</td>
                <td className="p-4"><span className="px-2 py-1 rounded-full text-xs bg-primary-100 text-primary-700 capitalize">{bus.status}</span></td>
                <td className="p-4">{bus.driverId?.name || "—"}</td>
                <td className="p-4 flex gap-2">
                  <button onClick={() => editBus(bus)} className="p-2 rounded-lg hover:bg-blue-50 text-blue-600"><FaEdit /></button>
                  <button onClick={() => deleteBus(bus._id)} className="p-2 rounded-lg hover:bg-red-50 text-red-600"><FaTrash /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DashboardLayout>
  );
}
