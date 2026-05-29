const Contest = require("../models/contest");
const Problem = require("../models/problem");

const listContests = async (req, res) => {
  try {
    const now = new Date();
    const contests = await Contest.find({})
      .sort({ startsAt: 1 })
      .populate("problemIds", "_id title difficulty tags");
    const withStatus = contests.map((c) => {
      const obj = c.toObject();
      let status = "upcoming";
      if (now >= c.startsAt && now <= c.endsAt) status = "live";
      if (now > c.endsAt) status = "past";
      obj.status = status;
      obj.isRegistered = req.result?._id
        ? c.registeredUsers.some((id) => id.toString() === req.result._id.toString())
        : false;
      obj.registeredCount = c.registeredUsers.length;
      return obj;
    });
    res.status(200).json(withStatus);
  } catch (err) {
    res.status(500).json({ message: "Failed to load contests" });
  }
};

const registerContest = async (req, res) => {
  try {
    const contest = await Contest.findById(req.params.id);
    if (!contest) return res.status(404).json({ message: "Contest not found" });
    const uid = req.result._id;
    if (!contest.registeredUsers.some((id) => id.toString() === uid.toString())) {
      contest.registeredUsers.push(uid);
      await contest.save();
    }
    res.status(200).json(contest);
  } catch (err) {
    res.status(500).json({ message: "Registration failed" });
  }
};

const createContest = async (req, res) => {
  try {
    const { title, description, problemIds, startsAt, endsAt, image } = req.body;
    if (!title || !startsAt || !endsAt || !problemIds?.length) {
      return res.status(400).json({ message: "Missing required fields" });
    }
    const contest = await Contest.create({
      title,
      description: description || "",
      image: image || "",
      problemIds,
      startsAt: new Date(startsAt),
      endsAt: new Date(endsAt),
      createdBy: req.result._id,
    });
    res.status(201).json(contest);
  } catch (err) {
    res.status(500).json({ message: "Failed to create contest: " + err.message });
  }
};

const uploadContestImage = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: "No file uploaded" });

    const cloudinary = require('../config/cloudinary');
    const result = await cloudinary.uploader.upload(req.file.path, {
      folder: 'code-success/contests',
      width: 1200,
      height: 600,
      crop: 'fill',
    });

    res.status(200).json({ url: result.secure_url, message: "Image uploaded" });
  } catch (err) {
    res.status(500).json({ message: "Upload failed: " + err.message });
  }
};

const updateContest = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, problemIds, startsAt, endsAt, image } = req.body;
    if (!title || !startsAt || !endsAt) {
      return res.status(400).json({ message: "Title, start and end time are required" });
    }
    const contest = await Contest.findByIdAndUpdate(
      id,
      {
        title,
        description: description || "",
        image: image || "",
        problemIds: problemIds || [],
        startsAt: new Date(startsAt),
        endsAt: new Date(endsAt),
      },
      { new: true, runValidators: true }
    );
    if (!contest) return res.status(404).json({ message: "Contest not found" });
    res.status(200).json(contest);
  } catch (err) {
    res.status(500).json({ message: "Failed to update contest: " + err.message });
  }
};

const deleteContest = async (req, res) => {
  try {
    const { id } = req.params;
    const contest = await Contest.findByIdAndDelete(id);
    if (!contest) return res.status(404).json({ message: "Contest not found" });
    res.status(200).json({ message: "Contest deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete contest: " + err.message });
  }
};

module.exports = { listContests, registerContest, createContest, uploadContestImage, updateContest, deleteContest };
