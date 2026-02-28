const express = require('express');
const app = express();
const db = require('./db');
require('dotenv').config();
const PORT = process.env.PORT||3000;
const bodyParser = require('body-parser');
app.use(bodyParser.json());

//onst {jwtAuthMiddleware}=require('./jwt');
//use the routers
const userRoutes = require('./Routes/userRoutes');
const candidateRoutes = require('./Routes/candidateRoutes');

app.use('/user',userRoutes);
app.use('/candidate',candidateRoutes);

app.listen(PORT,()=>{
    console.log('listening on port 3000');
});