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
  getChatHistory,
  saveMessage,
  exportChatHistory
};
