import { useSelector } from "react-redux";
import { Navigate, useLocation } from "react-router-dom";

const ProtectedRoute = ({ children, roles }) => {
  const { user, token } = useSelector((s) => s.auth);
  const location = useLocation();

  if (!token || !user) {
    const loginMap = {
      "/admin": "/admin/login",
      "/driver": "/driver/login",
      "/passenger": "/passenger/login",
    };
    const prefix = Object.keys(loginMap).find((p) => location.pathname.startsWith(p));
    return <Navigate to={loginMap[prefix] || "/passenger/login"} state={{ from: location }} replace />;
  }

  if (roles && !roles.includes(user.role)) {
    const redirectMap = {
      admin: "/admin/dashboard",
      driver: "/driver/dashboard",
      passenger: "/passenger/dashboard",
    };
    return <Navigate to={redirectMap[user.role] || "/"} replace />;
  }

  return children;
};

export default ProtectedRoute;
