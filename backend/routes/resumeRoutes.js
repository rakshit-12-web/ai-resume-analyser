const express = require("express");
const router = express.Router();
const multer = require("multer");
const protect = require("../middleware/authMiddleware");
const {
  uploadResume,
  getHistory,
  getResumeById,
  deleteResume
} = require("../controllers/resumeController");


const upload = multer({ storage: multer.memoryStorage() });

router.post("/upload", protect, upload.single("resume"), uploadResume);
router.get("/history", protect, getHistory);
router.get("/:id", protect, getResumeById);
router.delete("/:id", protect, deleteResume);

module.exports = router;
