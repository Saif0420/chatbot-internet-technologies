const Chat = require("../models/Chat");
const asyncWrapper = require("../utils/asyncWrapper");

const createChat = asyncWrapper(async (req, res) => {
  const { userId, sessionId } = req.params;
  const title = req.body?.title || "New Chat";

  const existingChat = await Chat.findOne({ sessionId });
  if (existingChat) {
    return res.status(409).json({ success: false, message: "Chat with this session ID already exists" });
  }

  const chat = await Chat.create({
    userId,
    sessionId,
    title: title || "New Chat",
  });

  res.status(201).json({
    success: true,
    message: "Chat created successfully",
    data: chat,
  });
});

const getAllChats = asyncWrapper(async (req, res) => {
  const { userId } = req.params;
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  const total = await Chat.countDocuments({ userId });

  const chats = await Chat.find({ userId })
    .sort({ isPinned: -1, createdAt: -1 })
    .skip(skip)
    .limit(limit);

  const formatted = chats.map((chat) => {
    const lastMessage = chat.messages[chat.messages.length - 1] || null;
    const unreadCount = chat.messages.filter((m) => !m.isRead && m.role === "bot").length;

    return {
      _id: chat._id,
      userId: chat.userId,
      sessionId: chat.sessionId,
      title: chat.title,
      isPinned: chat.isPinned,
      lastMessage: lastMessage
        ? { role: lastMessage.role, content: lastMessage.content, timestamp: lastMessage.timestamp }
        : null,
      unreadCount,
      createdAt: chat.createdAt,
      updatedAt: chat.updatedAt,
    };
  });

  res.status(200).json({
    success: true,
    message: "Chats fetched successfully",
    data: formatted,
    pagination: {
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
    },
  });
});

const getSingleChat = asyncWrapper(async (req, res) => {
  const { userId, sessionId } = req.params;

  const chat = await Chat.findOne({ userId, sessionId });
  if (!chat) {
    return res.status(404).json({ success: false, message: "Chat not found" });
  }

  res.status(200).json({
    success: true,
    message: "Chat fetched successfully",
    data: chat,
  });
});

const renameChat = asyncWrapper(async (req, res) => {
  const { userId, sessionId } = req.params;
  const { title } = req.body;

  if (!title) {
    return res.status(400).json({ success: false, message: "Title is required" });
  }

  const chat = await Chat.findOneAndUpdate(
    { userId, sessionId },
    { title },
    { new: true }
  );

  if (!chat) {
    return res.status(404).json({ success: false, message: "Chat not found" });
  }

  res.status(200).json({
    success: true,
    message: "Chat renamed successfully",
    data: chat,
  });
});

const pinChat = asyncWrapper(async (req, res) => {
  const { userId, sessionId } = req.params;

  const chat = await Chat.findOne({ userId, sessionId });
  if (!chat) {
    return res.status(404).json({ success: false, message: "Chat not found" });
  }

  chat.isPinned = !chat.isPinned;
  await chat.save();

  res.status(200).json({
    success: true,
    message: chat.isPinned ? "Chat pinned successfully" : "Chat unpinned successfully",
    data: chat,
  });
});

const searchChats = asyncWrapper(async (req, res) => {
  const { userId } = req.params;
  const { query } = req.query;

  if (!query) {
    return res.status(400).json({ success: false, message: "Search query is required" });
  }

  const chats = await Chat.find({
    userId,
    title: { $regex: query, $options: "i" },
  }).select("-messages");

  res.status(200).json({
    success: true,
    message: "Chats fetched successfully",
    data: chats,
  });
});

const markAsRead = asyncWrapper(async (req, res) => {
  const { userId, sessionId } = req.params;

  const chat = await Chat.findOne({ userId, sessionId });
  if (!chat) {
    return res.status(404).json({ success: false, message: "Chat not found" });
  }

  chat.messages = chat.messages.map((m) => ({ ...m.toObject(), isRead: true }));
  await chat.save();

  res.status(200).json({
    success: true,
    message: "Messages marked as read successfully",
  });
});

const getChatHistory = async (req, res) => {
  const { userId, sessionId } = req.params;

  try {
    const chat = await Chat.findOne({ userId, sessionId });
    if (!chat) {
      return res.status(404).json({ success: false, message: "Chat not found" });
    }

    res.status(200).json({
      success: true,
      message: "Chat history fetched successfully",
      data: chat.messages,
    });
  } catch (error) {
    console.error("Error fetching chat history:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

const saveMessage = asyncWrapper(async (req, res) => {
  const { userId, sessionId } = req.params;
  const { role, content } = req.body;

  if (!role || !content) {
    return res.status(400).json({ success: false, message: "Role and content are required" });
  }

  if (!["user", "bot"].includes(role)) {
    return res.status(400).json({ success: false, message: "Role must be either user or bot" });
  }

  const chat = await Chat.findOne({ userId, sessionId });
  if (!chat) {
  return res.status(404).json({ success: false, message: "Chat not found" });
  }

  if (chat.messages.length >= chat.messageLimit) {
  return res.status(400).json({ success: false, message: `Message limit of ${chat.messageLimit} reached for this chat` });
  }

  chat.messages.push({ role, content, timestamp: new Date() });
  await chat.save();

  res.status(201).json({
    success: true,
    message: "Message saved successfully",
    data: chat.messages[chat.messages.length - 1],
  });
});

const exportChatHistory = async (req, res) => {
  const { userId, sessionId } = req.params;

  try {
    const chat = await Chat.findOne({ userId, sessionId });
    if (!chat) {
      return res.status(404).json({ success: false, message: "Chat not found" });
    }

    const exportData = {
      sessionId: chat.sessionId,
      title: chat.title,
      exportedAt: new Date().toISOString(),
      messages: chat.messages
    };

    res.setHeader('Content-disposition', `attachment; filename=chat-export-${sessionId}.json`);
    res.setHeader('Content-type', 'application/json');
    res.status(200).send(JSON.stringify(exportData, null, 2));
  } catch (error) {
    console.error("Error exporting chat history:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};


const deleteChat = asyncWrapper(async (req, res) => {
  const { userId, sessionId } = req.params;

  const chat = await Chat.findOneAndDelete({ userId, sessionId });
  if (!chat) {
    return res.status(404).json({ success: false, message: "Chat not found" });
  }

  res.status(200).json({
    success: true,
    message: "Chat deleted successfully",
  });
});

const clearMessages = asyncWrapper(async (req, res) => {
  const { userId, sessionId } = req.params;

  const chat = await Chat.findOne({ userId, sessionId });
  if (!chat) {
    return res.status(404).json({ success: false, message: "Chat not found" });
  }

  chat.messages = [];
  await chat.save();

  res.status(200).json({
    success: true,
    message: "Chat messages cleared successfully",
  });
});

module.exports = {
  createChat,
  getAllChats,
  getSingleChat,
  getChatHistory,
  saveMessage,
  exportChatHistory,
  deleteChat,
  clearMessages,
  renameChat,
  pinChat,
  searchChats,
  markAsRead,
};
