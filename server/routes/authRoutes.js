const express = require("express");

const router = express.Router();

const {
  registerUser,
  loginUser
} = require("../controllers/authController");
const { authenticateUser } = require("../middleware/authMiddleware");
const { isAdmin } = require("../middleware/adminMiddleware");

router.get("/admin-session", authenticateUser, isAdmin, (_req, res) => {
  res.set("Cache-Control", "no-store").sendStatus(204);
});
router.post("/register", registerUser);
router.post("/login", loginUser);

module.exports = router;