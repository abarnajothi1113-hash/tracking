const Driver = require("../models/Driver");
const User = require("../models/User");
const { cloudinary, configureCloudinary } = require("../config/cloudinary");
const fs = require("fs");

exports.createDriver = async (req, res) => {
  try {
    const driver = await Driver.create(req.body);
    res.status(201).json({ success: true, message: "Driver created", driver });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getDrivers = async (req, res) => {
  try {
    const { search, status, page = 1, limit = 10 } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (search) {
      filter.$or = [
        { name: new RegExp(search, "i") },
        { phone: new RegExp(search, "i") },
        { licenseNumber: new RegExp(search, "i") },
      ];
    }
    const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);
    const [drivers, total] = await Promise.all([
      Driver.find(filter).populate("assignedBus").populate("userId", "email driverId status").skip(skip).limit(parseInt(limit, 10)),
      Driver.countDocuments(filter),
    ]);
    res.json({ success: true, drivers, total });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getDriverById = async (req, res) => {
  try {
    const driver = await Driver.findById(req.params.id).populate("assignedBus").populate("userId");
    if (!driver) return res.status(404).json({ success: false, message: "Driver not found" });
    res.json({ success: true, driver });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getMyDriverProfile = async (req, res) => {
  try {
    const driver = await Driver.findOne({ userId: req.user._id }).populate("assignedBus").populate({
      path: "assignedBus",
      populate: { path: "routeId" },
    });
    res.json({ success: true, driver });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.updateDriver = async (req, res) => {
  try {
    const driver = await Driver.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!driver) return res.status(404).json({ success: false, message: "Driver not found" });
    res.json({ success: true, message: "Driver updated", driver });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.uploadPhoto = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: "No file uploaded" });
    let photoUrl = `/uploads/${req.file.filename}`;
    if (configureCloudinary()) {
      const result = await cloudinary.uploader.upload(req.file.path, { folder: "smartbus/drivers" });
      photoUrl = result.secure_url;
      fs.unlinkSync(req.file.path);
    }
    const driver = await Driver.findByIdAndUpdate(req.params.id, { photo: photoUrl }, { new: true });
    if (!driver) return res.status(404).json({ success: false, message: "Driver not found" });
    res.json({ success: true, message: "Photo uploaded", driver });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.deleteDriver = async (req, res) => {
  try {
    const driver = await Driver.findByIdAndDelete(req.params.id);
    if (!driver) return res.status(404).json({ success: false, message: "Driver not found" });
    res.json({ success: true, message: "Driver deleted" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
