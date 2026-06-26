const express = require("express");
const { body } = require("express-validator");
const router = express.Router();
const {
  register, login, refreshToken, forgotPassword, verifyOTP, resetPassword,
  getProfile, updateProfile, getAllUsers, deleteUser,
} = require("../controllers/authController");
const protect = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");
const validate = require("../middleware/validate");
const { authLimiter } = require("../middleware/rateLimiter");

router.post("/register", authLimiter, [
  body("name").notEmpty(), body("email").isEmail(), body("password").isLength({ min: 6 }),
], validate, register);

router.post("/login", authLimiter, [
  body("password").notEmpty(),
], validate, login);

router.post("/refresh-token", refreshToken);
router.post("/forgot-password", forgotPassword);
router.post("/verify-otp", verifyOTP);
router.post("/reset-password", resetPassword);

router.get("/profile", protect, getProfile);
router.put("/profile", protect, updateProfile);
router.get("/users", protect, authorize("admin"), getAllUsers);
router.delete("/users/:id", protect, authorize("admin"), deleteUser);

module.exports = router;
