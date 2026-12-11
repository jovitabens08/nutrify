const mongoose= require('mongoose');

let trackSchema = mongoose.Schema({
    userId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"users",
        required:[true,"UserID is required"]
    },
    foodId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"foods",
        required:[true,"FoodID is required"]
    },
    date:{
        type:String,
        default: new Date().toLocaleDateString()
    },
    quantity:{
        type:Number,
        required:[true,"Quantity is required"]
    }
},{timestamps:true})

let trackModel= mongoose.model("track",trackSchema);

module.exports=trackModel;