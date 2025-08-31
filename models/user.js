const mongoose = require('mongoose');
const { Schema } = mongoose;
const passportLocalMongoose = require('passport-local-mongoose');
const { saveRedirectUrl } = require("../middleware");


const userSchema = new Schema({
  email: {
    type: String,
    required: true,
    unique: true
  }
});

// Apply the plugin to the schema (not the model!)
userSchema.plugin(passportLocalMongoose);

module.exports = mongoose.model('User', userSchema);
