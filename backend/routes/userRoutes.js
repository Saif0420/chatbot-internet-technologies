const express = require("express");
const router = express.Router();
const protect = require("../middleware/auth");
const { authLimiter } = require("../middleware/rateLimiter");
const { getUsers, getMe, signup, signin, signout, getPreferences, updatePreferences, resetPreferences, getProfile, updateEmail, updatePassword, getUserById, deleteAccount, updateProfileMode, getProfileMode } = require("../controllers/userController");

router.get("/", getUsers);
router.get("/me", protect, getMe);
router.get("/preferences", protect, getPreferences);
router.get("/profile", protect, getProfile);
router.get("/mode", protect, getProfileMode);
router.get("/:id", protect, getUserById);

router.post("/signup", authLimiter, signup);
router.post("/signin", authLimiter, signin);
router.post("/signout", signout);

router.put("/preferences", protect, updatePreferences);
router.put("/profile/email", protect, updateEmail);
router.put("/profile/password", protect, updatePassword);
router.put("/mode", protect, updateProfileMode);

router.delete("/preferences", protect, resetPreferences);
router.delete("/delete", protect, deleteAccount);

module.exports = router;