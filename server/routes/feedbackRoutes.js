const express = require("express");
const router = express.Router();
const { createFeedback, getFeedback, deleteFeedback } = require("../controllers/feedbackController");
const protect = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");

router.get("/", protect, getFeedback);
router.post("/", protect, createFeedback);
router.delete("/:id", protect, authorize("admin"), deleteFeedback);

module.exports = router;
