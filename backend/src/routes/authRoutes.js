const express = require("express");
const fs = require("fs");
const path = require("path");
const bcrypt = require("bcryptjs");

const router = express.Router();

const usersFilePath = path.join(
  __dirname,
  "../data/users.json"
);


router.post("/login", (req, res) => {
  try {
const { username, password } = req.body;
    const users = JSON.parse(
      fs.readFileSync(usersFilePath, "utf-8")
    );

   const foundUser = users.find(
  (user) =>
    user.username.toLowerCase() ===
    username.toLowerCase()
);

if (!foundUser) {
  return res.status(401).json({
    error: "Invalid username",
  });
}

const passwordMatch = bcrypt.compareSync(
  password,
  foundUser.password
);

if (!passwordMatch) {
  return res.status(401).json({
    error: "Invalid password",
  });
}

    if (!foundUser) {
      return res.status(401).json({
        error: "Invalid username",
      });
    }

    res.status(200).json(foundUser);
  } catch (error) {
    res.status(500).json({
      error: "Authentication failed",
    });
  }
});

module.exports = router;