const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
    select: false
  },
  preferences: {
    type: Object,
    default: {}
  },
  lastLogin: {
    type: Date,
    default: null
  },
  profileMode: {
    type: String,
    enum: ["adult", "genz"],
    default: "adult"
  }
});

module.exports = mongoose.model("User", userSchema);
