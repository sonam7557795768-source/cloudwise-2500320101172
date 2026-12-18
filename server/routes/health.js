const express = require("express");
const config = require("../config/cloudwise.config");

const router = express.Router();

router.get("/health", (req, res) => {
  const commit =
    (process.env.RENDER_GIT_COMMIT && process.env.RENDER_GIT_COMMIT.slice(0, 7)) ||
    process.env.GIT_COMMIT_SHA ||
    "dev";

  res.status(200).json({
    roll_no: config.rollNo,
    problem: config.problemId,
    commit
  });
});

module.exports = router;