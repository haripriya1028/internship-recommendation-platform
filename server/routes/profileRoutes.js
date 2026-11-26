const express = require("express");

const router = express.Router();

const {
  createProfile,
  getProfile,
  updateProfile,
} = require("../controllers/profileController");

const { authenticateUser, requireStudent } = require("../middleware/authMiddleware");

router.post("/", authenticateUser, requireStudent, createProfile);

router.get("/:userId", authenticateUser, requireStudent, getProfile);

router.put("/:userId", authenticateUser, requireStudent, updateProfile);

module.exports = router;