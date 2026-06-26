const express = require("express");
const router = express.Router();
const {
  getPassengers, getMyProfile, addFavoriteRoute, saveBus,
  addRecentSearch, updatePassenger, deletePassenger,
} = require("../controllers/passengerController");
const protect = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");

router.get("/me", protect, authorize("passenger"), getMyProfile);
router.get("/", protect, authorize("admin"), getPassengers);
router.post("/favorites/:routeId", protect, authorize("passenger"), addFavoriteRoute);
router.post("/saved-buses/:busId", protect, authorize("passenger"), saveBus);
router.post("/recent-search", protect, addRecentSearch);
router.put("/:id", protect, authorize("admin"), updatePassenger);
router.delete("/:id", protect, authorize("admin"), deletePassenger);

module.exports = router;
