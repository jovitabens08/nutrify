const trackModel = require('../models/trackSchema');

const myTrack = async(req,res)=>{
    let userId= req.params.id;
    try{
        let data= await trackModel.findOne({userId:userId})
        res.status(200).send(data)    
    }
    catch(err){
        res.status(500).send({"message":"Server failed to Load"})
        console.log(err)
    }    
}

const myTrackDate = async (req, res) => {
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
}

const addFoodTrack = async(req,res)=>{
    let userData= req.body;
    try{
        let data =await trackModel.create(userData)
        res.status(201).send({"message":"Food Item added to ur track"})
    }
    catch(err){
        res.status(500).send({"message":"Server failed to Load"})
        console.log(err)
    }
}

module.exports= { addFoodTrack, myTrack, myTrackDate };