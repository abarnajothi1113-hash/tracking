import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import DashboardLayout from "../../layouts/DashboardLayout";
import API from "../../services/api";
import { FaPlus, FaEdit, FaTrash } from "react-icons/fa";

export default function AdminDrivers() {
  const [drivers, setDrivers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const { register, handleSubmit, reset, setValue } = useForm();

  const load = () => API.get("/drivers").then((r) => setDrivers(r.data.drivers || []));
  useEffect(() => { load(); }, []);

  const onSubmit = async (data) => {
    try {
      if (editing) {
        await API.put(`/drivers/${editing}`, data);
        toast.success("Driver updated");
      } else {
        await API.post("/drivers", data);
        toast.success("Driver created");
      }
      setShowForm(false);
      setEditing(null);
      reset();
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed");
    }
  };

  const edit = (d) => {
    setEditing(d._id);
    setShowForm(true);
    ["name", "phone", "licenseNumber", "address", "emergencyContact", "status"].forEach((k) => setValue(k, d[k]));
  };

  const remove = async (id) => {
    if (!confirm("Delete driver?")) return;
    await API.delete(`/drivers/${id}`);
    toast.success("Deleted");
    load();
  };

  return (
    <DashboardLayout title="Driver Management" role="admin">
      <div className="flex justify-between mb-6">
        <p className="text-sm text-gray-500">{drivers.length} drivers</p>
        <button onClick={() => { setShowForm(true); setEditing(null); reset(); }} className="btn-gradient flex items-center gap-2 text-sm !py-2"><FaPlus /> Add Driver</button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit(onSubmit)} className="glass-card p-6 mb-6 grid sm:grid-cols-2 gap-4">
          <input {...register("name", { required: true })} className="input-field" placeholder="Name" />
          <input {...register("phone")} className="input-field" placeholder="Phone" />
          <input {...register("licenseNumber", { required: true })} className="input-field" placeholder="License Number" />
          <input {...register("address")} className="input-field" placeholder="Address" />
          <input {...register("emergencyContact")} className="input-field" placeholder="Emergency Contact" />
          <select {...register("status")} className="input-field">
            {["active", "inactive", "on-trip", "suspended"].map((s) => <option key={s}>{s}</option>)}
          </select>
          <div className="sm:col-span-2 flex gap-3">
            <button type="submit" className="btn-gradient">{editing ? "Update" : "Create"}</button>
            <button type="button" onClick={() => setShowForm(false)} className="px-6 py-3 rounded-xl border">Cancel</button>
          </div>
        </form>
      )}

      <div className="glass-card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50"><tr>{["Name", "Phone", "License", "Status", "Actions"].map((h) => <th key={h} className="text-left p-4 font-semibold">{h}</th>)}</tr></thead>
          <tbody>
            {drivers.map((d) => (
              <tr key={d._id} className="border-t">
                <td className="p-4 font-medium">{d.name}</td>
                <td className="p-4">{d.phone}</td>
                <td className="p-4">{d.licenseNumber}</td>
                <td className="p-4 capitalize">{d.status}</td>
                <td className="p-4 flex gap-2">
                  <button onClick={() => edit(d)} className="p-2 text-blue-600"><FaEdit /></button>
                  <button onClick={() => remove(d._id)} className="p-2 text-red-600"><FaTrash /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DashboardLayout>
  );
}
