import { Link, NavLink, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../redux/authSlice";
import { toggleTheme } from "../redux/themeSlice";
import { HiMoon, HiSun } from "react-icons/hi";

export default function DashboardLayout({ children, title, role }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((s) => s.auth);
  const { mode } = useSelector((s) => s.theme);

  const handleLogout = () => {
    dispatch(logout());
    navigate(`/${role}/login`);
  };

  const sidebarLinks = {
    admin: [
      { to: "/admin/dashboard", label: "Dashboard" },
      { to: "/admin/buses", label: "Buses" },
      { to: "/admin/drivers", label: "Drivers" },
      { to: "/admin/routes", label: "Routes" },
      { to: "/admin/stops", label: "Stops" },
      { to: "/admin/schedules", label: "Schedules" },
      { to: "/admin/complaints", label: "Complaints" },
      { to: "/admin/payments", label: "Payments" },
    ],
    driver: [
      { to: "/driver/dashboard", label: "Dashboard" },
      { to: "/live-tracking", label: "Live Map" },
    ],
    passenger: [
      { to: "/passenger/dashboard", label: "Dashboard" },
      { to: "/search", label: "Search Buses" },
      { to: "/live-tracking", label: "Live Tracking" },
    ],
  };

  const links = sidebarLinks[role] || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50/50 via-white to-indigo-50/30 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
      <div className="flex">
        <aside className="hidden lg:flex flex-col w-64 min-h-screen glass-card rounded-none border-r border-gray-100 p-6">
          <div className="flex items-center gap-2 mb-8">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-indigo-600 flex items-center justify-center text-white font-bold">S</div>
            <span className="font-bold text-lg text-primary-700">SmartBus</span>
          </div>
          <nav className="flex-1 space-y-1">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `block px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    isActive ? "bg-primary-100 text-primary-700" : "text-gray-600 hover:bg-primary-50 hover:text-primary-700"
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
          <button onClick={handleLogout} className="mt-auto text-sm text-red-500 hover:text-red-600 font-medium px-4 py-2">
            Logout
          </button>
        </aside>

        <main className="flex-1 min-w-0">
          <header className="glass-card rounded-none border-b border-gray-100 px-6 py-4 flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">{title}</h1>
              <p className="text-sm text-gray-500">Welcome, {user?.name}</p>
            </div>
            <div className="flex items-center gap-3">
              <button onClick={() => dispatch(toggleTheme())} className="p-2 rounded-lg hover:bg-gray-100">
                {mode === "dark" ? <HiSun className="w-5 h-5 text-yellow-400" /> : <HiMoon className="w-5 h-5" />}
              </button>
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-400 to-indigo-500 flex items-center justify-center text-white text-sm font-bold">
                {user?.name?.[0]?.toUpperCase()}
              </div>
            </div>
          </header>
          <div className="p-4 sm:p-6 lg:p-8">{children}</div>
        </main>
      </div>
    </div>
  );
}
