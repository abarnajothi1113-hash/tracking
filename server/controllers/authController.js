const User = require("../models/User");
const Passenger = require("../models/Passenger");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { generateToken, generateRefreshToken } = require("../utils/generateToken");
const { sendEmail } = require("../config/nodemailer");

const sanitizeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  driverId: user.driverId,
  role: user.role,
  status: user.status,
  phone: user.phone,
  avatar: user.avatar,
  createdAt: user.createdAt,
});

exports.register = async (req, res) => {
  try {
    const { name, email, password, role, phone } = req.body;
    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ success: false, message: "User already exists" });
    }
    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: role || "passenger",
      phone,
    });
    if (user.role === "passenger") {
      await Passenger.create({ userId: user._id, phone: phone || "" });
    }
    const token = generateToken(user._id);
    const refreshToken = generateRefreshToken(user._id);
    user.refreshToken = refreshToken;
    await user.save();
    res.status(201).json({
      success: true,
      message: "User registered successfully",
      token,
      refreshToken,
      user: sanitizeUser(user),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password, driverId } = req.body;
    let user;
    if (driverId) {
      user = await User.findOne({ driverId }).select("+password");
    } else {
      user = await User.findOne({ email }).select("+password");
    }
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }
    const token = generateToken(user._id);
    const refreshToken = generateRefreshToken(user._id);
    user.refreshToken = refreshToken;
    await user.save();
    res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      refreshToken,
      user: sanitizeUser(user),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.refreshToken = async (req, res) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(400).json({ success: false, message: "Refresh token required" });
    }
    const decoded = jwt.verify(
      refreshToken,
      process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET
    );
    const user = await User.findById(decoded.id).select("+refreshToken");
    if (!user || user.refreshToken !== refreshToken) {
      return res.status(401).json({ success: false, message: "Invalid refresh token" });
    }
    const token = generateToken(user._id);
    const newRefresh = generateRefreshToken(user._id);
    user.refreshToken = newRefresh;
    await user.save();
    res.json({ success: true, token, refreshToken: newRefresh });
  } catch {
    res.status(401).json({ success: false, message: "Invalid refresh token" });
  }
};

exports.forgotPassword = async (req, res) => {
  try {
    const { email, driverId } = req.body;
    const user = driverId
      ? await User.findOne({ driverId }).select("+resetPasswordOTP +resetPasswordExpire")
      : await User.findOne({ email }).select("+resetPasswordOTP +resetPasswordExpire");
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    user.resetPasswordOTP = otp;
    user.resetPasswordExpire = Date.now() + 10 * 60 * 1000;
    await user.save();
    const target = user.email || `${user.driverId}@smartbus.local`;
    await sendEmail({
      to: target,
      subject: "SmartBus Password Reset OTP",
      html: `<p>Your OTP is <strong>${otp}</strong>. Valid for 10 minutes.</p>`,
    });
    res.json({ success: true, message: "OTP sent successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.verifyOTP = async (req, res) => {
  try {
    const { email, driverId, otp } = req.body;
    const user = driverId
      ? await User.findOne({ driverId }).select("+resetPasswordOTP +resetPasswordExpire")
      : await User.findOne({ email }).select("+resetPasswordOTP +resetPasswordExpire");
    if (!user || user.resetPasswordOTP !== otp || user.resetPasswordExpire < Date.now()) {
      return res.status(400).json({ success: false, message: "Invalid or expired OTP" });
    }
    res.json({ success: true, message: "OTP verified" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.resetPassword = async (req, res) => {
  try {
    const { email, driverId, otp, newPassword } = req.body;
    const user = driverId
      ? await User.findOne({ driverId }).select("+password +resetPasswordOTP +resetPasswordExpire")
      : await User.findOne({ email }).select("+password +resetPasswordOTP +resetPasswordExpire");
    if (!user || user.resetPasswordOTP !== otp || user.resetPasswordExpire < Date.now()) {
      return res.status(400).json({ success: false, message: "Invalid or expired OTP" });
    }
    user.password = await bcrypt.hash(newPassword, 12);
    user.resetPasswordOTP = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();
    res.json({ success: true, message: "Password reset successful" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getProfile = async (req, res) => {
  res.json({ success: true, user: sanitizeUser(req.user) });
};

exports.updateProfile = async (req, res) => {
  try {
    const allowed = ["name", "phone", "avatar"];
    allowed.forEach((key) => {
      if (req.body[key] !== undefined) req.user[key] = req.body[key];
    });
    await req.user.save();
    res.json({ success: true, user: sanitizeUser(req.user) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    const { role, search, page = 1, limit = 10 } = req.query;
    const query = {};
    if (role) query.role = role;
    if (search) {
      query.$or = [
        { name: new RegExp(search, "i") },
        { email: new RegExp(search, "i") },
        { driverId: new RegExp(search, "i") },
      ];
    }
    const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);
    const [users, total] = await Promise.all([
      User.find(query).select("-password").skip(skip).limit(parseInt(limit, 10)).sort({ createdAt: -1 }),
      User.countDocuments(query),
    ]);
    res.json({ success: true, users, total, page: parseInt(page, 10), pages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    res.json({ success: true, message: "User deleted" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
