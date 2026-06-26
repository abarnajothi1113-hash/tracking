const express = require("express");
const router = express.Router();
const {
  createStop, getStops, getStopById, updateStop, deleteStop,
} = require("../controllers/stopController");
const protect = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");

router.get("/", getStops);
router.get("/:id", getStopById);
router.post("/", protect, authorize("admin"), createStop);
router.put("/:id", protect, authorize("admin"), updateStop);
router.delete("/:id", protect, authorize("admin"), deleteStop);

module.exports = router;
