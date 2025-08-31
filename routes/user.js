const express = require('express');
const User = require('../models/user');
const wrapAsync = require('../utils/wrapAsync');
const router = express.Router();
const passport = require("passport");
const { saveRedirectUrl } = require("../middleware");
console.log("saveRedirectUrl:", saveRedirectUrl);

const userController = require("../controllers/users");

router.route("/signup")
.get(userController.renderSignup)
.post(
  wrapAsync(userController.signup)
);

router.route("/login")
.get( userController.renderLogin)
.post(
    saveRedirectUrl,
    passport.authenticate("local", {
        failureRedirect: "/login",
        failureFlash : true,
    }),
    userController.login
);


router.get("/logout", userController.logout);
module.exports = router;
