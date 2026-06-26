const Bus = require("../models/Bus");
const BusLocation = require("../models/BusLocation");
const Route = require("../models/Route");
const { calculateDistance, calculateETA } = require("../utils/geoUtils");

exports.searchBus = async (req, res) => {
  try {
    const {
      from, to, date, sort, liveOnly, busType, operator,
      minPrice, maxPrice, minRating, departureTime, arrivalTime,
      wheelchair, wifi, charging, womenFriendly,
    } = req.query;
    const filter = {};
    if (from || to) {
      const routeQuery = {};
      if (from) routeQuery.source = new RegExp(from, "i");
      if (to) routeQuery.destination = new RegExp(to, "i");
      const routes = await Route.find(routeQuery);
      const routeIds = routes.map((r) => r._id);
      filter.routeId = { $in: routeIds };
    }
    if (liveOnly === "true") filter.isLive = true;
    if (busType) filter.busType = busType;
    if (operator) filter.operator = new RegExp(operator, "i");
    if (minPrice) filter.price = { ...filter.price, $gte: parseFloat(minPrice) };
    if (maxPrice) filter.price = { ...filter.price, $lte: parseFloat(maxPrice) };
    if (minRating) filter.rating = { $gte: parseFloat(minRating) };
    if (departureTime) filter.departureTime = { $gte: departureTime };
    if (arrivalTime) filter.arrivalTime = { $lte: arrivalTime };
    if (wheelchair === "true") filter["amenities.wheelchair"] = true;
    if (wifi === "true") filter["amenities.wifi"] = true;
    if (charging === "true") filter["amenities.charging"] = true;
    if (womenFriendly === "true") filter["amenities.womenFriendly"] = true;

    let buses = await Bus.find(filter)
      .populate("driverId", "name phone rating")
      .populate("routeId");

    const sortMap = {
      cheapest: (a, b) => a.price - b.price,
      rating: (a, b) => b.rating - a.rating,
      newest: (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
      eta: (a, b) => (a.departureTime || "").localeCompare(b.departureTime || ""),
    };
    if (sort && sortMap[sort]) buses.sort(sortMap[sort]);

    const locations = await BusLocation.find({ busId: { $in: buses.map((b) => b._id) } });
    const locMap = Object.fromEntries(locations.map((l) => [l.busId.toString(), l]));

    const enriched = buses.map((bus) => {
      const loc = locMap[bus._id.toString()];
      let eta = bus.routeId?.estimatedTime || 0;
      if (loc && bus.routeId?.polyline?.length) {
        const dest = bus.routeId.polyline[bus.routeId.polyline.length - 1];
        const dist = calculateDistance(loc.latitude, loc.longitude, dest.latitude, dest.longitude);
        eta = calculateETA(dist, loc.speed);
      }
      return { ...bus.toObject(), location: loc, eta, currentSpeed: loc?.speed || 0 };
    });

    const stats = {
      total: buses.length,
      active: buses.filter((b) => b.status === "active").length,
      inactive: buses.filter((b) => b.status === "inactive").length,
      cancelled: buses.filter((b) => b.status === "cancelled").length,
    };

    res.json({ success: true, count: enriched.length, buses: enriched, stats });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.searchBusByNumber = async (req, res) => {
  try {
    const bus = await Bus.findOne({ busNumber: req.params.busNumber })
      .populate("driverId", "name phone")
      .populate("routeId");
    if (!bus) return res.status(404).json({ success: false, message: "Bus not found" });
    const location = await BusLocation.findOne({ busId: bus._id });
    res.json({ success: true, bus: { ...bus.toObject(), location } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getStats = async (req, res) => {
  try {
    const [total, active, inactive, cancelled] = await Promise.all([
      Bus.countDocuments(),
      Bus.countDocuments({ status: "active" }),
      Bus.countDocuments({ status: "inactive" }),
      Bus.countDocuments({ status: "cancelled" }),
    ]);
    res.json({ success: true, stats: { total, active, inactive, cancelled } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
