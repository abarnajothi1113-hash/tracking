const http = require("http");
const { Server } = require("socket.io");
const dotenv = require("dotenv");

dotenv.config();

const connectDB = require("./config/db");
const initSocket = require("./socket");
const { seedDemoDrivers, seedDemoData } = require("./utils/seedData");

const app = require("./app");
const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: process.env.CLIENT_URL || "*", methods: ["GET", "POST"] },
});

initSocket(io);
app.set("io", io);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();
  try {
    await seedDemoDrivers();
    await seedDemoData();
  } catch (err) {
    console.error("Seeding error:", err.message);
  }
  server.listen(PORT, () => {
    console.log(`🚀 SmartBus Server running on port ${PORT}`);
  });
};

startServer();
