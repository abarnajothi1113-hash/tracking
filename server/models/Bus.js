const mongoose = require("mongoose");

const busSchema = new mongoose.Schema(
  {
    busId: { type: String, required: true, unique: true, trim: true },
    busNumber: { type: String, required: true, unique: true, trim: true },
    registration: { type: String, default: "" },
    insurance: { type: String, default: "" },
    busName: { type: String, default: "" },
    busType: {
      type: String,
      enum: ["AC", "Non-AC", "Electric", "Mini", "Luxury"],
      default: "AC",
    },
    operator: { type: String, default: "SmartBus" },
    capacity: { type: Number, required: true, default: 40 },
    currentPassengers: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ["active", "inactive", "maintenance", "cancelled"],
      default: "inactive",
    },
    amenities: {
      wheelchair: { type: Boolean, default: false },
      wifi: { type: Boolean, default: false },
      charging: { type: Boolean, default: false },
      womenFriendly: { type: Boolean, default: true },
    },
    price: { type: Number, default: 50 },
    rating: { type: Number, default: 4.0, min: 0, max: 5 },
    fuelLevel: { type: Number, default: 100, min: 0, max: 100 },
    batteryLevel: { type: Number, default: 100, min: 0, max: 100 },
    driverId: { type: mongoose.Schema.Types.ObjectId, ref: "Driver", default: null },
    routeId: { type: mongoose.Schema.Types.ObjectId, ref: "Route", default: null },
    currentDepot: { type: String, default: "" },
    currentStop: { type: String, default: "" },
    departureTime: { type: String, default: "06:00" },
    arrivalTime: { type: String, default: "08:00" },
    isLive: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Bus", busSchema);
