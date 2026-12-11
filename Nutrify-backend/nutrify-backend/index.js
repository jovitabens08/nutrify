const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const userModel = require('./Schemas/userSchema');
const foodModel = require('./Schemas/foodSchema');
const trackModel= require('./Schemas/trackSchema');
require('dotenv').config();
const helmet= require('helmet');
const limiter = require('express-rate-limit');
const cors= require('cors')


// Creating A Server 
const app = express();
app.use(express.json())
app.use(helmet())
app.use(cors())

const rateLimit= limiter.rateLimit({
    windowMs:5*60*1000,
    limit:5,
    message:"Please try after 5 minutes"
})

app.use("/login",rateLimit)
app.use("/register",rateLimit)


//Middleware -   eyJhbGciOiJIUzI1NiJ9.amVzdml0YTFAZ21haWwuY29t.X4jlcxf-b9fEWbtKxQAaceVlrVVp-PlFJk9LfonkQfU
function middleware(req,res,next){
    let auth= req.headers.authorization;
    if(!auth){
        res.status(401).send({"message":"Unauthorized User"})
    }
    else{
        let token= auth.split(" ")[1];
        if(!token){
            res.status(401).send({"message":"Unauthorized User"})
        }
        else{
            jwt.verify(token, process.env.secret_Key,(err,success)=>{
                if(success){
                    req.user = success;
                    console.log(success)
                    next()
                }
                else{
                    res.status(401).send({"message":"Invalid Token"})
                }
            })
        }
    }
}

//Auth Middleware
function AuthMiddleware(req,res,next){
    if(req.user.role != "admin"){
        res.status(401).send("Only Admin")
    }
    else{
        next()
    }
}

//Register Endpoint
app.post('/register',(req,res)=>{
    let userCred = req.body;     //responsible to get data from client

    try{
        bcrypt.hash(userCred.password,10, async (err,hpass)=>{
            if(hpass){
                userCred.password=hpass;
                let data = await userModel.create(userCred)    //await is used here, cuz this line takes more time. 
                res.status(201).send({"message":"User Created Succesfully"})
            }
        })
   
    }
    catch(err){
        console.log(err)
    }
})

//Login Endpoint
app.post("/login",async (req,res)=>{
    let userCred= req.body;
    try{
        let data = await userModel.findOne({email:userCred.email})
        if(!data){
            res.send({"message":"User Not Found"})
        }
        else{
            bcrypt.compare(userCred.password, data.password, (err, success) => {
                if(success){
                    jwt.sign({id:data._id,role:data.role,email:data.email},process.env.secret_Key,(err,token)=>{
                        if(token){
                            res.send({"message":"User Login Success",
                                "Token":token
                            })
                        }
                        else{
                            res.send({"message":"Token not Generated"})
                        }
                    })
                }
                else{
                    res.send({"message":"Incorrect Password"})
                }
            })
        }
    }
    catch(err){
        console.log(err)
    }
})

//Foods Endppoint
app.get('/foods',middleware, async (req,res)=>{
    try{
        let data = await foodModel.find()
        res.send(data)
    }
    catch(err){
        console.log(err)
    }
})

//Searching specific food
app.get("/foods/:name",middleware, async (req,res)=>{
    let userFood = req.params.name
    try{
        let data= await foodModel.find({name:{$regex:userFood,$options:'i'}})   //ignore case sensitivity
        if(!data){
            res.status(400).send({"message":"Food Item Not Found"})
        }
        else{
            res.status(200).send(data)
        }
    }
    catch(err){
        res.status(500).send({"message":"Server failed to Load"})
        console.log(err)
    }
})


//User Adding food data into track
app.post("/addfoodTrack",middleware,async(req,res)=>{
    let userData= req.body;
    try{
        let data =await trackModel.create(userData)
        res.status(201).send({"message":"Food Item added to ur track"})
    }
    catch(err){
        res.status(500).send({"message":"Server failed to Load"})
        console.log(err)
    }
})

//Tracking My food
app.get("/mytrack/:id",middleware, async(req,res)=>{
    let userId= req.params.id;
    try{
        let data= await trackModel.findOne({userId:userId})
        res.status(200).send(data)    
    }
    catch(err){
        res.status(500).send({"message":"Server failed to Load"})
        console.log(err)
    }    
})

// Getting tracked food for a specific user and date
app.get("/mytrack/:id/:date",middleware, async (req, res) => {
    let id = req.params.id;
    let userDate = new Date(req.params.date);
    let stringDate = userDate.getDate()+"/"+(userDate.getMonth()+1)+"/"+userDate.getFullYear();

    try {
        let data = await trackModel.find({ userId: id, date: stringDate }).populate('userId').populate('foodId');
        res.status(200).send(data);
    } 
    catch (err) {
        res.status(500).send({ "message": "Server failed to Load" });
        console.log(err);
    }
});

//Users Endpoint        -only role as admin can access this user enpoint(user details)
app.get("/users",middleware,AuthMiddleware, async (req,res)=>{
    try{
        let data= await userModel.find();
        res.status(200).send(data)
    }
    catch (err) {
        res.status(500).send({ "message": "Server failed to Load" });
        console.log(err);
    }
    
})

app.post("/addfood",middleware,AuthMiddleware,async(req,res)=>{
    let foodData= req.body;
    try{
        let data =await foodModel.create(foodData)
        res.status(201).send({"message":"Food Added successfully"})
    }
    catch(err) {
        res.status(500).send({ "message": "Server failed to Load" });
        console.log(err);
    }
})

//Connecting to MongoDB
mongoose.connect(process.env.MONGO_URL)
.then(()=>console.log("Connected to Database"))
.catch((err)=>console.log(err));


//Assigning a port Number
app.listen(process.env.port, () => {
    console.log("Server is running on port");
});