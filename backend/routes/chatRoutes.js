const express = require("express");
const router = express.Router();
const protect = require("../middleware/auth");
const { createChat, getAllChats, getSingleChat, getChatHistory, saveMessage, exportChatHistory } = require("../controllers/chatController");

router.post("/:userId/sessions/:sessionId", protect, createChat);
router.get("/:userId", protect, getAllChats);
router.get("/:userId/sessions/:sessionId", protect, getChatHistory);
router.get("/:userId/sessions/:sessionId/single", protect, getSingleChat);
router.post("/:userId/sessions/:sessionId/message", protect, saveMessage);
router.get("/:userId/sessions/:sessionId/export", protect, exportChatHistory);

module.exports = router;
