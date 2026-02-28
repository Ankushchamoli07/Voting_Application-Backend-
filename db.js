const mongoose = require('mongoose');
//Define mongodb connection url 

//const mongoURL = process.env.MONGODB_URL;
//mongoose.connect('mongodb+srv://ankushchamoli:Ankush094@cluster0.egveddq.mongodb.net/');
const mongoURL = process.env.MONGODB_URL_LOCAL;
// const mongoURL ='mongodb://localhsot:27017/hotels'
mongoose.connect('mongodb://127.0.0.1:27017/voting');

const db = mongoose.connection;
db.on('connected',() =>{
    console.log('connected to Mongodb server');
})

db.on('error',(err)=>{
    console.log('Mongodb connection error:',err);
})

db.on('disconnected',()=>{
    console.log('Mongodb connection error:');
})

module.exports = db;
