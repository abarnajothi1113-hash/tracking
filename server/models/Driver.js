const mongoose = require("mongoose");

const driverSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true },
    phone: { type: String, required: true },
    licenseNumber: { type: String, required: true, unique: true },
    address: { type: String, default: "" },
    emergencyContact: { type: String, default: "" },
    photo: { type: String, default: "" },
    status: {
      type: String,
      enum: ["active", "inactive", "on-trip", "off-duty"],
      default: "active",
    },
    assignedBus: { type: mongoose.Schema.Types.ObjectId, ref: "Bus", default: null },
    rating: { type: Number, default: 4.5, min: 0, max: 5 },
    totalTrips: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Driver", driverSchema);
