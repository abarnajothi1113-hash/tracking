const express = require("express");
const router = express.Router();
const {
  createBus, getBuses, getBusById, getBusByNumber, updateBus,
  assignDriver, assignRoute, deleteBus, registerBus,
} = require("../controllers/busController");
const protect = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");

router.get("/", getBuses);
router.get("/busNumber/:busNumber", getBusByNumber);
router.get("/:id", getBusById);
router.post("/", protect, authorize("admin"), createBus);
router.post("/register", protect, authorize("driver", "admin"), registerBus);
router.put("/:id", protect, authorize("admin", "driver"), updateBus);
router.put("/:id/assign-driver", protect, authorize("admin"), assignDriver);
router.put("/:id/assign-route", protect, authorize("admin"), assignRoute);
router.delete("/:id", protect, authorize("admin"), deleteBus);

module.exports = router;
