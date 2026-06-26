import { useForm } from "react-hook-form";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { FaEnvelope, FaPhone, FaMapMarkerAlt } from "react-icons/fa";

export default function Contact() {
  const { register, handleSubmit, reset } = useForm();

  const onSubmit = (data) => {
    toast.success("Message sent! We'll get back to you soon.");
    reset();
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary-50/30 via-white to-white overflow-x-hidden">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900">Contact Us</h1>
          <p className="text-gray-500 mt-3">We'd love to hear from you</p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-8">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="glass-card p-8">
            <h2 className="text-xl font-bold mb-6">Get in Touch</h2>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <input {...register("name", { required: true })} className="input-field" placeholder="Your Name" />
              <input {...register("email", { required: true })} type="email" className="input-field" placeholder="Email" />
              <input {...register("subject")} className="input-field" placeholder="Subject" />
              <textarea {...register("message", { required: true })} rows={5} className="input-field resize-none" placeholder="Your message..." />
              <button type="submit" className="btn-gradient w-full">Send Message</button>
            </form>
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
            {[
              { icon: FaEnvelope, title: "Email", value: "support@smartbus.com" },
              { icon: FaPhone, title: "Phone", value: "+91 1800-SMART-BUS" },
              { icon: FaMapMarkerAlt, title: "Office", value: "Tech Park, Bangalore, India" },
            ].map(({ icon: Icon, title, value }) => (
              <div key={title} className="glass-card p-6 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-primary-100 flex items-center justify-center">
                  <Icon className="text-primary-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">{title}</p>
                  <p className="font-semibold text-gray-900">{value}</p>
                </div>
              </div>
            ))}
          </motion.div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
