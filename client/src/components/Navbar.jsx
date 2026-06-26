import { motion } from "framer-motion";
import { Link, useLocation } from "react-router-dom";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { HiMenu, HiX, HiMoon, HiSun } from "react-icons/hi";
import { toggleTheme } from "../redux/themeSlice";

const navLinks = [
  { to: "/", label: "Home" },
  { to: "/routes", label: "Routes" },
  { to: "/live-tracking", label: "Live Tracking" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const dispatch = useDispatch();
  const { mode } = useSelector((s) => s.theme);

  return (
    <motion.nav
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="sticky top-0 z-50 glass-card mx-4 mt-4 px-6 py-4 flex items-center justify-between"
    >
      <Link to="/" className="flex items-center gap-2">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-indigo-600 flex items-center justify-center text-white font-bold text-lg">
          S
        </div>
        <span className="font-bold text-xl bg-gradient-to-r from-primary-600 to-indigo-600 bg-clip-text text-transparent">
          SmartBus
        </span>
      </Link>

      <div className="hidden lg:flex items-center gap-8">
        {navLinks.map((link) => (
          <Link
            key={link.to}
            to={link.to}
            className={`text-sm font-medium transition-colors hover:text-primary-600 ${
              location.pathname === link.to ? "text-primary-600" : "text-gray-600"
            }`}
          >
            {link.label}
          </Link>
        ))}
      </div>

      <div className="hidden lg:flex items-center gap-3">
        <button
          onClick={() => dispatch(toggleTheme())}
          className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          aria-label="Toggle theme"
        >
          {mode === "dark" ? <HiSun className="text-yellow-400 w-5 h-5" /> : <HiMoon className="text-gray-600 w-5 h-5" />}
        </button>
        <Link to="/driver/login" className="text-sm font-medium text-gray-600 hover:text-primary-600 px-3 py-2">
          Driver Login
        </Link>
        <Link to="/passenger/login" className="text-sm font-medium text-gray-600 hover:text-primary-600 px-3 py-2">
          Passenger Login
        </Link>
        <Link to="/admin/login" className="text-sm font-medium text-gray-600 hover:text-primary-600 px-3 py-2">
          Admin Login
        </Link>
        <Link to="/register" className="btn-gradient text-sm !py-2 !px-5">
          Sign Up
        </Link>
      </div>

      <button className="lg:hidden p-2" onClick={() => setOpen(!open)}>
        {open ? <HiX className="w-6 h-6" /> : <HiMenu className="w-6 h-6" />}
      </button>

      {open && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute top-full left-0 right-0 mt-2 mx-4 glass-card p-4 lg:hidden flex flex-col gap-2"
        >
          {navLinks.map((link) => (
            <Link key={link.to} to={link.to} onClick={() => setOpen(false)} className="py-2 px-3 rounded-lg hover:bg-primary-50 text-gray-700">
              {link.label}
            </Link>
          ))}
          <hr className="border-gray-200" />
          <Link to="/driver/login" onClick={() => setOpen(false)} className="py-2 px-3">Driver Login</Link>
          <Link to="/passenger/login" onClick={() => setOpen(false)} className="py-2 px-3">Passenger Login</Link>
          <Link to="/admin/login" onClick={() => setOpen(false)} className="py-2 px-3">Admin Login</Link>
          <Link to="/register" onClick={() => setOpen(false)} className="btn-gradient text-center">Sign Up</Link>
        </motion.div>
      )}
    </motion.nav>
  );
}
