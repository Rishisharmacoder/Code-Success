const User = require("../models/user");
const Problem = require("../models/problem");
const Submission = require("../models/submission");

async function acceptanceByProblem() {
  return Submission.aggregate([
    {
      $group: {
        _id: "$problemId",
        totalSubmissions: { $sum: 1 },
        acceptedSubmissions: {
          $sum: { $cond: [{ $eq: ["$status", "accepted"] }, 1, 0] },
        },
      },
    },
  ]);
}

const getDashboard = async (req, res) => {
  try {
    const userId = req.result._id;
    const [user, allProblems, submissions, acceptanceStats] = await Promise.all([
      User.findById(userId).populate({
        path: "problemSolved",
        select: "_id title difficulty tags",
      }),
      Problem.find({}).select("_id title difficulty tags"),
      Submission.find({ userId }).sort({ createdAt: -1 }).limit(20),
      acceptanceByProblem(),
    ]);

    const solved = user.problemSolved || [];
    const solvedIds = new Set(solved.map((p) => p._id.toString()));

    const attemptedIds = new Set();
    submissions.forEach((s) => {
      if (!solvedIds.has(s.problemId.toString())) attemptedIds.add(s.problemId.toString());
    });

    const attempted = allProblems.filter((p) => attemptedIds.has(p._id.toString()));

    const byDiff = { easy: { solved: 0, total: 0 }, medium: { solved: 0, total: 0 }, hard: { solved: 0, total: 0 } };
    allProblems.forEach((p) => {
      if (byDiff[p.difficulty]) byDiff[p.difficulty].total++;
    });
    solved.forEach((p) => {
      if (byDiff[p.difficulty]) byDiff[p.difficulty].solved++;
    });

    const acceptedCount = submissions.filter((s) => s.status === "accepted").length;
    const accuracy =
      submissions.length > 0 ? Math.round((acceptedCount / submissions.length) * 1000) / 10 : 0;

    const recentSubmissions = await Submission.find({ userId })
      .sort({ createdAt: -1 })
      .limit(10)
      .populate("problemId", "title difficulty");

    res.status(200).json({
      user: {
        firstName: user.firstName,
        emailId: user.emailId,
        role: user.role,
      },
      solved,
      attempted,
      totals: {
        solved: solved.length,
        total: allProblems.length,
        completionPct: allProblems.length
          ? Math.round((solved.length / allProblems.length) * 100)
          : 0,
      },
      byDifficulty: byDiff,
      accuracy,
      acceptedSubmissions: acceptedCount,
      totalSubmissions: submissions.length,
      recentSubmissions,
      continueLearning: solved.slice(0, 2),
      recommended: allProblems.filter((p) => !solvedIds.has(p._id.toString())).slice(0, 4),
      gameStats: {
        xp: user.xp,
        coins: user.coins,
        streak: user.streak,
        level: user.level,
        badges: user.badges,
        roundsWon: acceptedCount,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to load dashboard" });
  }
};

const getProfile = async (req, res) => {
  try {
    const userId = req.result._id;
    const [user, allProblems, submissions] = await Promise.all([
      User.findById(userId).populate({
        path: "problemSolved",
        select: "_id title difficulty tags",
      }),
      Problem.find({}).select("difficulty"),
      Submission.find({ userId }).sort({ createdAt: -1 }),
    ]);

    const solved = user.problemSolved || [];
    const byDiff = {
      easy: { solved: 0, total: 0 },
      medium: { solved: 0, total: 0 },
      hard: { solved: 0, total: 0 },
    };
    allProblems.forEach((p) => {
      if (byDiff[p.difficulty]) byDiff[p.difficulty].total++;
    });
    solved.forEach((p) => {
      if (byDiff[p.difficulty]) byDiff[p.difficulty].solved++;
    });

    const acceptedCount = submissions.filter((s) => s.status === "accepted").length;
    const accuracy =
      submissions.length > 0 ? Math.round((acceptedCount / submissions.length) * 1000) / 10 : 0;

    const recentSubmissions = await Submission.find({ userId })
      .sort({ createdAt: -1 })
      .limit(15)
      .populate("problemId", "title difficulty");

    const activityByDay = {};
    submissions.forEach((s) => {
      const day = s.createdAt.toISOString().slice(0, 10);
      activityByDay[day] = (activityByDay[day] || 0) + 1;
    });

    res.status(200).json({
      user: {
        firstName: user.firstName,
        emailId: user.emailId,
        role: user.role,
        _id: user._id,
        bio: user.bio,
        avatar: user.avatar,
        socialLinks: user.socialLinks,
        preferences: user.preferences,
      },
      solved,
      problemsSolvedCount: solved.length,
      byDifficulty: byDiff,
      accuracy,
      totalSubmissions: submissions.length,
      acceptedSubmissions: acceptedCount,
      recentSubmissions,
      activityByDay,
      gameStats: {
        xp: user.xp,
        coins: user.coins,
        streak: user.streak,
        level: user.level,
        badges: user.badges,
        roundsWon: acceptedCount,
      },
    });
  } catch (err) {
    res.status(500).json({ message: "Failed to load profile" });
  }
};

const getPublicStats = async (req, res) => {
  try {
    const [problemCount, userCount, solvedAgg] = await Promise.all([
      Problem.countDocuments(),
      User.countDocuments(),
      Submission.countDocuments({ status: "accepted" }),
    ]);
    res.status(200).json({ problemCount, userCount, solvedSubmissions: solvedAgg });
  } catch (err) {
    res.status(500).json({ message: "Failed to load stats" });
  }
};

const getLeaderboard = async (req, res) => {
  try {
    const users = await User.find({ role: 'user' })
      .select("firstName avatar xp level streak badges problemSolved")
      .sort({ xp: -1 })
      .limit(50);

    const userIds = users.map(u => u._id);

    const submissionStats = await Submission.aggregate([
      { $match: { userId: { $in: userIds } } },
      {
        $group: {
          _id: "$userId",
          totalSubmissions: { $sum: 1 },
          acceptedSubmissions: { $sum: { $cond: [{ $eq: ["$status", "accepted"] }, 1, 0] } }
        }
      }
    ]);
    const statsMap = Object.fromEntries(submissionStats.map(s => [s._id.toString(), s]));

    const leaderboard = users.map((u, i) => {
      const stats = statsMap[u._id.toString()] || { totalSubmissions: 0, acceptedSubmissions: 0 };
      return {
        rank: i + 1,
        firstName: u.firstName,
        avatar: u.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(u.firstName)}&background=6366f1&color=fff`,
        xp: u.xp,
        level: u.level,
        streak: u.streak,
        solved: u.problemSolved?.length || 0,
        totalSubmissions: stats.totalSubmissions,
        acceptedSubmissions: stats.acceptedSubmissions,
        badges: u.badges?.length || 0,
      };
    });

    leaderboard.sort((a, b) => b.solved - a.solved || b.xp - a.xp);
    leaderboard.forEach((u, i) => { u.rank = i + 1; });

    res.status(200).json(leaderboard);
  } catch (err) {
    res.status(500).json({ message: "Failed to load leaderboard" });
  }
};

module.exports = { getDashboard, getProfile, getPublicStats, acceptanceByProblem, getLeaderboard };
