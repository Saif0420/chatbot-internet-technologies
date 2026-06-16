const express = require("express");
const router = express.Router();

const { getUsers, signup, signin } = require("../controllers/userController");

router.get("/", getUsers);
router.post("/signup", signup);
router.post("/signin", signin);

module.exports = router;