const {getLanguageById,submitBatch,submitToken} = require("../utils/problemUtility");
const Problem = require("../models/problem");
const User = require("../models/user");
const Submission = require("../models/submission");
const SolutionVideo = require("../models/solutionVideo")

const createProblem = async (req,res)=>{
   
  // API request to authenticate user:
    const {title,description,difficulty,tags,
        visibleTestCases,hiddenTestCases,startCode,
        referenceSolution, problemCreator
    } = req.body;


    try{

      // We can store it in our DB

    const userProblem =  await Problem.create({
        ...req.body,
        problemCreator: req.result._id
      });

      res.status(201).send("Problem Saved Successfully");
    }
    catch(err){
        res.status(400).send("Error: "+err);
    }
}

const updateProblem = async (req,res)=>{
    
  const {id} = req.params;
  const {title,description,difficulty,tags,
    visibleTestCases,hiddenTestCases,startCode,
    referenceSolution, problemCreator
   } = req.body;

  try{

     if(!id){
      return res.status(400).send("Missing ID Field");
     }

    const DsaProblem =  await Problem.findById(id);
    if(!DsaProblem)
    {
      return res.status(404).send("ID is not persent in server");
    }

  const newProblem = await Problem.findByIdAndUpdate(id , {...req.body}, {runValidators:true, new:true});
   
  res.status(200).send(newProblem);
  }
  catch(err){
      res.status(500).send("Error: "+err);
  }
}

const deleteProblem = async(req,res)=>{

  const {id} = req.params;
  try{
     
    if(!id)
      return res.status(400).send("ID is Missing");

   const deletedProblem = await Problem.findByIdAndDelete(id);

   if(!deletedProblem)
    return res.status(404).send("Problem is Missing");


   res.status(200).send("Successfully Deleted");
  }
  catch(err){
     
    res.status(500).send("Error: "+err);
  }
}


const getProblemById = async(req,res)=>{

  const {id} = req.params;
  try{
     
    if(!id)
      return res.status(400).send("ID is Missing");

    const getProblem = await Problem.findById(id).select('_id title description difficulty tags constraints companies visibleTestCases startCode referenceSolution ');
   
    // video ka jo bhi url wagera le aao

   if(!getProblem)
    return res.status(404).send("Problem is Missing");

   const videos = await SolutionVideo.findOne({problemId:id});

   if(videos){   
    
   const responseData = {
    ...getProblem.toObject(),
    secureUrl:videos.secureUrl,
    thumbnailUrl : videos.thumbnailUrl,
    duration : videos.duration,
   } 
  
   return res.status(200).send(responseData);
   }
    
   res.status(200).send(getProblem);

  }
  catch(err){
    res.status(500).send("Error: "+err);
  }
}

const getAllProblem = async (req, res) => {
  try {
    const problems = await Problem.find({}).select("_id title difficulty tags");
    if (problems.length === 0) return res.status(200).json([]);

    const stats = await Submission.aggregate([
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
    const statsMap = Object.fromEntries(
      stats.map((s) => [
        s._id.toString(),
        {
          totalSubmissions: s.totalSubmissions,
          acceptanceRate:
            s.totalSubmissions > 0
              ? Math.round((s.acceptedSubmissions / s.totalSubmissions) * 1000) / 10
              : null,
        },
      ]),
    );

    let attemptedSet = new Set();
    if (req.result?._id) {
      const userSubs = await Submission.find({ userId: req.result._id }).select("problemId status");
      const solvedIds = new Set(
        (await User.findById(req.result._id).select("problemSolved")).problemSolved?.map((id) =>
          id.toString(),
        ) || [],
      );
      userSubs.forEach((s) => {
        const pid = s.problemId.toString();
        if (!solvedIds.has(pid)) attemptedSet.add(pid);
      });
    }

    let solvedIds = new Set();
    if (req.result?._id) {
      const user = await User.findById(req.result._id).select("problemSolved");
      solvedIds = new Set(user.problemSolved.map((id) => id.toString()));
    }

    const enriched = problems.map((p) => {
      const id = p._id.toString();
      const st = statsMap[id] || { totalSubmissions: 0, acceptanceRate: null };
      let userStatus = "todo";
      if (solvedIds.has(id)) userStatus = "solved";
      else if (attemptedSet.has(id)) userStatus = "attempted";
      return {
        ...p.toObject(),
        acceptanceRate: st.acceptanceRate,
        totalSubmissions: st.totalSubmissions,
        userStatus,
      };
    });

    res.status(200).json(enriched);
  } catch (err) {
    res.status(500).send("Error: " + err);
  }
};


const solvedAllProblembyUser =  async(req,res)=>{
   
    try{
       
      const userId = req.result._id;

      const user =  await User.findById(userId).populate({
        path:"problemSolved",
        select:"_id title difficulty tags"
      });
      
      res.status(200).send(user.problemSolved);

    }
    catch(err){
      res.status(500).send("Server Error");
    }
}

const submittedProblem = async(req,res)=>{

  try{
     
    const userId = req.result._id;
    const problemId = req.params.pid;

   const ans = await Submission.find({userId,problemId});
  
  if(ans.length==0)
    res.status(200).send("No Submission is persent");

  res.status(200).send(ans);

  }
  catch(err){
     res.status(500).send("Internal Server Error");
  }
}



module.exports = {createProblem,updateProblem,deleteProblem,getProblemById,getAllProblem,solvedAllProblembyUser,submittedProblem};


