const Discussion = require("../models/discussion");

const listPosts = async (req, res) => {
  try {
    const { category, search } = req.query;
    const filter = {};
    if (category && category !== "all") filter.category = category;
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { body: { $regex: search, $options: "i" } },
      ];
    }
    const posts = await Discussion.find(filter).sort({ createdAt: -1 }).limit(100);
    res.status(200).json(posts);
  } catch (err) {
    res.status(500).json({ message: "Failed to load discussions" });
  }
};

const createPost = async (req, res) => {
  try {
    const { title, body, category } = req.body;
    if (!title?.trim() || !body?.trim()) {
      return res.status(400).json({ message: "Title and body are required" });
    }
    const post = await Discussion.create({
      userId: req.result._id,
      authorName: req.result.firstName,
      title: title.trim(),
      body: body.trim(),
      category: category || "General Discussion",
    });
    res.status(201).json(post);
  } catch (err) {
    res.status(500).json({ message: "Failed to create post" });
  }
};

const addReply = async (req, res) => {
  try {
    const { text } = req.body;
    if (!text?.trim()) return res.status(400).json({ message: "Reply text required" });
    const post = await Discussion.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });
    post.replies.push({
      userId: req.result._id,
      authorName: req.result.firstName,
      text: text.trim(),
    });
    await post.save();
    res.status(200).json(post);
  } catch (err) {
    res.status(500).json({ message: "Failed to add reply" });
  }
};

const upvotePost = async (req, res) => {
  try {
    const post = await Discussion.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });
    const uid = req.result._id.toString();
    const already = post.upvotedBy.some((id) => id.toString() === uid);
    if (!already) {
      post.upvotedBy.push(req.result._id);
      post.upvotes += 1;
      await post.save();
    }
    res.status(200).json(post);
  } catch (err) {
    res.status(500).json({ message: "Failed to upvote" });
  }
};

const categoryCounts = async (req, res) => {
  try {
    const counts = await Discussion.aggregate([
      { $group: { _id: "$category", count: { $sum: 1 } } },
    ]);
    const total = await Discussion.countDocuments();
    res.status(200).json({ total, categories: counts });
  } catch (err) {
    res.status(500).json({ message: "Failed to load categories" });
  }
};

module.exports = { listPosts, createPost, addReply, upvotePost, categoryCounts };
