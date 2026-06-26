const express = require("express");
const router = express.Router();
const {
  getDashboard, getAnalytics, exportExcel, exportPDF,
} = require("../controllers/analyticsController");
const protect = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");

router.get("/dashboard", protect, authorize("admin"), getDashboard);
router.get("/", protect, authorize("admin"), getAnalytics);
router.get("/export/excel", protect, authorize("admin"), exportExcel);
router.get("/export/pdf", protect, authorize("admin"), exportPDF);

module.exports = router;
