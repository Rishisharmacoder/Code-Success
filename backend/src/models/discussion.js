const mongoose = require("mongoose");

const replySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "user", required: true },
    authorName: { type: String, required: true },
    text: { type: String, required: true },
  },
  { timestamps: true },
);

const discussionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "user", required: true },
    authorName: { type: String, required: true },
    title: { type: String, required: true },
    body: { type: String, required: true },
    category: { type: String, default: "General Discussion" },
    upvotes: { type: Number, default: 0 },
    upvotedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: "user" }],
    replies: [replySchema],
  },
  { timestamps: true },
);

module.exports = mongoose.model("discussion", discussionSchema);
