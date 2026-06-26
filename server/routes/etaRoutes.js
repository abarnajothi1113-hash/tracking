const express = require("express");
const router = express.Router();
const { getETA } = require("../controllers/etaController");

router.get("/", getETA);

module.exports = router;
