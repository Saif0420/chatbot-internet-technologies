const express = require("express");
const router = express.Router();
const protect = require("../middleware/auth");

const { getUsers, getMe, signup, signin, signout } = require("../controllers/userController");



router.get("/", getUsers);
router.get("/me", protect, getMe);
router.post("/signup", signup);
router.post("/signin", signin);
router.post("/signout", signout);

module.exports = router;