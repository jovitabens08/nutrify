const mongoose = require('mongoose');

let foodSchema = mongoose.Schema({
    name: {
        type: String,
        required: [true, "Food name is required"],
        minlength: [3, "At least 3 characters are required"]
    },
    category: {
        type: String,
        required: [true, "Category is required"],
        enum:["Fruits","Indian Dishes","Grains"]
    },
    image: {
        type: String,
        required: [true, "Image URL is required"]
    },
    servingSize: {
        type: Number,
        required: [true, "Serving size is required"],
        min: [0, "Serving size cannot be negative"],
        default:"100"
    },
    servingUnit: {
        type: String,
        required: [true, "Serving unit is required"]
    },
    calories: {
        type: Number,
        required: [true, "Calories value is required"]
    },
    protein: {
        type: Number,
        required: [true, "Protein value is required"]
    },
    carbs: {
        type: Number,
        required: [true, "Carbs value is required"]
    },
    fats: {
        type: Number,
        required: [true, "Fats value is required"]
    },
    fiber: {
        type: Number,
        required: [true, "Fiber value is required"]
    },
    sugar: {
        type: Number,
        required: [true, "Sugar value is required"],
    },
    saturatedFat: {
        type: Number,
        required: [true, "Saturated fat value is required"]
    },
    cholesterol: {
        type: Number,
        required: [true, "Cholesterol value is required"]
    },
    sodium: {
        type: Number,
        required: [true, "Sodium value is required"]
    },
    potassium: {
        type: Number,
        required: [true, "Potassium value is required"]
    },
    vitaminC: {
        type: Number,
        required: [true, "Vitamin C value is required"]
    },
    calcium: {
        type: Number,
        required: [true, "Calcium value is required"]
    },
    iron: {
        type: Number,
        required: [true, "Iron value is required"]
    },
    foodType: {
        type: String,
        required: [true, "Food type is required"],
        enum: ["Vegetarian", "Non-Vegetarian"]
    }
},{timestamps: true});

let foodModel = mongoose.model('foods', foodSchema);
module.exports = foodModel;
