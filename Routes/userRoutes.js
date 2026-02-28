const express = require ('express');
const User = require('./../Models/user');
const router = express.Router();
const {jwtAuthMiddleware,generateToken} = require('./../jwt');



router.post('/signUp',async(req,res)=>{
    
    //assuming the request body contains the user data

    try{
        const data = req.body 
    //create a new user document using the mongoose model
    const newUser = new User(data);
    //save user to the database
    const response = await newUser.save();
    console.log('data saved');
        const payload={
            id:response.id
        }
        console.log(JSON.stringify(payload));
            const token = generateToken(payload);
            console.log("Token is:",token);        
            res.status(200).json({response:response,token:token});
        }
        catch(err){
            console.log(err);
            res.status(500).json({error:'internal server error'});

        }
     
})

//login Route
router.post('/login',async(req,res)=>{
    try{//extract adhar number or password from request body
        const {adharNumber,password}=req.body;
        const user = await User.findOne({adharNumber:adharNumber});
        //if user does not exist or password does not match,return error
        if(!user || !(await user.comparePassword(password))){
            return res.status(401).json({error:'invalid adhar number or password'});
        }
        //generate token
        const payload={
            id : user.id
        }
        const token = generateToken(payload);
        //return token as response
        res.json(token);

    }
    catch(err)
    {
        console.error(err);
        res.status(500).json({error:'Internal server error'});

    }
})

//profile Route
router.get('/profile',jwtAuthMiddleware,async (req,res)=>
{
    try{
        const userData = req.user;  
        const userId = userData.id;
        const user = await User.findById(userId);
        res.status(200).json({user});
    }
    catch(err){
        console.error(err);
        res.status(500).json({error:'Internal server error'});
    }
})



router.put('/profile/password',jwtAuthMiddleware,async(req,res)=>{

   try{
        const userId = req.user;//extract id from token
       const {currentPassword,newPassword}= req.body;
       //find user by userId
       const user = await User.findById(userId);
       if(!(await user.comparePassword(currentPassword))){
        return res.status(401).json({error:'invalid password'});
       }
       user.password=newPassword;
       await user.save();
        console.log('password updated');
        res.status(200).json({message:"password updated"});
   }
    catch(error){
        console.log(error);
    res.status(500).json({error:'Internal Server error'});
    }
})


module.exports=router;
