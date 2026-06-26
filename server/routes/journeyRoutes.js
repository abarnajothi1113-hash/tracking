const express = require("express");
const router = express.Router();
const {
  startJourney, pauseJourney, resumeJourney, stopJourney,
  emergency, getJourneys, getActiveJourney,
} = require("../controllers/journeyController");
const protect = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");

router.get("/", protect, getJourneys);
router.get("/active", protect, authorize("driver"), getActiveJourney);
router.post("/start", protect, authorize("driver"), startJourney);
router.put("/:id/pause", protect, authorize("driver"), pauseJourney);
router.put("/:id/resume", protect, authorize("driver"), resumeJourney);
router.put("/:id/stop", protect, authorize("driver"), stopJourney);
router.post("/:id/emergency", protect, authorize("driver"), emergency);

module.exports = router;
