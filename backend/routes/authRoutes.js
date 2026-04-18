const express = require("express");
const router = express.Router();
const User = require("../models/User");
const verifyToken = require("../middleware/authMiddleware");

// POST /api/auth/register
// Called after Firebase signup to save user in MongoDB
router.post("/register", verifyToken, async (req, res) => {
  const { uid, email, name } = req.body;

  try {
    // Check if user already exists
    const existing = await User.findOne({ uid });
    if (existing) {
      return res.status(200).json({ message: "User already exists", user: existing });
    }

    const newUser = new User({
      uid,
      email,
      displayName: name
    });

    await newUser.save();
    res.status(201).json({ message: "User created", user: newUser });
  } catch (err) {
    console.error("Register error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
});

// GET /api/auth/me
// Get current logged-in user's profile
router.get("/me", verifyToken, async (req, res) => {
  try {
    const user = await User.findOne({ uid: req.user.uid });
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// POST /api/auth/follow/:uid
// Follow or unfollow a user
router.post("/follow/:uid", verifyToken, async (req, res) => {
  const targetUid = req.params.uid;
  const currentUid = req.user.uid;

  if (targetUid === currentUid)
    return res.status(400).json({ message: "You cannot follow yourself" });

  try {
    const currentUser = await User.findOne({ uid: currentUid });
    const targetUser = await User.findOne({ uid: targetUid });

    if (!currentUser || !targetUser)
      return res.status(404).json({ message: "User not found" });

    const isFollowing = currentUser.following.includes(targetUid);

    if (isFollowing) {
      // Unfollow
      currentUser.following = currentUser.following.filter(u => u !== targetUid);
      targetUser.followers = targetUser.followers.filter(u => u !== currentUid);
    } else {
      // Follow
      currentUser.following.push(targetUid);
      targetUser.followers.push(currentUid);
    }

    await currentUser.save();
    await targetUser.save();

    res.json({ following: !isFollowing });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;