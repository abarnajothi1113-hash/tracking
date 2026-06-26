const mongoose = require("mongoose");

const routeSchema = new mongoose.Schema(
  {
    routeNumber: { type: String, required: true, unique: true },
    routeName: { type: String, required: true },
    source: { type: String, required: true },
    destination: { type: String, required: true },
    stops: [
      {
        stopId: { type: mongoose.Schema.Types.ObjectId, ref: "Stop" },
        name: String,
        latitude: Number,
        longitude: Number,
        arrivalTime: String,
        sequence: Number,
      },
    ],
    distance: { type: Number, default: 0 },
    estimatedTime: { type: Number, default: 60 },
    fare: { type: Number, default: 50 },
    polyline: [{ latitude: Number, longitude: Number }],
    status: { type: String, enum: ["active", "inactive"], default: "active" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Route", routeSchema);
