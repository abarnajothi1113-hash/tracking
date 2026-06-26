const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const mongoSanitize = require("express-mongo-sanitize");
const path = require("path");
const { apiLimiter } = require("./middleware/rateLimiter");
const errorHandler = require("./middleware/errorHandler");

const app = express();

app.use(express.json({ limit: "10mb" }));
app.use(cors({ origin: process.env.CLIENT_URL || "*", credentials: true }));
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(morgan("dev"));
app.use(mongoSanitize());
app.use(apiLimiter);
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.get("/api/health", (_req, res) => {
  res.json({ success: true, message: "SmartBus API is running" });
});

app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/buses", require("./routes/busRoutes"));
app.use("/api/drivers", require("./routes/driverRoutes"));
app.use("/api/routes", require("./routes/routeRoutes"));
app.use("/api/stops", require("./routes/stopRoutes"));
app.use("/api/schedules", require("./routes/scheduleRoutes"));
app.use("/api/locations", require("./routes/locationRoutes"));
app.use("/api/search", require("./routes/searchRoutes"));
app.use("/api/journeys", require("./routes/journeyRoutes"));
app.use("/api/notifications", require("./routes/notificationRoutes"));
app.use("/api/analytics", require("./routes/analyticsRoutes"));
app.use("/api/eta", require("./routes/etaRoutes"));
app.use("/api/passengers", require("./routes/passengerRoutes"));
app.use("/api/complaints", require("./routes/complaintRoutes"));
app.use("/api/feedback", require("./routes/feedbackRoutes"));
app.use("/api/payments", require("./routes/paymentRoutes"));

app.use(errorHandler);

module.exports = app;
