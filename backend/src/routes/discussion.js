const express = require("express");
const userMiddleware = require("../middleware/userMiddleware");
const {
  listPosts,
  createPost,
  addReply,
  upvotePost,
  categoryCounts,
} = require("../controllers/discussionController");

const router = express.Router();

router.get("/posts", listPosts);
router.get("/categories", categoryCounts);
router.post("/posts", userMiddleware, createPost);
router.post("/posts/:id/reply", userMiddleware, addReply);
router.post("/posts/:id/upvote", userMiddleware, upvotePost);

module.exports = router;
