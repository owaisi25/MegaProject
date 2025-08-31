const express = require("express");
const router = express.Router({ mergeParams: true }); // to access :id from parent route
const wrapAsync = require("../utils/wrapAsync");

const reviewController = require("../controllers/reviews");

// ✅ middleware
const {
  validateReview,
  isLoggedIn,
  isReviewAuthor,
} = require("../middleware");

// ----------------------------------------------------
// CREATE REVIEW
// ----------------------------------------------------
router.post(
  "/",
  isLoggedIn,
  validateReview,
  wrapAsync(reviewController.createReview)
);

// ----------------------------------------------------
// DELETE REVIEW
// ----------------------------------------------------
router.delete(
  "/:reviewId",
  isLoggedIn,
  isReviewAuthor,
  wrapAsync(reviewController.destroyReview)
);

module.exports = router;
