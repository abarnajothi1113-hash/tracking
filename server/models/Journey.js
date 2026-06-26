const mongoose = require("mongoose");

const journeySchema = new mongoose.Schema(
  {
    busId: { type: mongoose.Schema.Types.ObjectId, ref: "Bus", required: true },
    driverId: { type: mongoose.Schema.Types.ObjectId, ref: "Driver", required: true },
    routeId: { type: mongoose.Schema.Types.ObjectId, ref: "Route" },
    status: {
      type: String,
      enum: ["active", "paused", "completed", "cancelled"],
      default: "active",
    },
    startTime: { type: Date, default: Date.now },
    endTime: { type: Date },
    pausedAt: { type: Date },
    distanceCovered: { type: Number, default: 0 },
    startLocation: { latitude: Number, longitude: Number },
    endLocation: { latitude: Number, longitude: Number },
    currentStop: { type: String, default: "" },
    eta: { type: Number, default: 0 },
    emergencyTriggered: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Journey", journeySchema);
