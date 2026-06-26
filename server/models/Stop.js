const mongoose = require("mongoose");

const stopSchema = new mongoose.Schema(
  {
    stopName: { type: String, required: true },
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },
    arrivalTime: { type: String, default: "" },
    city: { type: String, default: "" },
    status: { type: String, enum: ["active", "inactive"], default: "active" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Stop", stopSchema);
