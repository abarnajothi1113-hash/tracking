const Stop = require("../models/Stop");

exports.createStop = async (req, res) => {
  try {
    const stop = await Stop.create(req.body);
    res.status(201).json({ success: true, message: "Stop created", stop });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getStops = async (req, res) => {
  try {
    const { search, city } = req.query;
    const filter = {};
    if (city) filter.city = new RegExp(city, "i");
    if (search) filter.stopName = new RegExp(search, "i");
    const stops = await Stop.find(filter).sort({ stopName: 1 });
    res.json({ success: true, count: stops.length, stops });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getStopById = async (req, res) => {
  try {
    const stop = await Stop.findById(req.params.id);
    if (!stop) return res.status(404).json({ success: false, message: "Stop not found" });
    res.json({ success: true, stop });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.updateStop = async (req, res) => {
  try {
    const stop = await Stop.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!stop) return res.status(404).json({ success: false, message: "Stop not found" });
    res.json({ success: true, message: "Stop updated", stop });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.deleteStop = async (req, res) => {
  try {
    const stop = await Stop.findByIdAndDelete(req.params.id);
    if (!stop) return res.status(404).json({ success: false, message: "Stop not found" });
    res.json({ success: true, message: "Stop deleted" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
