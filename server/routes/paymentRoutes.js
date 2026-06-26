const express = require("express");
const router = express.Router();
const { createPayment, getPayments, updatePayment, deletePayment } = require("../controllers/paymentController");
const protect = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");

router.get("/", protect, getPayments);
router.post("/", protect, createPayment);
router.put("/:id", protect, authorize("admin"), updatePayment);
router.delete("/:id", protect, authorize("admin"), deletePayment);

module.exports = router;
