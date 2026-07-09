const mongoose = require("mongoose");

const chatSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    sessionId: {
      type: String,
      required: true
    },
    title: {
      type: String,
      default: "New Chat"
    },
    isPinned: {
      type: Boolean,
      default: false
    },
    isExported: {
      type: Boolean,
      default: false
    },
    messageLimit: {
      type: Number,
      default: 100
    },
    messages: [
      {
        role: {
          type: String,
          enum: ["user", "bot"],
          required: true
        },
        content: {
          type: String,
          required: true
        },
        timestamp: {
          type: Date,
          default: Date.now
        },
        isRead: {
          type: Boolean,
          default: false
        }
      }

    ]
  },
  { timestamps: true }
);

chatSchema.index({ userId: 1, createdAt: -1 });
chatSchema.index({ userId: 1, isPinned: -1 });

module.exports = mongoose.model("Chat", chatSchema);