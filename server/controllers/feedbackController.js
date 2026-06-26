const Feedback = require("../models/Feedback");
const Bus = require("../models/Bus");
const Driver = require("../models/Driver");

exports.createFeedback = async (req, res) => {
  try {
    const feedback = await Feedback.create({ ...req.body, userId: req.user._id });
    if (req.body.busId) {
      const avg = await Feedback.aggregate([
        { $match: { busId: feedback.busId } },
        { $group: { _id: "$busId", avgRating: { $avg: "$rating" } } },
      ]);
      if (avg[0]) await Bus.findByIdAndUpdate(feedback.busId, { rating: Math.round(avg[0].avgRating * 10) / 10 });
    }
    if (req.body.driverId) {
      const avg = await Feedback.aggregate([
        { $match: { driverId: feedback.driverId } },
        { $group: { _id: "$driverId", avgRating: { $avg: "$rating" } } },
      ]);
      if (avg[0]) await Driver.findByIdAndUpdate(feedback.driverId, { rating: Math.round(avg[0].avgRating * 10) / 10 });
    }
    res.status(201).json({ success: true, feedback });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getFeedback = async (req, res) => {
  try {
    const feedback = await Feedback.find()
      .populate("userId", "name")
      .populate("busId", "busNumber")
      .populate("driverId", "name")
      .sort({ createdAt: -1 });
    res.json({ success: true, feedback });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.deleteFeedback = async (req, res) => {
  try {
    await Feedback.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "Feedback deleted" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
