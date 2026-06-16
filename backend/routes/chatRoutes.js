const express = require("express");
const router = express.Router();

const { getChatHistory, saveMessage } = require("../controllers/chatController");

router.get("/:userId", getChatHistory);
router.post("/:userId/message", saveMessage);

module.exports = router;
