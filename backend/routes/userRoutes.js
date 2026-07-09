const express = require("express");
const router = express.Router();
const protect = require("../middleware/auth");
const { authLimiter } = require("../middleware/rateLimiter");


const { getUsers, getMe, signup, signin, signout, getPreferences, updatePreferences, resetPreferences, getProfile, updateEmail, updatePassword, getUserById, deleteAccount  } = require("../controllers/userController");


router.get("/", getUsers);
router.get("/me", protect, getMe);
router.post("/signup", signup);
router.post("/signin", signin);
router.post("/signout", signout);
router.get("/preferences", protect, getPreferences);
router.put("/preferences", protect, updatePreferences);
router.delete("/preferences", protect, resetPreferences);
router.get("/profile", protect, getProfile);
router.put("/profile/email", protect, updateEmail);
router.put("/profile/password", protect, updatePassword);
router.get("/:id", protect, getUserById);
router.delete("/delete", protect, deleteAccount);
router.post("/signup", authLimiter, signup);
router.post("/signin", authLimiter, signin);


module.exports = router;