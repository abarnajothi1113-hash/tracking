import { useForm } from "react-hook-form";
import { motion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { registerUser } from "../redux/authSlice";
import toast from "react-hot-toast";
import { FaBus } from "react-icons/fa";
import Navbar from "../components/Navbar";

export default function Register() {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading } = useSelector((s) => s.auth);

  const onSubmit = async (data) => {
    try {
      await dispatch(registerUser({ ...data, role: "passenger" })).unwrap();
      toast.success("Account created!");
      navigate("/passenger/dashboard");
    } catch (err) {
      toast.error(err || "Registration failed");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-indigo-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
      <Navbar />
      <div className="flex items-center justify-center p-4 py-12">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card w-full max-w-md p-8">
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-indigo-600 flex items-center justify-center mx-auto mb-4">
              <FaBus className="text-white text-2xl" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Create Account</h1>
            <p className="text-gray-500 text-sm mt-1">Join SmartBus as a passenger</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-700">Full Name</label>
              <input {...register("name", { required: true })} className="input-field mt-1" placeholder="Your name" />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Email</label>
              <input {...register("email", { required: true })} type="email" className="input-field mt-1" placeholder="you@email.com" />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Phone</label>
              <input {...register("phone")} className="input-field mt-1" placeholder="+91 9876543210" />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Password</label>
              <input {...register("password", { required: true, minLength: 6 })} type="password" className="input-field mt-1" placeholder="Min 6 characters" />
            </div>
            <button type="submit" disabled={loading} className="btn-gradient w-full">
              {loading ? "Creating..." : "Sign Up"}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-6">
            Already have an account?{" "}
            <Link to="/passenger/login" className="text-primary-600 hover:underline font-medium">Sign In</Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
