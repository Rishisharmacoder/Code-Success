const express = require('express');

const authRouter =  express.Router();
const {register, login,logout, adminRegister,deleteProfile, socialLogin, updateProfile} = require('../controllers/userAuthent')
const userMiddleware = require("../middleware/userMiddleware");
const adminMiddleware = require('../middleware/adminMiddleware');
const { getDashboard, getProfile, getPublicStats, getLeaderboard } = require('../controllers/userStatsController');
const upload = require('../middleware/upload');
const { uploadAvatar } = require('../controllers/userAuthent');

// Register
authRouter.post('/register', register);
authRouter.post('/login', login);
authRouter.post('/social-login', socialLogin);
authRouter.post('/logout', userMiddleware, logout);
authRouter.post('/admin/register', adminMiddleware ,adminRegister);
authRouter.delete('/deleteProfile',userMiddleware,deleteProfile);
authRouter.get('/check',userMiddleware,(req,res)=>{

    const reply = {
        firstName: req.result.firstName,
        emailId: req.result.emailId,
        _id:req.result._id,
        role:req.result.role,
        avatar: req.result.avatar,
    }

    res.status(200).json({
        user:reply,
        message:"Valid User"
    });
})
authRouter.get('/dashboard', userMiddleware, getDashboard);
authRouter.get('/profile', userMiddleware, getProfile);
authRouter.get('/public-stats', getPublicStats);
authRouter.put('/update-profile', userMiddleware, updateProfile);
authRouter.post('/upload-avatar', userMiddleware, upload.single('avatar'), uploadAvatar);
authRouter.get('/leaderboard', userMiddleware, getLeaderboard);

module.exports = authRouter;

// login
// logout
// GetProfile

