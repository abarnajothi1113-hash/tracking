const initSocket = (io) => {
  io.on("connection", (socket) => {
    console.log("Client Connected:", socket.id);

    socket.on("joinBusRoom", (busId) => {
      socket.join(`bus-${busId}`);
      console.log(`Socket ${socket.id} joined bus-${busId}`);
    });

    socket.on("leaveBusRoom", (busId) => {
      socket.leave(`bus-${busId}`);
    });

    socket.on("joinRole", (role) => {
      socket.join(`role-${role}`);
    });

    socket.on("driverLocation", async (data) => {
      const { busId, latitude, longitude, speed, heading } = data;
      io.emit("busLocationUpdated", {
        busId,
        latitude,
        longitude,
        speed: speed || 0,
        heading: heading || 0,
        timestamp: Date.now(),
      });
      io.to(`bus-${busId}`).emit("busLocationUpdated", data);
    });

    socket.on("disconnect", () => {
      console.log("Client Disconnected:", socket.id);
    });
  });
};

module.exports = initSocket;
