const mongoose = require("mongoose");

const calculationSchema = new mongoose.Schema(
  {
    input: { type: mongoose.Schema.Types.Mixed, required: true },
    result: { type: mongoose.Schema.Types.Mixed, required: true },
    mode: { type: String, default: "standard" }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Calculation", calculationSchema);