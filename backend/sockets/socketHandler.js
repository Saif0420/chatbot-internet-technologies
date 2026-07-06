const { Server } = require("socket.io");
const Chat = require("../models/Chat");
const { chat, resetChat } = require("../chatEngine");

const setupSocket = (server) => {
  const io = new Server(server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  });

  io.on("connection", (socket) => {
    socket.on("join_session", (sessionId) => {
      socket.join(sessionId);
    });

    socket.on("clear_chat", async (sessionId) => {
      resetChat(sessionId);
      try {
        await Chat.deleteOne({ sessionId });
      } catch (err) {
        console.error("Failed to delete chat history:", err);
      }
    });

    socket.on("send_message", async (data) => {
      const { userId, sessionId, content } = data;
      console.log("Message received from frontend:", content);

      try {
        let chatDoc = await Chat.findOne({ sessionId });
        if (!chatDoc) {
          chatDoc = new Chat({ userId, sessionId, messages: [] });
        }

        chatDoc.messages.push({ role: "user", content });
        await chatDoc.save();

        const replyText = await chat(sessionId, content);

        chatDoc.messages.push({ role: "bot", content: replyText });
        await chatDoc.save();

        setTimeout(() => {
          io.to(sessionId).emit("receive_message", { role: "bot", content: replyText });
        }, 1000);
      } catch (error) {
        console.error(error);
      }
    });
  });
};

module.exports = setupSocket;
