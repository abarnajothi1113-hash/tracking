const express = require("express");
const router = express.Router();
const {
  createNotification, getNotifications, markAsRead, markAllRead, deleteNotification,
} = require("../controllers/notificationController");
const protect = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");

router.get("/", protect, getNotifications);
router.post("/", protect, authorize("admin"), createNotification);
router.put("/:id/read", protect, markAsRead);
router.put("/read-all", protect, markAllRead);
router.delete("/:id", protect, authorize("admin"), deleteNotification);

module.exports = router;
