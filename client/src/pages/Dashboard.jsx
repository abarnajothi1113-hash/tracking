import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import API from "../services/api";

function Dashboard() {
  const [analytics, setAnalytics] = useState(null);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const res = await API.get("/analytics");
      setAnalytics(res.data.analytics);
    } catch (error) {
      console.log(error);
    }
  };

  if (!analytics) {
    return <h2>Loading...</h2>;
  }

  return (
    <>
      <Navbar />

      <div style={{ padding: "30px" }}>
        <h1>📊 Dashboard</h1>

        <h3>Total Buses: {analytics.totalBuses}</h3>
        <h3>Total Drivers: {analytics.totalDrivers}</h3>
        <h3>Total Routes: {analytics.totalRoutes}</h3>
        <h3>Total Stops: {analytics.totalStops}</h3>
        <h3>Total Notifications: {analytics.totalNotifications}</h3>
      </div>
    </>
  );
}

export default Dashboard;