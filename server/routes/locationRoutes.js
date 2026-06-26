const express = require("express");
const router = express.Router();
const {
  updateLocation, getBusLocation, getAllLocations,
} = require("../controllers/locationController");
const protect = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");

router.get("/", getAllLocations);
router.get("/:busId", getBusLocation);
router.post("/", protect, authorize("driver"), updateLocation);

module.exports = router;
