const mongoose = require('mongoose');
const {Schema} = mongoose;

const userSchema = new Schema({
    firstName:{
        type: String,
        required: true,
        minLength:3,
        maxLength:20
    },
    lastName:{
        type:String,
        maxLength:20,
    },
    emailId:{
        type:String,
        required:true,
        unique:true,
        trim: true,
        lowercase:true,
        immutable: true,
    },
    age:{
        type:Number,
        min:6,
        max:80,
    },
    role:{
        type:String,
        enum:['user','admin'],
        default: 'user'
    },
    problemSolved:{
        type:[{
            type:Schema.Types.ObjectId,
            ref:'problem',
        }],
    },
    password:{
        type:String,
        required: true
    },
    bio:{
        type:String,
        maxLength:200,
        default:''
    },
    avatar:{
        type:String,
        default:''
    },
    socialLinks:{
        github:{type:String,default:''},
        linkedin:{type:String,default:''},
        website:{type:String,default:''},
    },
    preferences:{
        theme:{type:String,enum:['light','dark'],default:'dark'},
        editorFont:{type:String,default:'JetBrains Mono'},
    },
    xp:{type:Number,default:0},
    coins:{type:Number,default:0},
    streak:{type:Number,default:0},
    lastActiveDate:{type:String,default:''},
    level:{type:Number,default:1},
    badges:{type:[String],default:[]},
},{timestamps:true});

userSchema.post('findOneAndDelete', async function (userInfo) {
    if (userInfo) {
      await mongoose.model('submission').deleteMany({ userId: userInfo._id });
    }
});

function calcLevel(xp) {
    return Math.floor(Math.sqrt(xp / 100)) + 1;
}

function calcBadges(user) {
    const badges = [];
    const count = user.problemSolved?.length || 0;
    if (count >= 1) badges.push("First Solve");
    if (count >= 10) badges.push("Double Digits");
    if (count >= 25) badges.push("Problem Solver");
    if (count >= 50) badges.push("Half Century");
    if (count >= 100) badges.push("Century Club");
    if (user.streak >= 7) badges.push("Weekly Warrior");
    if (user.streak >= 30) badges.push("Monthly Legend");
    if (user.xp >= 1000) badges.push("XP Hunter");
    if (user.xp >= 5000) badges.push("XP Master");
    return badges;
}

userSchema.methods.updateStreak = function () {
    const today = new Date().toISOString().slice(0, 10);
    if (this.lastActiveDate === today) return;
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    this.streak = this.lastActiveDate === yesterday ? this.streak + 1 : 1;
    this.lastActiveDate = today;
};

userSchema.methods.addXp = function (amount) {
    this.xp += amount;
    this.level = calcLevel(this.xp);
    this.badges = calcBadges(this);
};

userSchema.methods.addCoins = function (amount) {
    this.coins += amount;
};

const User = mongoose.model("user",userSchema);

module.exports = User;
