const mongoose= require('mongoose');

const connectDb = async()=>{
    try{
        let data = await  mongoose.connect(process.env.MONGO_URL);
        console.log("Connected to DataBase")
    }
    catch(err){
        console.log(err,"Failed to connect with MongoDB")
    }
}


module.exports = connectDb;