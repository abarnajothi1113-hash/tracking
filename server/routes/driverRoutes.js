const express = require("express");
const router = express.Router();
const {
  createDriver, getDrivers, getDriverById, getMyDriverProfile,
  updateDriver, uploadPhoto, deleteDriver,
} = require("../controllers/driverController");
const protect = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");
const upload = require("../config/multer");

router.get("/me", protect, authorize("driver"), getMyDriverProfile);
router.get("/", protect, authorize("admin"), getDrivers);
router.get("/:id", protect, authorize("admin"), getDriverById);
router.post("/", protect, authorize("admin"), createDriver);
router.put("/:id", protect, authorize("admin", "driver"), updateDriver);
router.post("/:id/photo", protect, authorize("admin", "driver"), upload.single("photo"), uploadPhoto);
router.delete("/:id", protect, authorize("admin"), deleteDriver);

module.exports = router;
