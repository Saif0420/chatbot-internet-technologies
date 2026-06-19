const express = require("express");
const router = express.Router();

const { getChatHistory, saveMessage, exportChatHistory } = require("../controllers/chatController");

router.get("/:userId/sessions/:sessionId", getChatHistory);
router.post("/:userId/sessions/:sessionId/message", saveMessage);
router.get("/:userId/sessions/:sessionId/export", exportChatHistory);

module.exports = router;
