const express = require("express");
const router = express.Router();
const {
  createComplaint, getComplaints, updateComplaint, deleteComplaint,
} = require("../controllers/complaintController");
const protect = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");

router.get("/", protect, getComplaints);
router.post("/", protect, createComplaint);
router.put("/:id", protect, authorize("admin"), updateComplaint);
router.delete("/:id", protect, authorize("admin"), deleteComplaint);

module.exports = router;
