const express = require("express");
const router = express.Router();
const protect = require("../middleware/auth");
const { chatLimiter } = require("../middleware/rateLimiter");
const { createChat, getAllChats, getSingleChat, getChatHistory, saveMessage, exportChatHistory, deleteChat, clearMessages, renameChat, pinChat, searchChats, markAsRead } = require("../controllers/chatController");

router.use(chatLimiter);

router.post("/:userId/sessions/:sessionId", protect, createChat);
router.get("/:userId", protect, getAllChats);
router.get("/:userId/sessions/:sessionId", protect, getChatHistory);
router.get("/:userId/sessions/:sessionId/single", protect, getSingleChat);
router.post("/:userId/sessions/:sessionId/message", protect, saveMessage);
router.get("/:userId/sessions/:sessionId/export", protect, exportChatHistory);
router.delete("/:userId/sessions/:sessionId", protect, deleteChat);
router.delete("/:userId/sessions/:sessionId/messages", protect, clearMessages);
router.put("/:userId/sessions/:sessionId/rename", protect, renameChat);
router.put("/:userId/sessions/:sessionId/pin", protect, pinChat);
router.get("/:userId/search", protect, searchChats);
router.put("/:userId/sessions/:sessionId/read", protect, markAsRead);

module.exports = router;
