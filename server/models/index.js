import mongoose from 'mongoose';
const {Schema}=mongoose; const ref={type:Schema.Types.ObjectId,required:true};
const model=(name,fields)=>mongoose.model(name,new Schema(fields,{timestamps:true}));
export const User=model('User',{name:String,avatar:String,phone:String,address:String,savedAddresses:[{label:String,address:String,phone:String,destination:{lat:Number,lng:Number}}],shopName:String,walkIn:{enabled:Boolean,address:String,pin:{lat:Number,lng:Number}},vehicle:String,email:{type:String,unique:true},password:String,googleSub:{type:String,unique:true,sparse:true},tokenVersion:{type:Number,default:0},role:{type:String,enum:['customer','seller','rider','admin']},approved:{type:Boolean,default:false}});
export const Product=model('Product',{seller:ref,name:String,description:String,brand:String,variations:String,options:[{color:String,size:String,price:Number,stock:Number,image:String}],category:String,image:String,price:Number,stock:Number,active:{type:Boolean,default:true}});
export const Order=model('Order',{customer:ref,seller:ref,rider:Schema.Types.ObjectId,riderResponse:{type:String,enum:['pending','accepted','declined'],default:'pending'},deliveredAt:Date,items:[{product:ref,name:String,price:Number,quantity:Number,variantId:String,color:String,size:String}],total:Number,address:String,phone:String,status:{type:String,default:'Pending'},paymentMethod:String,paymentStatus:{type:String,default:'Unpaid'},checkoutId:String,locationUpdatedAt:Date,location:{lat:Number,lng:Number},destination:{lat:Number,lng:Number}});
export const Message=model('Message',{from:ref,to:ref,text:String,image:String,replyTo:Schema.Types.ObjectId,product:Schema.Types.ObjectId,order:Schema.Types.ObjectId,deliveredAt:Date,seenAt:Date,event:String,forwarded:Boolean,clientId:String,reactions:[{user:Schema.Types.ObjectId,emoji:String}]});
export const Notice=model('Notice',{user:ref,text:String,type:String,category:String,senderId:Schema.Types.ObjectId,messageId:Schema.Types.ObjectId,productId:Schema.Types.ObjectId,shopId:Schema.Types.ObjectId,campaignId:Schema.Types.ObjectId,orderId:Schema.Types.ObjectId,read:{type:Boolean,default:false}});

export const Category=model("Category",{name:{type:String,unique:true,required:true}});

const reviewSchema=new Schema({order:{...ref,unique:true},rider:ref,customer:ref,stars:{type:Number,min:1,max:5,required:true},comment:String},{timestamps:true});
export const RiderReview=mongoose.model("RiderReview",reviewSchema);
