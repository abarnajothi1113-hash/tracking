const express = require("express");
const router = express.Router();
const {
  searchBus, searchBusByNumber, getStats,
} = require("../controllers/searchController");

router.get("/stats", getStats);
router.get("/", searchBus);
router.get("/bus/:busNumber", searchBusByNumber);

module.exports = router;
