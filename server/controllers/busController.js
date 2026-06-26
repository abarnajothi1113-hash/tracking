const Bus = require("../models/Bus");
const BusLocation = require("../models/BusLocation");
const { buildPagination } = require("../utils/geoUtils");

const buildBusQuery = (query) => {
  const filter = {};
  if (query.status) filter.status = query.status;
  if (query.busType) filter.busType = query.busType;
  if (query.operator) filter.operator = new RegExp(query.operator, "i");
  if (query.liveOnly === "true") filter.isLive = true;
  if (query.wheelchair === "true") filter["amenities.wheelchair"] = true;
  if (query.wifi === "true") filter["amenities.wifi"] = true;
  if (query.charging === "true") filter["amenities.charging"] = true;
  if (query.womenFriendly === "true") filter["amenities.womenFriendly"] = true;
  if (query.minPrice) filter.price = { ...filter.price, $gte: parseFloat(query.minPrice) };
  if (query.maxPrice) filter.price = { ...filter.price, $lte: parseFloat(query.maxPrice) };
  if (query.minRating) filter.rating = { $gte: parseFloat(query.minRating) };
  if (query.search) {
    filter.$or = [
      { busNumber: new RegExp(query.search, "i") },
      { busName: new RegExp(query.search, "i") },
      { busId: new RegExp(query.search, "i") },
    ];
  }
  return filter;
};

const getSortOption = (sort) => {
  const map = {
    eta: { departureTime: 1 },
    fastest: { "routeId.estimatedTime": 1 },
    cheapest: { price: 1 },
    nearest: { rating: -1 },
    rating: { rating: -1 },
    newest: { createdAt: -1 },
  };
  return map[sort] || { createdAt: -1 };
};

exports.createBus = async (req, res) => {
  try {
    const bus = await Bus.create(req.body);
    res.status(201).json({ success: true, message: "Bus created", bus });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getBuses = async (req, res) => {
  try {
    const { page = 1, limit = 20, sort } = req.query;
    const filter = buildBusQuery(req.query);
    const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);
    const [buses, total, active, inactive, cancelled] = await Promise.all([
      Bus.find(filter)
        .populate("driverId", "name phone rating")
        .populate("routeId")
        .sort(getSortOption(sort))
        .skip(skip)
        .limit(parseInt(limit, 10)),
      Bus.countDocuments(filter),
      Bus.countDocuments({ ...filter, status: "active" }),
      Bus.countDocuments({ ...filter, status: "inactive" }),
      Bus.countDocuments({ ...filter, status: "cancelled" }),
    ]);
    const locations = await BusLocation.find({ busId: { $in: buses.map((b) => b._id) } });
    const locMap = Object.fromEntries(locations.map((l) => [l.busId.toString(), l]));
    const enriched = buses.map((bus) => ({
      ...bus.toObject(),
      location: locMap[bus._id.toString()] || null,
    }));
    res.json({
      success: true,
      buses: enriched,
      stats: { total, active, inactive, cancelled },
      pagination: buildPagination(page, limit, total),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getBusById = async (req, res) => {
  try {
    const bus = await Bus.findById(req.params.id)
      .populate("driverId")
      .populate("routeId");
    if (!bus) return res.status(404).json({ success: false, message: "Bus not found" });
    const location = await BusLocation.findOne({ busId: bus._id });
    res.json({ success: true, bus: { ...bus.toObject(), location } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getBusByNumber = async (req, res) => {
  try {
    const bus = await Bus.findOne({ busNumber: req.params.busNumber })
      .populate("driverId", "name phone")
      .populate("routeId");
    if (!bus) return res.status(404).json({ success: false, message: "Bus not found" });
    res.json({ success: true, bus });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.updateBus = async (req, res) => {
  try {
    const bus = await Bus.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!bus) return res.status(404).json({ success: false, message: "Bus not found" });
    res.json({ success: true, message: "Bus updated", bus });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.assignDriver = async (req, res) => {
  try {
    const { driverId } = req.body;
    const bus = await Bus.findByIdAndUpdate(req.params.id, { driverId }, { new: true });
    if (!bus) return res.status(404).json({ success: false, message: "Bus not found" });
    res.json({ success: true, message: "Driver assigned", bus });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.assignRoute = async (req, res) => {
  try {
    const { routeId } = req.body;
    const bus = await Bus.findByIdAndUpdate(req.params.id, { routeId }, { new: true });
    if (!bus) return res.status(404).json({ success: false, message: "Bus not found" });
    res.json({ success: true, message: "Route assigned", bus });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.deleteBus = async (req, res) => {
  try {
    const bus = await Bus.findByIdAndDelete(req.params.id);
    if (!bus) return res.status(404).json({ success: false, message: "Bus not found" });
    res.json({ success: true, message: "Bus deleted" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.registerBus = async (req, res) => {
  try {
    const bus = await Bus.create({ ...req.body, status: "inactive", isLive: false });
    res.status(201).json({ success: true, message: "Bus registered", bus });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
