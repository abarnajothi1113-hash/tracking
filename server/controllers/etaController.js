const Bus = require("../models/Bus");
const BusLocation = require("../models/BusLocation");
const { calculateDistance, calculateETA } = require("../utils/geoUtils");

exports.getETA = async (req, res) => {
  try {
    const { busId, lat, lng } = req.query;
    const bus = await Bus.findById(busId).populate("routeId");
    const location = await BusLocation.findOne({ busId });
    if (!bus || !location) {
      return res.status(404).json({ success: false, message: "Bus or location not found" });
    }

    let destLat, destLng;
    if (bus.routeId?.polyline?.length) {
      const dest = bus.routeId.polyline[bus.routeId.polyline.length - 1];
      destLat = dest.latitude;
      destLng = dest.longitude;
    } else if (lat && lng) {
      destLat = parseFloat(lat);
      destLng = parseFloat(lng);
    } else {
      return res.status(400).json({ success: false, message: "Destination required" });
    }

    const distance = calculateDistance(location.latitude, location.longitude, destLat, destLng);
    const eta = calculateETA(distance, location.speed);
    const remainingStops = bus.routeId?.stops?.length || 0;

    res.json({
      success: true,
      eta,
      distance: Math.round(distance * 10) / 10,
      currentSpeed: location.speed,
      remainingStops,
      currentStop: bus.currentStop,
      destination: bus.routeId?.destination,
      trafficStatus: location.speed < 20 ? "heavy" : location.speed < 40 ? "moderate" : "clear",
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
