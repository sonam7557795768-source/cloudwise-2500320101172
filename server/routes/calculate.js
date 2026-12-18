const express = require("express");
const mongoose = require("mongoose");
const { calculateCosts } = require("../services/calculator");
const Calculation = require("../models/Calculation");

const router = express.Router();

async function handleEstimate(req, res) {
  try {
    const input = req.body || {};
    const result = calculateCosts(input);

    let saved = null;
    if (mongoose.connection.readyState === 1) {
      saved = await Calculation.create({
        input,
        result,
        mode: input.mode || "standard",
      });
    }

    res.status(200).json({
      ...result,
      id: saved ? saved._id : null,
      savedToDb: Boolean(saved),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

router.post("/api/calculate", handleEstimate);
router.post("/api/estimate", handleEstimate);

router.get("/api/calculations", async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ error: "Database not connected" });
    }
    const items = await Calculation.find().sort({ createdAt: -1 }).limit(50);
    res.status(200).json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
router.get("/api/calculations/:id", async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ error: "Database not connected" });
    }
    const item = await Calculation.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ error: "Scenario not found" });
    }
    res.status(200).json(item);
  } catch (err) {
    res.status(400).json({ error: "Invalid scenario ID" });
  }
});
module.exports = router;

