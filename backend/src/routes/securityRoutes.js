const express = require("express");
const fs = require("fs");
const path = require("path");

const router = express.Router();

const logFilePath = path.join(
  __dirname,
  "../data/securityLogs.json"
);

router.post("/log", (req, res) => {
  try {
    const logs = JSON.parse(
      fs.readFileSync(logFilePath, "utf-8")
    );

    const newLog = {
      timestamp: new Date().toISOString(),
      ...req.body,
    };

    logs.push(newLog);

    fs.writeFileSync(
      logFilePath,
      JSON.stringify(logs, null, 2)
    );

    res.status(200).json({
      message: "Security log stored",
    });
  } catch (error) {
    res.status(500).json({
      error: "Failed to write security log",
    });
  }
});

module.exports = router;