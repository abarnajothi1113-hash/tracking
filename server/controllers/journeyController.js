const Journey = require("../models/Journey");
const Bus = require("../models/Bus");
const Driver = require("../models/Driver");
const Notification = require("../models/Notification");

exports.startJourney = async (req, res) => {
  try {
    const driver = await Driver.findOne({ userId: req.user._id });
    if (!driver) return res.status(404).json({ success: false, message: "Driver profile not found" });

    const { busId, latitude, longitude } = req.body;
    const bus = await Bus.findById(busId);
    if (!bus) return res.status(404).json({ success: false, message: "Bus not found" });

    const journey = await Journey.create({
      busId,
      driverId: driver._id,
      routeId: bus.routeId,
      startLocation: { latitude, longitude },
      status: "active",
    });

    await Bus.findByIdAndUpdate(busId, { status: "active", isLive: true });
    await Driver.findByIdAndUpdate(driver._id, { status: "on-trip" });

    const io = req.app.get("io");
    io.emit("journeyStarted", { journey, busId });

    res.status(201).json({ success: true, message: "Journey started", journey });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.pauseJourney = async (req, res) => {
  try {
    const journey = await Journey.findByIdAndUpdate(
      req.params.id,
      { status: "paused", pausedAt: Date.now() },
      { new: true }
    );
    if (!journey) return res.status(404).json({ success: false, message: "Journey not found" });
    req.app.get("io").emit("journeyPaused", { journeyId: journey._id, busId: journey.busId });
    res.json({ success: true, message: "Journey paused", journey });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.resumeJourney = async (req, res) => {
  try {
    const journey = await Journey.findByIdAndUpdate(
      req.params.id,
      { status: "active", pausedAt: null },
      { new: true }
    );
    if (!journey) return res.status(404).json({ success: false, message: "Journey not found" });
    req.app.get("io").emit("journeyResumed", { journeyId: journey._id, busId: journey.busId });
    res.json({ success: true, message: "Journey resumed", journey });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.stopJourney = async (req, res) => {
  try {
    const { latitude, longitude, distanceCovered } = req.body;
    const journey = await Journey.findById(req.params.id);
    if (!journey) return res.status(404).json({ success: false, message: "Journey not found" });

    journey.status = "completed";
    journey.endTime = Date.now();
    journey.endLocation = { latitude, longitude };
    journey.distanceCovered = distanceCovered || journey.distanceCovered;
    await journey.save();

    await Bus.findByIdAndUpdate(journey.busId, { status: "inactive", isLive: false });
    await Driver.findByIdAndUpdate(journey.driverId, { status: "active", $inc: { totalTrips: 1 } });

    req.app.get("io").emit("journeyStopped", { journeyId: journey._id, busId: journey.busId });
    res.json({ success: true, message: "Journey stopped", journey });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.emergency = async (req, res) => {
  try {
    const journey = await Journey.findByIdAndUpdate(
      req.params.id,
      { emergencyTriggered: true },
      { new: true }
    ).populate("busId driverId");
    if (!journey) return res.status(404).json({ success: false, message: "Journey not found" });

    await Notification.create({
      role: "admin",
      title: "Emergency Alert",
      message: `Emergency triggered on bus ${journey.busId?.busNumber || journey.busId}`,
      type: "alert",
      metadata: { journeyId: journey._id, busId: journey.busId?._id },
    });

    req.app.get("io").emit("emergencyAlert", {
      journeyId: journey._id,
      busId: journey.busId?._id,
      driver: journey.driverId,
    });

    res.json({ success: true, message: "Emergency alert sent", journey });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getJourneys = async (req, res) => {
  try {
    const { driverId, busId, status, page = 1, limit = 10 } = req.query;
    const filter = {};
    if (driverId) filter.driverId = driverId;
    if (busId) filter.busId = busId;
    if (status) filter.status = status;
    const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);
    const [journeys, total] = await Promise.all([
      Journey.find(filter).populate("busId driverId routeId").skip(skip).limit(parseInt(limit, 10)).sort({ createdAt: -1 }),
      Journey.countDocuments(filter),
    ]);
    res.json({ success: true, journeys, total });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getActiveJourney = async (req, res) => {
  try {
    const driver = await Driver.findOne({ userId: req.user._id });
    if (!driver) return res.status(404).json({ success: false, message: "Driver not found" });
    const journey = await Journey.findOne({
      driverId: driver._id,
      status: { $in: ["active", "paused"] },
    }).populate("busId routeId");
    res.json({ success: true, journey });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
