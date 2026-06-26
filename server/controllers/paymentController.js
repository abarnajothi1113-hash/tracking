const Payment = require("../models/Payment");

exports.createPayment = async (req, res) => {
  try {
    const payment = await Payment.create({ ...req.body, userId: req.user._id });
    res.status(201).json({ success: true, payment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getPayments = async (req, res) => {
  try {
    const filter = req.user.role === "admin" ? {} : { userId: req.user._id };
    const payments = await Payment.find(filter)
      .populate("userId", "name email")
      .populate("busId", "busNumber")
      .sort({ createdAt: -1 });
    const total = payments.reduce((sum, p) => sum + (p.status === "completed" ? p.amount : 0), 0);
    res.json({ success: true, payments, total });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.updatePayment = async (req, res) => {
  try {
    const payment = await Payment.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!payment) return res.status(404).json({ success: false, message: "Payment not found" });
    res.json({ success: true, payment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.deletePayment = async (req, res) => {
  try {
    await Payment.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "Payment deleted" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
