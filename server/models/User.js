const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, trim: true, lowercase: true, sparse: true },
    driverId: { type: String, trim: true, sparse: true, unique: true },
    password: { type: String, required: true, select: false },
    phone: { type: String, trim: true },
    role: {
      type: String,
      enum: ["passenger", "driver", "admin"],
      default: "passenger",
    },
    status: {
      type: String,
      enum: ["active", "inactive", "suspended"],
      default: "active",
    },
    avatar: { type: String, default: "" },
    refreshToken: { type: String, select: false },
    resetPasswordOTP: { type: String, select: false },
    resetPasswordExpire: { type: Date, select: false },
    favorites: [{ type: mongoose.Schema.Types.ObjectId, ref: "Route" }],
    savedBuses: [{ type: mongoose.Schema.Types.ObjectId, ref: "Bus" }],
    recentSearches: [
      {
        from: String,
        to: String,
        date: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

userSchema.index({ email: 1 }, { unique: true, sparse: true });
userSchema.index({ driverId: 1 }, { unique: true, sparse: true });

module.exports = mongoose.model("User", userSchema);
