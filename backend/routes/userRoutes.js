const express = require("express");
const router = express.Router();

const { getUsers, signup, signin, signout } = require("../controllers/userController");

router.get("/", getUsers);
router.post("/signup", signup);
router.post("/signin", signin);
router.post("/signout", signout);

module.exports = router;