const express = require("express");

const router = express.Router();

const {
  getRecommendations,
  getApplications,
  updateRecommendationStatus,
} = require("../controllers/recommendationController");

const { authenticateUser, requireStudent } = require("../middleware/authMiddleware");

router.get("/:userId/applications", authenticateUser, getApplications);
router.get("/:userId", authenticateUser, requireStudent, getRecommendations);

router.patch(
  "/:userId/:internshipId/status",
  authenticateUser,
  updateRecommendationStatus
);

module.exports = router;
