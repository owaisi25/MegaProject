const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const ExpressError = require("../utils/ExpressError.js");
const Listing = require("../models/listing.js");
const { isLoggedIn, isOwner, validateListing } = require("../middleware.js");
const listingcontroller = require("../controllers/listings.js");
const multer = require("multer");
const { storage } = require("../cloudConfig.js");   // 👈 import storage
const upload = multer({ storage });                 // 👈 use cloud storage




router.route("/")
.get(wrapAsync(listingcontroller.index))
.post(
  isLoggedIn,
  
  upload.single("listing[image]"),
  validateListing,
  wrapAsync(listingcontroller.createListing)
);


// ✅ NEW (form to create listing)
router.get("/new", isLoggedIn, listingcontroller.renderNewForm);

router.route("/:id")
.get(
  
  wrapAsync(listingcontroller.showListing)
)
.put(
  isLoggedIn,
  isOwner,
  upload.single("listing[image]"),
  validateListing,
  wrapAsync(listingcontroller.updateListing)
)

.delete(
  isLoggedIn,
  isOwner,
  wrapAsync(listingcontroller.destroyListing)
);

//edit
router.get(
  "/:id/edit",
  isLoggedIn,
  isOwner,
  wrapAsync(listingcontroller.renderEditForm)
);



module.exports = router;
