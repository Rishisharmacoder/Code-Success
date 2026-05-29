const mongoose = require("mongoose");

const chatMessageSchema = new mongoose.Schema(
  {
    channel: { type: String, default: "general", index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "user", required: true },
    authorName: { type: String, required: true },
    text: { type: String, required: true },
  },
  { timestamps: true },
);

module.exports = mongoose.model("chatMessage", chatMessageSchema);
