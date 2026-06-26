const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    journeyId: { type: mongoose.Schema.Types.ObjectId, ref: "Journey" },
    busId: { type: mongoose.Schema.Types.ObjectId, ref: "Bus" },
    amount: { type: Number, required: true },
    method: {
      type: String,
      enum: ["cash", "card", "upi", "wallet"],
      default: "upi",
    },
    status: {
      type: String,
      enum: ["pending", "completed", "failed", "refunded"],
      default: "completed",
    },
    transactionId: { type: String, default: "" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Payment", paymentSchema);
