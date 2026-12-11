const foodModel = require('../models/foodSchema');

const Foods = async (req,res)=>{
    try{
        let data = await foodModel.find()
        res.send(data)
    }
    catch(err){
        console.log(err)
    }
}

const Search= async (req,res)=>{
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
}

const AddNewFood = async(req,res)=>{
    let foodData= req.body;
    try{
        let data =await foodModel.create(foodData)
        res.status(201).send({"message":"Food Added successfully"})
    }
    catch(err) {
        res.status(500).send({ "message": "Server failed to Load" });
        console.log(err);
    }
}


module.exports= {Foods, Search, AddNewFood};