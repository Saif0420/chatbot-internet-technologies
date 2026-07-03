const { Server } = require("socket.io");
const Chat = require("../models/Chat");
const { handleUserMessage } = require("../../ai-logic/responseEngine");
const { resetSession } = require("../../ai-logic/convmemory");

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
      resetSession(sessionId);
      try {
        await Chat.deleteOne({ sessionId });
        console.log("Chat cleared for session:", sessionId);
      } catch (err) {
        console.error("Failed to delete chat history:", err);
      }
    });

    socket.on("send_message", async (data) => {
      const { userId, sessionId, content } = data;
      console.log("Message received from frontend:", content);

      try {
        let chat = await Chat.findOne({ sessionId });
        if (!chat) {
          chat = new Chat({ userId, sessionId, messages: [] });
        }

        chat.messages.push({ role: "user", content });
        await chat.save();

       


        const botMessage = handleUserMessage(content, sessionId);
        const responseText = botMessage.text;

        chat.messages.push({ role: "bot", content: responseText });
        await chat.save();

        setTimeout(() => {
          io.to(sessionId).emit("receive_message", { role: "bot", content: responseText });
        }, 1000);
      } catch (error) {
        console.error(error);
      }
    });
  });
};

module.exports = setupSocket;
