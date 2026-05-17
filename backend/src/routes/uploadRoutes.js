const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const {
  getUploads,
  uploadCsvFile,
} = require("../controllers/uploadController");

const router = express.Router();

const uploadsDirectory = path.join(__dirname, "../../uploads");

if (!fs.existsSync(uploadsDirectory)) {
  fs.mkdirSync(uploadsDirectory, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDirectory);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${file.originalname}`;
    cb(null, uniqueName);
  },
});
const fileFilter = (req, file, cb) => {
  const allowedTypes = [".csv"];

  const ext = path.extname(
    file.originalname
  ).toLowerCase();

  if (!allowedTypes.includes(ext)) {
    return cb(
      new Error(
        "Only CSV files are allowed."
      )
    );
  }

  cb(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
});
router.get("/", getUploads);
router.post("/", (req, res, next) => {
  upload.single("csvFile")(req, res, (error) => {
    if (error) {
      return res.status(400).json({
        message: error.message,
      });
    }

    next();
  });
}, uploadCsvFile);
module.exports = router;