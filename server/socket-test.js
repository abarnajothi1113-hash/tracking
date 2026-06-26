const io = require("socket.io-client");

const socket = io("http://localhost:5000");

socket.on("connect", () => {
  console.log("Connected:", socket.id);
});

// Location Updates
socket.on("busLocationUpdated", (data) => {
  console.log("🚌 Live Bus Update:", data);
});

// Notifications
socket.on("notification", (data) => {
  console.log("🔔 Notification Received:", data);
});