const express = require("express");
const router = express.Router();
const {
  createSchedule, getSchedules, getScheduleById, updateSchedule, deleteSchedule,
} = require("../controllers/scheduleController");
const protect = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");

router.get("/", getSchedules);
router.get("/:id", getScheduleById);
router.post("/", protect, authorize("admin"), createSchedule);
router.put("/:id", protect, authorize("admin"), updateSchedule);
router.delete("/:id", protect, authorize("admin"), deleteSchedule);

module.exports = router;
