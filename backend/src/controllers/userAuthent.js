const redisClient = require("../config/redis");
const User =  require("../models/user")
const validate = require('../utils/validator');
const bcrypt = require("bcrypt");
const jwt = require('jsonwebtoken');
const Submission = require("../models/submission")


const register = async (req,res)=>{
    
    try{
        // validate the data;

      validate(req.body); 
      const {firstName, emailId, password}  = req.body;

      req.body.password = await bcrypt.hash(password, 10);
      req.body.role = 'user'
    //
    
     const user =  await User.create(req.body);
     const token =  jwt.sign({_id:user._id , emailId:emailId, role:'user'},process.env.JWT_KEY,{expiresIn: 60*60});
      const reply = {
        firstName: user.firstName,
        emailId: user.emailId,
        _id: user._id,
        role:user.role,
        avatar: user.avatar || '',
    }
    
     res.cookie('token',token,{maxAge: 60*60*1000});
     res.status(201).json({
        user:reply,
        message:"Loggin Successfully"
    })
    }
    catch(err){
        res.status(400).send("Error: "+err);
    }
}


const login = async (req,res)=>{

    try{
        const {emailId, password} = req.body;

        if(!emailId)
            throw new Error("Invalid Credentials");
        if(!password)
            throw new Error("Invalid Credentials");

        const user = await User.findOne({emailId});

        const match = await bcrypt.compare(password,user.password);

        if(!match)
            throw new Error("Invalid Credentials");

        const reply = {
            firstName: user.firstName,
            emailId: user.emailId,
            _id: user._id,
            role:user.role,
            avatar: user.avatar || '',
        }

        const token =  jwt.sign({_id:user._id , emailId:emailId, role:user.role},process.env.JWT_KEY,{expiresIn: 60*60});
        res.cookie('token',token,{maxAge: 60*60*1000});
        res.status(201).json({
            user:reply,
            message:"Loggin Successfully"
        })
    }
    catch(err){
        res.status(401).send("Error: "+err);
    }
}


// logOut feature

const logout = async(req,res)=>{

    try{
        const {token} = req.cookies;
        const payload = jwt.decode(token);


        await redisClient.set(`token:${token}`,'Blocked');
        await redisClient.expireAt(`token:${token}`,payload.exp);
    //    Token add kar dung Redis ke blockList
    //    Cookies ko clear kar dena.....

    res.cookie("token",null,{expires: new Date(Date.now())});
    res.send("Logged Out Succesfully");

    }
    catch(err){
       res.status(503).send("Error: "+err);
    }
}


const adminRegister = async(req,res)=>{
    try{
        // validate the data;
    //   if(req.result.role!='admin')
    //     throw new Error("Invalid Credentials");  
      validate(req.body); 
      const {firstName, emailId, password}  = req.body;

      req.body.password = await bcrypt.hash(password, 10);
    //
    
     const user =  await User.create(req.body);
     const token =  jwt.sign({_id:user._id , emailId:emailId, role:user.role},process.env.JWT_KEY,{expiresIn: 60*60});
     res.cookie('token',token,{maxAge: 60*60*1000});
     res.status(201).send("User Registered Successfully");
    }
    catch(err){
        res.status(400).send("Error: "+err);
    }
}

const deleteProfile = async(req,res)=>{
  
    try{
       const userId = req.result._id;
      
    // userSchema delete
    await User.findByIdAndDelete(userId);

    // Submission se bhi delete karo...
    
    // await Submission.deleteMany({userId});
    
    res.status(200).send("Deleted Successfully");

    }
    catch(err){
      
        res.status(500).send("Internal Server Error");
    }
}


const socialLogin = async (req, res) => {
  try {
    const { email, displayName, uid } = req.body;
    if (!email || !uid) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    let user = await User.findOne({ emailId: email });
    if (!user) {
      let rawName = displayName || email.split("@")[0];
      if (rawName.length < 3) rawName = rawName.padEnd(3, '_');
      if (rawName.length > 20) rawName = rawName.substring(0, 20);

      user = await User.create({
        firstName: rawName,
        emailId: email,
        password: await bcrypt.hash(uid, 10),
        role: "user",
      });
    }

    const token = jwt.sign(
      { _id: user._id, emailId: user.emailId, role: user.role },
      process.env.JWT_KEY,
      { expiresIn: 60 * 60 },
    );

    const reply = {
      firstName: user.firstName,
      emailId: user.emailId,
      _id: user._id,
      role: user.role,
      avatar: user.avatar || '',
    };

    res.cookie("token", token, { maxAge: 60 * 60 * 1000 });
    res.status(200).json({ user: reply, message: "Logged in successfully" });
  } catch (err) {
    res.status(500).json({ message: "Social login failed: " + err.message });
  }
};

const updateProfile = async (req, res) => {
  try {
    const allowed = ["firstName", "lastName", "bio", "avatar", "socialLinks", "preferences"];
    const updates = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }
    if (updates.lastName === "") delete updates.lastName;
    const user = await User.findByIdAndUpdate(req.result._id, updates, { new: true, runValidators: true });
    if (!user) return res.status(404).json({ message: "User not found" });
    res.status(200).json({
      user: {
        firstName: user.firstName,
        lastName: user.lastName,
        emailId: user.emailId,
        _id: user._id,
        role: user.role,
        bio: user.bio,
        avatar: user.avatar,
        socialLinks: user.socialLinks,
        preferences: user.preferences,
        xp: user.xp,
        coins: user.coins,
        streak: user.streak,
        level: user.level,
        badges: user.badges,
      },
      message: "Profile updated",
    });
  } catch (err) {
    res.status(500).json({ message: "Failed to update profile: " + err.message });
  }
};

const uploadAvatar = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: "No file uploaded" });

    const cloudinary = require('../config/cloudinary');
    const result = await cloudinary.uploader.upload(req.file.path, {
      folder: 'code-success/avatars',
      width: 300,
      height: 300,
      crop: 'fill',
    });

    const user = await User.findByIdAndUpdate(
      req.result._id,
      { avatar: result.secure_url },
      { new: true }
    );

    res.status(200).json({ avatar: user.avatar, message: "Avatar updated" });
  } catch (err) {
    res.status(500).json({ message: "Upload failed: " + err.message });
  }
};

module.exports = {register, login,logout,adminRegister,deleteProfile, socialLogin, updateProfile, uploadAvatar};