const express= require('express');
const helmet = require('helmet');
const cors= require('cors');

const userRouter = require('./routes/userRouter');
const trackRouter = require('./routes/trackRouter');
const foodRouter = require('./routes/foodRouter');

//Creating server
const app = express()
app.set('trust proxy', 1);

//Applying middleware and security to all routes
app.use(express.json());
app.use(helmet());
app.use(cors());

//Routes
app.use("/api/users",userRouter);
app.use("/api/tracks",trackRouter);
app.use("/api/foods",foodRouter);

module.exports = app;
