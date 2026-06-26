const Passenger = require("../models/Passenger");
const User = require("../models/User");

exports.getPassengers = async (req, res) => {
  try {
    const { search, page = 1, limit = 10 } = req.query;
    const filter = {};
    if (search) filter.name = new RegExp(search, "i");
    const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);
    const passengers = await Passenger.find()
      .populate({ path: "userId", match: search ? { name: new RegExp(search, "i") } : {} })
      .skip(skip)
      .limit(parseInt(limit, 10));
    const filtered = passengers.filter((p) => p.userId);
    res.json({ success: true, passengers: filtered, total: filtered.length });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getMyProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate("favorites")
      .populate("savedBuses");
    const passenger = await Passenger.findOne({ userId: req.user._id });
    res.json({ success: true, user, passenger });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.addFavoriteRoute = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $addToSet: { favorites: req.params.routeId } },
      { new: true }
    ).populate("favorites");
    res.json({ success: true, favorites: user.favorites });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.saveBus = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $addToSet: { savedBuses: req.params.busId } },
      { new: true }
    ).populate("savedBuses");
    res.json({ success: true, savedBuses: user.savedBuses });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.addRecentSearch = async (req, res) => {
  try {
    const { from, to } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $push: { recentSearches: { $each: [{ from, to }], $position: 0, $slice: 10 } } },
      { new: true }
    );
    res.json({ success: true, recentSearches: user.recentSearches });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.updatePassenger = async (req, res) => {
  try {
    const passenger = await Passenger.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!passenger) return res.status(404).json({ success: false, message: "Passenger not found" });
    res.json({ success: true, passenger });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.deletePassenger = async (req, res) => {
  try {
    await Passenger.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "Passenger deleted" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
