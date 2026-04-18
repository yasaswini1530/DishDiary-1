const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    uid: {
      type: String,
      required: true,
      unique: true  // Firebase UID
    },
    displayName: {
      type: String,
      required: true
    },
    email: {
      type: String,
      required: true,
      unique: true
    },
    followers: [{ type: String }],  // array of uids
    following: [{ type: String }]   // array of uids
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);