const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);

const express = require('express')
const http = require('http');
const app = express();
require('dotenv').config();
const main =  require('./config/db')
const cookieParser =  require('cookie-parser');
const authRouter = require("./routes/userAuth");
const redisClient = require('./config/redis');
const problemRouter = require("./routes/problemCreator");
const submitRouter = require("./routes/submit")
const aiRouter = require("./routes/aiChatting")
const videoRouter = require("./routes/videoCreator");
const discussionRouter = require("./routes/discussion");
const communityRouter = require("./routes/community");
const contestRouter = require("./routes/contest");
const cors = require('cors')
const { setupInterviewWebSocket } = require('./interviewServer');
const { setupCommunityChatWebSocket } = require('./communityChatServer');

app.use(cors({
    origin: function (origin, callback) {
        const allowed = [/^http:\/\/localhost:\d+$/];
        if (!origin || allowed.some((r) => r.test(origin))) {
            callback(null, true);
        } else {
            callback(new Error("Not allowed by CORS"));
        }
    },
    credentials: true 
}))

app.use(express.json());
app.use(cookieParser());

app.use('/user',authRouter);
app.use('/problem',problemRouter);
app.use('/submission',submitRouter);
app.use('/ai',aiRouter);
app.use("/video",videoRouter);
app.use("/discuss", discussionRouter);
app.use("/community", communityRouter);
app.use("/contest", contestRouter);


const InitalizeConnection = async ()=>{
    try{

        await main();
        console.log("MongoDB Connected");

        try {
            await redisClient.connect();
            console.log("Redis Connected");
        } catch (redisErr) {
            console.warn("⚠️  Redis connection failed (continuing without Redis):", redisErr.message);
        }

        const server = http.createServer(app);
        setupInterviewWebSocket(server);
        setupCommunityChatWebSocket(server);
        
        server.listen(process.env.PORT, ()=>{
            console.log("Server listening at port number: "+ process.env.PORT);
        })

    }
    catch(err){
        console.log("Error: "+err);
    }
}


InitalizeConnection();

