const express = require("express");
const userMiddleware = require("../middleware/userMiddleware");
const { listMessages, sendMessage } = require("../controllers/communityChatController");

const router = express.Router();

router.get("/messages", userMiddleware, listMessages);
router.post("/messages", userMiddleware, sendMessage);

module.exports = router;
