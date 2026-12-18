const express = require("express");
const { calculateCosts } = require("../services/calculator");

const router = express.Router();

router.post("/api/calculate", (req, res) => {
  const result = calculateCosts(req.body || {});
  res.status(200).json(result);
});

module.exports = router;