const ChatMessage = require("../models/chatMessage");

const listMessages = async (req, res) => {
  try {
    const channel = req.query.channel || "general";
    const messages = await ChatMessage.find({ channel }).sort({ createdAt: 1 }).limit(200);
    res.status(200).json(messages);
  } catch (err) {
    res.status(500).json({ message: "Failed to load messages" });
  }
};

const sendMessage = async (req, res) => {
  try {
    const { text, channel } = req.body;
    if (!text?.trim() || text.trim().length < 2) {
      return res.status(400).json({ message: "Message too short" });
    }
    const msg = await ChatMessage.create({
      channel: channel || "general",
      userId: req.result._id,
      authorName: req.result.firstName,
      text: text.trim(),
    });
    res.status(201).json(msg);
  } catch (err) {
    res.status(500).json({ message: "Failed to send message" });
  }
};

module.exports = { listMessages, sendMessage };
