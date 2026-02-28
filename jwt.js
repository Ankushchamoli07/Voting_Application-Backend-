const jwt = require('jsonwebtoken');
const jwtAuthMiddleware = (req,res,next)=>{

    //first check request header has authorization or not
    const authorization = req.headers.authorization
    if(!authorization) return res.status(401).json({error:'Token not found'});
    //extract the jwt token from the request header
    const token = req.headers.authorization.split(' ')[1];
    if(!token) return res.status(401).json({error:'unauthorized'});

    try{
        //verify the token
        const decoded = jwt.verify(token,process.env.JWT_SECRET);
        req.user = decoded;//encoded data
        next();
    }
    catch(err){
        console.error(err);
        res.status(401).json({error:'Invalid token'});
    }
}

//generate token Function

const generateToken = (userData)=>{ //payload
    //generate a new JWT token using user data
    return jwt.sign(userData,process.env.JWT_SECRET);

}

module.exports = {jwtAuthMiddleware,generateToken};