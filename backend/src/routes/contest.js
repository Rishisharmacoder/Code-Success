const express = require("express");
const userMiddleware = require("../middleware/userMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");
const {
  listContests,
  registerContest,
  createContest,
  uploadContestImage,
  updateContest,
  deleteContest,
} = require("../controllers/contestController");
const upload = require("../middleware/upload");

const router = express.Router();

router.get("/all", listContests);
router.post("/register/:id", userMiddleware, registerContest);
router.post("/create", adminMiddleware, createContest);
router.put("/update/:id", adminMiddleware, updateContest);
router.delete("/delete/:id", adminMiddleware, deleteContest);
router.post("/upload-image", adminMiddleware, upload.single("image"), uploadContestImage);

module.exports = router;
