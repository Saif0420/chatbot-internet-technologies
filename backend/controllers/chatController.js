const Chat = require("../models/Chat");

const createChat = async (req, res) => {
  const { userId, sessionId } = req.params;
  const { title } = req.body;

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
};

const getAllChats = async (req, res) => {
  const { userId } = req.params;
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  const total = await Chat.countDocuments({ userId });

  const chats = await Chat.find({ userId })
    .sort({ isPinned: -1, createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .select("-messages");

  res.status(200).json({
    success: true,
    message: "Chats fetched successfully",
    data: chats,
    pagination: {
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
    },
  });
};

const getSingleChat = async (req, res) => {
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
};


const getChatHistory = (req, res) => {
  console.log("Get chat history logic will go here");
  res.status(200).json({ message: "Chat history route" });
};

const saveMessage = (req, res) => {
  console.log("Save message logic will go here");
  res.status(200).json({ message: "Save message route" });
};

const exportChatHistory = (req, res) => {
  console.log("Export chat history logic will go here");
  res.status(200).json({ message: "Export chat history route" });
};

module.exports = {
  createChat,
  getAllChats,
  getSingleChat,
  getChatHistory,
  saveMessage,
  exportChatHistory
};
