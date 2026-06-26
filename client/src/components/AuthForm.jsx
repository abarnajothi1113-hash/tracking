import { useForm } from "react-hook-form";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { loginUser } from "../redux/authSlice";
import toast from "react-hot-toast";
import API from "../services/api";
import { FaBus, FaEye, FaEyeSlash } from "react-icons/fa";

export default function AuthForm({ role, title, subtitle, useDriverId = false }) {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const dispatch = useDispatch();
  const { loading } = useSelector((s) => s.auth);
  const [showPass, setShowPass] = useState(false);
  const [showForgot, setShowForgot] = useState(false);
  const [otpStep, setOtpStep] = useState(false);
  const [resetEmail, setResetEmail] = useState("");

  const onSubmit = async (data) => {
    try {
      const credentials = useDriverId
        ? { driverId: data.driverId, password: data.password }
        : { email: data.email, password: data.password };
      const result = await dispatch(loginUser(credentials)).unwrap();
      toast.success("Login successful!");
      const routes = { admin: "/admin/dashboard", driver: "/driver/dashboard", passenger: "/passenger/dashboard" };
      if (result.user.role === role) {
        window.location.href = routes[role];
      } else {
        toast.error(`Please use the ${result.user.role} portal`);
      }
    } catch (err) {
      toast.error(err || "Login failed");
    }
  };

  const handleForgot = async (data) => {
    try {
      await API.post("/auth/forgot-password", useDriverId ? { driverId: data.driverId } : { email: data.email });
      setResetEmail(useDriverId ? data.driverId : data.email);
      setOtpStep(true);
      toast.success("OTP sent!");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to send OTP");
    }
  };

  const handleReset = async (data) => {
    try {
      const payload = useDriverId
        ? { driverId: resetEmail, otp: data.otp, newPassword: data.newPassword }
        : { email: resetEmail, otp: data.otp, newPassword: data.newPassword };
      await API.post("/auth/reset-password", payload);
      toast.success("Password reset successful!");
      setShowForgot(false);
      setOtpStep(false);
    } catch (err) {
      toast.error(err.response?.data?.message || "Reset failed");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 via-white to-indigo-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-card w-full max-w-md p-8"
      >
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-indigo-600 flex items-center justify-center mx-auto mb-4">
            <FaBus className="text-white text-2xl" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
          <p className="text-gray-500 text-sm mt-1">{subtitle}</p>
        </div>

        {!showForgot ? (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {useDriverId ? (
              <div>
                <label className="text-sm font-medium text-gray-700">Driver ID</label>
                <input {...register("driverId", { required: true })} className="input-field mt-1" placeholder="e.g. abishek0204" />
              </div>
            ) : (
              <div>
                <label className="text-sm font-medium text-gray-700">Email</label>
                <input {...register("email", { required: true })} type="email" className="input-field mt-1" placeholder="you@email.com" />
              </div>
            )}
            <div>
              <label className="text-sm font-medium text-gray-700">Password</label>
              <div className="relative mt-1">
                <input {...register("password", { required: true })} type={showPass ? "text" : "password"} className="input-field pr-10" />
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                  {showPass ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>
            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 text-gray-600">
                <input type="checkbox" className="rounded" /> Remember me
              </label>
              <button type="button" onClick={() => setShowForgot(true)} className="text-primary-600 hover:text-primary-700 font-medium">
                Forgot Password?
              </button>
            </div>
            <button type="submit" disabled={loading} className="btn-gradient w-full">
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleSubmit(otpStep ? handleReset : handleForgot)} className="space-y-4">
            {!otpStep ? (
              useDriverId ? (
                <input {...register("driverId", { required: true })} className="input-field" placeholder="Driver ID" />
              ) : (
                <input {...register("email", { required: true })} type="email" className="input-field" placeholder="Email" />
              )
            ) : (
              <>
                <input {...register("otp", { required: true })} className="input-field" placeholder="Enter OTP" />
                <input {...register("newPassword", { required: true, minLength: 6 })} type="password" className="input-field" placeholder="New Password" />
              </>
            )}
            <button type="submit" className="btn-gradient w-full">{otpStep ? "Reset Password" : "Send OTP"}</button>
            <button type="button" onClick={() => { setShowForgot(false); setOtpStep(false); }} className="w-full text-sm text-gray-500">Back to Login</button>
          </form>
        )}

        <p className="text-center text-sm text-gray-500 mt-6">
          <Link to="/" className="text-primary-600 hover:underline">← Back to Home</Link>
        </p>
      </motion.div>
    </div>
  );
}
