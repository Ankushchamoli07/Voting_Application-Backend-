//const { uniqueId } = require('lodash');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
//define person's schema
const userSchema = new mongoose.Schema({
    name:{
        type: String,
        required : true
    },
    age:{
        type:Number,
        required:true
    },
    adharNumber:{
        type:Number,
        required:true ,
        unique:true
    },
    mobile:{
        type:String,
    },
    email:{
        type:String,
        
    },
    address:{
        type:String,
        required:true
    },
    password:{
        type:String,
        required:true,
    },
    role:{
        type:String,
        enum:['voter','admin'],
        default:'voter'
    },
    isVoted:{
        type:Boolean,
        default:false
    }

});
userSchema.pre('save',async function(next){
        const User = this;

            if(!this.isModified('password')) return next();
        //hash the pass only if it has been modified(or is new)
        try{
            //hash pass generation
            const salt = await bcrypt.genSalt(10);
            //hash pass
            const hashedPassword = await bcrypt.hash(this.password,salt);
            User.password = hashedPassword;
            next();
        }

        catch(err){
                return next(err);
        }

    
})//pre is a middleware functio it will triger when we save tha password

//compare function for password comparision

userSchema.methods.comparePassword = async function(candidatePassword){
    try{
        const isMatch = await bcrypt.compare(candidatePassword,this.password);
        return isMatch;

    }
    catch(err){
        throw err;
    }
}
const User = mongoose.model('User',userSchema);
module.exports = User; 