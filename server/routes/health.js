const express = require("express");
const { execSync } = require("child_process");
const config = require("../config/cloudwise.config");

const router = express.Router();

function getLocalCommit() {
  try {
    return execSync("git rev-parse --short HEAD", {
      stdio: ["ignore", "pipe", "ignore"]
    })
      .toString()
      .trim();
  } catch {
    return "dev";
  }
}

router.get("/health", (req, res) => {
  const commit =
    (process.env.RENDER_GIT_COMMIT && process.env.RENDER_GIT_COMMIT.slice(0, 7)) ||
    (process.env.GIT_COMMIT_SHA && process.env.GIT_COMMIT_SHA.slice(0, 7)) ||
    getLocalCommit();

  res.status(200).json({
    roll_no: config.rollNo,
    problem: config.problemId,
    commit
  });
});

module.exports = router;
