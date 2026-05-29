const mongoose = require("mongoose");

const contestSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, default: "" },
    image: { type: String, default: "" },
    problemIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "problem" }],
    startsAt: { type: Date, required: true },
    endsAt: { type: Date, required: true },
    registeredUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: "user" }],
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "user" },
  },
  { timestamps: true },
);

module.exports = mongoose.model("contest", contestSchema);
