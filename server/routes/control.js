import {timingSafeEqual} from 'node:crypto';
import {dueEvent,activeSeason} from '../seasonal/calendar.js';
import {Router} from 'express';
import mongoose from 'mongoose';
import {User,Notice,Product} from '../models/index.js';
import {auth,role} from '../middleware/auth.js';
const r=Router(), wrap=f=>(q,s,n)=>Promise.resolve(f(q,s,n)).catch(n);
const bad=m=>{throw Object.assign(Error(m),{status:400})};
const Settings=mongoose.model('MarketplaceSettings',new mongoose.Schema({key:{type:String,unique:true},name:String,description:String,season:String,banners:Boolean,automaticGreetings:{type:Boolean,default:true}},{timestamps:true}));
const Campaign=mongoose.model('Campaign',new mongoose.Schema({title:String,text:String,audience:String,category:String,image:String,banner:Boolean,status:String,publishedAt:Date,expiresAt:Date,recipientCount:Number,productId:mongoose.Schema.Types.ObjectId,publisher:String,eventKey:{type:String,unique:true,sparse:true}},{timestamps:true}));
const defaults={name:'MarketHub',description:'Your everyday marketplace',season:'auto',banners:true,automaticGreetings:true};
r.post('/internal/seasonal-tick',wrap(async(q,s)=>{const secret=process.env.SEASONAL_JOB_SECRET;const provided=q.get('authorization')||'';const expected='Bearer '+secret;if(!secret||Buffer.byteLength(provided)!==Buffer.byteLength(expected)||!timingSafeEqual(Buffer.from(provided),Buffer.from(expected)))return s.sendStatus(401);await publishSeasonal(q.app.get('io'));s.json({ok:true})}));
r.get('/store-config',wrap(async(q,s)=>{const settings=await Settings.findOne({key:'main'}).select('-_id name description season banners').lean();const banners=await Campaign.find({status:'published',audience:'all',banner:true,$or:[{expiresAt:null},{expiresAt:{$gt:new Date()}}]}).select('title text image').sort('-publishedAt').limit(5).lean();s.json({settings:{...defaults,...settings,season:(!settings?.season||settings.season==='auto')?activeSeason():settings.season},banners})}));
r.get('/announcements/:id',auth,wrap(async(q,s)=>{const uid=q.user.id||q.user._id;const notice=await Notice.findOne({user:uid,campaignId:q.params.id,type:'announcement'});if(!notice)return s.status(404).json({error:'Announcement not found'});const c=await Campaign.findById(q.params.id).select('title text category image publishedAt productId publisher');if(!c)return s.status(404).json({error:'Announcement not found'});s.json(c)}));
r.post('/product-announcements',auth,role('seller','admin'),wrap(async(q,s)=>{
 const {productId,title,text,category}=q.body;
 if(!mongoose.isValidObjectId(productId)||typeof title!=='string'||!title.trim()||title.length>120||typeof text!=='string'||!text.trim()||text.length>1000||!['New arrival','Back in stock','Price drop','Product update','Special offer','Product advisory'].includes(category))bad('Invalid product announcement');
 const product=await Product.findOne({_id:productId,active:true,...(q.user.role==='seller'?{seller:q.user.id}:{})});if(!product)bad('Active product not found');
 const seller=await User.findOne({_id:product.seller,approved:true,role:'seller'});if(!seller)bad('Seller unavailable');
 const c=await Campaign.create({title:title.trim(),text:text.trim(),category,productId:product.id,publisher:seller.shopName||seller.name,image:product.image,audience:'customer',banner:false,status:'publishing'});
 try{const users=await User.find({role:'customer',approved:true}).select('_id');if(users.length)await Notice.insertMany(users.map(u=>({user:u.id,type:'announcement',category:c.category,campaignId:c.id,productId:product.id,text:c.title+': '+c.text})));c.status='published';c.publishedAt=new Date();c.recipientCount=users.length;await c.save();for(const u of users)q.app.get('io')?.to(u.id).emit('update');s.json(c)}catch(e){await Campaign.updateOne({_id:c.id},{$set:{status:'failed'}});throw e}
}));
r.use(['/admin/config','/admin/diagnostics','/admin/campaigns'],auth,role('admin'));
r.get('/admin/config',wrap(async(q,s)=>s.json({...defaults,...await Settings.findOne({key:'main'}).lean()})));
r.put('/admin/config',wrap(async(q,s)=>{const {name,description,season,banners,automaticGreetings=true}=q.body;if(typeof name!=='string'||!name.trim()||name.length>80||typeof description!=='string'||description.length>300||!['auto','newyear','valentine','summer','school','everyday','christmas'].includes(season)||typeof banners!=='boolean'||typeof automaticGreetings!=='boolean')bad('Invalid settings');s.json(await Settings.findOneAndUpdate({key:'main'},{$set:{name:name.trim(),description,season,banners,automaticGreetings}},{upsert:true,new:true}))}));
r.get('/admin/diagnostics',wrap(async(q,s)=>s.json({database:mongoose.connection.readyState===1,cloudinary:['CLOUDINARY_CLOUD_NAME','CLOUDINARY_API_KEY','CLOUDINARY_API_SECRET'].every(k=>!!process.env[k]),payment:!!process.env.PAYMONGO_SECRET_KEY,socket:!!q.app.get('io')})));
r.get('/admin/campaigns',wrap(async(q,s)=>s.json(await Campaign.find().sort('-createdAt').limit(200))));
r.post('/admin/campaigns',wrap(async(q,s)=>{const {title,text,audience,category,image,banner,expiresAt}=q.body;if(typeof title!=='string'||!title.trim()||title.length>120||typeof text!=='string'||!text.trim()||text.length>1000||!['all','customer','seller','rider'].includes(audience)||!['promotion','general','maintenance','delivery'].includes(category))bad('Invalid announcement');if(image&&(typeof image!=='string'||!/^https:\/\/res\.cloudinary\.com\//.test(image)||image.length>1000))bad('Use a Cloudinary image');if(expiresAt&&(!Number.isFinite(Date.parse(expiresAt))||Date.parse(expiresAt)<=Date.now()))bad('Choose a future expiration');s.json(await Campaign.create({title:title.trim(),text:text.trim(),audience,category,image,banner:false,expiresAt:expiresAt||null,status:'draft'}))}));
r.post('/admin/campaigns/:id/publish',wrap(async(q,s)=>{const c=await Campaign.findOneAndUpdate({_id:q.params.id,status:'draft',$or:[{expiresAt:null},{expiresAt:{$gt:new Date()}}]},{$set:{status:'publishing'}},{new:true});if(!c)bad('Draft unavailable or expired');try{const users=await User.find({approved:true,role:c.audience==='all'?{$ne:'admin'}:c.audience}).select('_id');if(users.length)await Notice.insertMany(users.map(u=>({user:u.id,text:c.title+': '+c.text,type:'announcement',category:c.category,campaignId:c.id})));c.status='published';c.publishedAt=new Date();c.recipientCount=users.length;await c.save();for(const u of users)q.app.get('io').to(u.id).emit('update');s.json(c)}catch(e){await Campaign.updateOne({_id:c.id},{$set:{status:'failed'}});throw e}}));
r.post('/admin/campaigns/:id/archive',wrap(async(q,s)=>{const c=await Campaign.findOneAndUpdate({_id:q.params.id,status:{$in:['draft','published','failed']}},{$set:{status:'archived'}},{new:true});if(!c)bad('Announcement unavailable');s.json(c)}));
// Idempotent annual greeting. Deterministic notice IDs prevent duplicate delivery on retries.
export async function publishSeasonal(io,now=new Date()) {
 const event=dueEvent(now);if(!event)return;
 const settings=await Settings.findOne({key:'main'}).lean();if(settings?.automaticGreetings===false)return;
 await Campaign.init();
 const c=await Campaign.findOneAndUpdate({eventKey:event.key},{$setOnInsert:{eventKey:event.key,title:event.title,text:event.text,category:'seasonal',audience:'all',banner:false,publisher:'MarketHub',status:'publishing'}},{upsert:true,new:true});
 if(c.status!=='publishing')return;
 const users=await User.find({approved:true,role:{$ne:'admin'}}).select('_id').lean();
 const {createHash}=await import('node:crypto');
 for(let i=0;i<users.length;i+=500){const batch=users.slice(i,i+500);await Notice.bulkWrite(batch.map(u=>({updateOne:{filter:{_id:new mongoose.Types.ObjectId(createHash('sha256').update(event.key+':'+u._id).digest('hex').slice(0,24))},update:{$setOnInsert:{user:u._id,type:'announcement',category:'seasonal',campaignId:c._id,text:event.title+': '+event.text,read:false,createdAt:now,updatedAt:now}},upsert:true,timestamps:false}})),{ordered:false});}
 await Campaign.updateOne({_id:c._id,status:'publishing'},{$set:{status:'published',publishedAt:now,recipientCount:users.length}});
 for(const u of users)io?.to(String(u._id)).emit('update');
}
export default r;
