//const { uniqueId } = require('lodash');
const mongoose = require('mongoose');
//const bcrypt = require('bcrypt');
//define person's schema
const candidateSchema = new mongoose.Schema({
    name:{
        type: String,
        required : true
    },
    party:{
        type:String,
        required:true
    },
    age:{
        type:Number,
        required:true
    },
    //nested object
    votes:[
        {
            user:{
                type:mongoose.Schema.Types.ObjectId,
                ref:"User",
                required:true
            },
            votedAt:{
                type:Date,
                default:Date.now()
            }
        }
    ],
    votedCount:{
        type:Number,
        default:0
    }

});
const Candidate = mongoose.model('Candidate',candidateSchema);
module.exports = Candidate; 