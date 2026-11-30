import mongoose from "mongoose";

const productSchema = new mongoose.Schema({
    name : {type:String, required:true},
    description : {type:String, required:true},
    price : {type:Number, required:true},
    mrp : {type:Number, min:0}, // optional original price; card shows strike-through + % off when mrp > price
    image : {type:Array, required:true},
    category : {type:String, required:true},
    subCategory : {type:String, required:true},
    sizes : {type:Array, required:true},
    colors : {type:[String], default:[]}, // colour names; first one matches the product photo
    bestseller : {type:Boolean},
    rating : {type:Number, min:0, max:5, default:0},
    reviewCount : {type:Number, min:0, default:0},
    date : {type:Number, required:true}
})

const productModel = mongoose.models.product || mongoose.model("product",productSchema) // if the product is present it will be using models.product if not present it will use model("product",productSchema)

export default productModel;