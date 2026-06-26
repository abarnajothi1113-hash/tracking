const BusLocation = require("../models/BusLocation");
const Bus = require("../models/Bus");
const Journey = require("../models/Journey");
const { calculateDistance, calculateETA } = require("../utils/geoUtils");

exports.updateLocation = async (req, res) => {
  try {
    const { busId, latitude, longitude, speed, heading } = req.body;
    const location = await BusLocation.findOneAndUpdate(
      { busId },
      { busId, latitude, longitude, speed: speed || 0, heading: heading || 0, timestamp: Date.now() },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    const bus = await Bus.findById(busId).populate("routeId");
    let eta = 0;
    let remainingDistance = 0;
    if (bus?.routeId?.polyline?.length) {
      const dest = bus.routeId.polyline[bus.routeId.polyline.length - 1];
      remainingDistance = calculateDistance(latitude, longitude, dest.latitude, dest.longitude);
      eta = calculateETA(remainingDistance, speed);
    }

    const payload = {
      busId,
      latitude,
      longitude,
      speed: speed || 0,
      heading: heading || 0,
      eta,
      remainingDistance: Math.round(remainingDistance * 10) / 10,
      timestamp: Date.now(),
    };

    const io = req.app.get("io");
    io.emit("busLocationUpdated", payload);
    io.to(`bus-${busId}`).emit("busLocationUpdated", payload);

    res.json({ success: true, message: "Location updated", location, eta, remainingDistance });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getBusLocation = async (req, res) => {
  try {
    const location = await BusLocation.findOne({ busId: req.params.busId }).populate("busId", "busNumber busName");
    if (!location) return res.status(404).json({ success: false, message: "Location not found" });
    res.json({ success: true, location });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getAllLocations = async (req, res) => {
  try {
    const locations = await BusLocation.find().populate("busId", "busNumber busName status isLive");
    res.json({ success: true, count: locations.length, locations });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
