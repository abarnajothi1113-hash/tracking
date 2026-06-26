import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { FaBus, FaTwitter, FaFacebook, FaInstagram, FaLinkedin } from "react-icons/fa";

export default function Footer() {
  return (
    <footer className="bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-950 border-t border-gray-100 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-indigo-600 flex items-center justify-center text-white">
                <FaBus />
              </div>
              <span className="font-bold text-xl text-primary-700">SmartBus</span>
            </div>
            <p className="text-gray-500 text-sm leading-relaxed">
              Real-time bus tracking with AI-powered ETA predictions. Travel smarter, arrive on time.
            </p>
          </div>
          <div>
            <h4 className="font-semibold mb-4 text-gray-800 dark:text-gray-200">Quick Links</h4>
            <ul className="space-y-2 text-sm text-gray-500">
              {["Home", "Routes", "Live Tracking", "About", "Contact"].map((item) => (
                <li key={item}>
                  <Link to={item === "Home" ? "/" : `/${item.toLowerCase().replace(" ", "-")}`} className="hover:text-primary-600 transition-colors">
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4 text-gray-800 dark:text-gray-200">Portals</h4>
            <ul className="space-y-2 text-sm text-gray-500">
              <li><Link to="/driver/login" className="hover:text-primary-600">Driver Portal</Link></li>
              <li><Link to="/passenger/login" className="hover:text-primary-600">Passenger Portal</Link></li>
              <li><Link to="/admin/login" className="hover:text-primary-600">Admin Portal</Link></li>
              <li><Link to="/search" className="hover:text-primary-600">Search Buses</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4 text-gray-800 dark:text-gray-200">Connect</h4>
            <div className="flex gap-3">
              {[FaTwitter, FaFacebook, FaInstagram, FaLinkedin].map((Icon, i) => (
                <a key={i} href="#" className="w-10 h-10 rounded-xl bg-primary-50 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 hover:bg-primary-100 transition-colors">
                  <Icon />
                </a>
              ))}
            </div>
          </div>
        </div>
        <div className="border-t border-gray-200 dark:border-gray-800 mt-12 pt-8 text-center text-sm text-gray-400">
          © {new Date().getFullYear()} SmartBus. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
