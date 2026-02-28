const express = require ('express');
const Candidate = require('./../Models/candidate');
const router = express.Router();
const {jwtAuthMiddleware,generateToken} = require('./../jwt');
const User = require('../Models/user');
//const Candidate = require('./../Models/candidate');


// Middleware pattern (recommended)
// const requireAdmin = async (req, res, next) => {
//     if (!await checkAdminRole(req.user.id)) {
//         return res.status(403).json({ error: 'Admin access required' });
//     }
//     next();
// };




const checkAdminRole = async (userId) => {
    try {
        const user = await User.findById(userId);
        return user.role === 'admin';
    } catch (err) {
        return false;
    }
};

//post routes to add a candidate

router.post('/', jwtAuthMiddleware, async (req, res) => {
    try {
        if (!await checkAdminRole(req.user.id)) {
            console.log("admin not found");
            return res.status(403).json({ message: 'user does not have admin role' });
        }
        else{
            console.log("admin found");
        }
        const data = req.body;
        const newCandidate = new Candidate(data);
        const response = await newCandidate.save();
        console.log('data saved');
        res.status(201).json({ response }); // Use 201 for creation
    } catch (err) {
        console.log(err);
        res.status(500).json({ error: 'internal server error' });
    }
});


router.put('/:candidateID',jwtAuthMiddleware, async (req, res) => {
    try {
        if (!await checkAdminRole(req.user.id)) {
            return res.status(403).json({ message: 'user does not have admin role' });
        }
        const candidateID = req.params.candidateID; // Fixed: use candidateID
        const updatedCandidateData = req.body;
        const response = await Candidate.findByIdAndUpdate( // Fixed: Candidate model
            candidateID, updatedCandidateData, {
            new: true,
            runValidators: true // Fixed: camelCase
        });
        if (!response) {
            return res.status(404).json({ error: 'candidate not found' });
        }
        console.log('Candidate Data updated');
        res.status(200).json(response);
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: 'Internal Server error' });
    }
});


router.delete('/:candidateID',jwtAuthMiddleware, async (req, res) => {
    try {
        if (!await checkAdminRole(req.user.id)) {
            return res.status(403).json({ message: 'user does not have admin role' });
        }
        const candidateID = req.params.candidateID; // Fixed: use candidateID
        const response = await Candidate.findByIdAndDelete(candidateID); // Fixed: Candidate model
        if (!response) {
            return res.status(404).json({ error: 'candidate not found' });
        }
        console.log('Candidate deleted'); // Fixed log message
        res.status(200).json({ message: 'Candidate deleted successfully', response });
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: 'Internal Server error' });
    }
});

// router.post('/vote/:candidateID',jwtAuthMiddleware,async(req,res)=>{
//     //no admin can vote
//     //only user can vote
//     candidateID=req.params.candidateID;
//     userId= req.user.id;
//     try{
//         const candidate = await Candidate.findById(candidateID);
//         if(!candidate)
//             return res.status(404).json({message:'candidate not found'});
    
//     const user = await User.findById(userId);
//     if(!user){
//         return res.status(404).json({message:'user not found'});
//     }
//     if(user.isVoted){
//         return res.status(400).json({message:'you have already voted'});

//     }
//     if(user.role==admin)
//     {
//         return res.status(403).json({message:'admin can not vote'});
//     }
//     //Update the candidate document to record the vote
//     candidate.votes.push(user,userId)
//     candidate.votedCount++;
//     await candidate.save();
//     //update the user document 
//     user.isVoted = true;
//     await user.save();
//     res.status(200).json({message:'vote recorded successfully'})


// }
// catch(err)
// {
// console.log(error);
//         res.status(500).json({ error: 'Internal Server error' });
// }});
router.post('/vote/:candidateID', jwtAuthMiddleware, async (req, res) => {
    const candidateID = req.params.candidateID;
    const userId = req.user.id;
    
    try {
        const candidate = await Candidate.findById(candidateID);
        if (!candidate) {
            return res.status(404).json({ message: 'Candidate not found' });
        }
        
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        
        if (user.isVoted) {
            return res.status(400).json({ message: 'You have already voted' });
        }
        
        if (user.role === 'admin') {  // Fixed: quotes around 'admin'
            return res.status(403).json({ message: 'Admin cannot vote' });
        }
        
        // Record vote: increment count, track voter ID (not full user object)
        candidate.votedCount += 1;
        candidate.votes.push(userId);  // Fixed: push only userId, not user object + ID
        
        await candidate.save();
        
        // Mark user as voted
        user.isVoted = true;
        await user.save();
        
        res.status(200).json({ message: 'Vote recorded successfully' });
    } catch (err) {
        console.error(err);  // Fixed: err not error
        res.status(500).json({ error: 'Internal Server Error' });
    }
});


router.get('/vote/count', async (req, res) => {  // Fixed: req first, res second
    try {
        // Find all candidates, sort by votedCount descending
        const candidates = await Candidate.find().sort({ votedCount: -1 }).lean();  // Fixed: model case, -1 for desc
        
        // Map to return only party and count
        const records = candidates.map(data => ({  // Fixed: map(), destructuring
            party: data.party,
            count: data.votedCount
        }));
        
        return res.status(200).json(records);  // Fixed: records variable
    } catch (err) {
        console.error(err);  // Fixed: err not error
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

module.exports=router;
