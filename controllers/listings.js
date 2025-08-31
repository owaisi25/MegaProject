require('dotenv').config();   // ⬅️ add this
const Listing = require("../models/listing.js");
const mbxGeocoding = require('@mapbox/mapbox-sdk/services/geocoding');
const mapToken = process.env.MAP_TOKEN;
const geocodingClient = mbxGeocoding({ accessToken: mapToken });

module.exports.index = async (req, res) => {
  const allListings = await Listing.find({});
  res.render("listings/index", { allListings });
};

module.exports.renderNewForm = (req, res) => {
  res.render("listings/new");
};

module.exports.showListing = (async (req, res, next) => {
    const { id } = req.params;
    const listing = await Listing.findById(id)
      .populate("owner")
      .populate({
        path: "reviews",
        populate: { path: "author" },
      });

    if (!listing) {
      req.flash("error", "Listing not found!");
      return res.redirect("/listings");
    }

    // ✅ check if current user is the owner
    const isOwner =
      req.user && listing.owner && listing.owner._id.equals(req.user._id);

    res.render("listings/show", { listing, reviewErrors: [], isOwner });
  });
module.exports.createListing = async (req, res) => {
  // Call Mapbox geocoding
  const response = await geocodingClient.forwardGeocode({
    query: req.body.listing.location,
    limit: 1,
  }).send();

  // Extract geometry
  const geometry = response.body.features[0].geometry;

  // Handle uploaded image if present
  let url, filename;
  if (req.file) {
    url = req.file.path;
    filename = req.file.filename;
  }

  // Create new listing
  const listing = new Listing(req.body.listing);
  listing.owner = req.user._id;
  if (url && filename) {
    listing.image = { url, filename };
  }
  listing.geometry = geometry;

  // Save to DB
  const savedListing = await listing.save();
  console.log(savedListing);

  req.flash("success", "New Listing Created!");
  res.redirect(`/listings/${listing._id}`);
};

  module.exports.renderEditForm = async (req, res, next) => {
      const { id } = req.params;
      const listing = await Listing.findById(id);
      if (!listing) {
        req.flash("error", "Listing not found!");
        return res.redirect("/listings");
      }
     let originalImageUrl = listing.image.url;
     originalImageUrl = originalImageUrl.replace("/uploads", "/uploads/ w_250")
      res.render("listings/edit", { listing, originalImageUrl });
    };

    module.exports.updateListing = async (req, res) => {
        const { id } = req.params;
        const listing = await Listing.findByIdAndUpdate(id, req.body.listing, {
          runValidators: true,
          new: true,
        });
        if (typeof req.file !="undefined"){
        let url = req.file.path;
        let filename = req.file.filename;
      listing.image = {url, filename};
      await listing.save();
        }
        req.flash("success", "Listing Updated!");
        res.redirect(`/listings/${listing._id}`);
      };

      module.exports.destroyListing = async (req, res) => {
    const { id } = req.params;
    await Listing.findByIdAndDelete(id);
    req.flash("success", "Listing Deleted!");
    res.redirect("/listings");
  };