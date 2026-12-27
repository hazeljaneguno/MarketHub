import {Router} from 'express';
import {auth} from '../middleware/auth.js';
import {User,Message,Notice,Product,Order} from '../models/index.js';
import {allowed,pair,valid} from './access.js';
import {online} from './socket.js';
const r=Router(),wrap=f=>(q,s,n)=>Promise.resolve(f(q,s,n)).catch(n);
const fail=(message,status=400)=>{throw Object.assign(Error(message),{status})};
const emit=(q,ids)=>{for(const id of ids)q.app.get('io').to(String(id)).emit('messenger:update')};
r.use(auth,(q,s,n)=>q.user.approved?n():s.status(403).json({error:'Account awaiting approval'}));
r.get('/contacts',wrap(async(q,s)=>{
 const users=await User.find({approved:true}).select('name role avatar');
 const result=[];for(const u of users){if(!await allowed(q.user,u.id))continue;const [last,unread]=await Promise.all([Message.findOne(pair(q.user.id,u.id)).sort('-createdAt').select('-image'),Message.countDocuments({from:u.id,to:q.user.id,seenAt:null})]);result.push({_id:u.id,name:u.name,avatar:u.avatar,role:u.role,online:online(u.id),last,unread})}s.json(result.sort((a,b)=>new Date(b.last?.createdAt||0)-new Date(a.last?.createdAt||0)));
}));
r.get('/order-card/:id',wrap(async(q,s)=>{if(!valid(q.params.id))fail('Invalid order');const o=await Order.findById(q.params.id).lean();if(!o||!(q.user.role==='admin'||[o.customer,o.seller,o.rider].map(String).includes(q.user.id)))fail('Order unavailable',403);const products=await Product.find({_id:{$in:o.items.map(i=>i.product)}}).select('image').lean();const people=await User.find({_id:{$in:[o.customer,o.seller,o.rider].filter(Boolean)}}).select('name shopName address').lean();const person=id=>people.find(p=>String(p._id)===String(id));s.json({_id:o._id,status:o.status,total:o.total,paymentMethod:o.paymentMethod,paymentStatus:o.paymentStatus,items:o.items.map(i=>({...i,image:products.find(p=>String(p._id)===String(i.product))?.image})),customer:person(o.customer)?.name,seller:person(o.seller)?.shopName||person(o.seller)?.name,rider:person(o.rider)?.name,...(q.user.role==='seller'?{}:{address:o.address,phone:o.phone}),pickupAddress:person(o.seller)?.address,destination:o.destination,location:o.status==='Out for delivery'?o.location:undefined,locationUpdatedAt:o.locationUpdatedAt})}));
r.get('/share' ,wrap(async(q,s)=>s.json({products:await Product.find({active:true}).select('name price').limit(100),orders:await Order.find({[q.user.role]:q.user.id}).select('status total').limit(100)})));
r.use('/:peer',wrap(async(q,s,n)=>{if(!await allowed(q.user,q.params.peer))fail('Conversation unavailable',403);q.peer=q.params.peer;n()}));
r.get('/:peer',wrap(async(q,s)=>{const rows=await Message.find(pair(q.user.id,q.peer)).sort('-createdAt').limit(100).lean();const ids=[...new Set(rows.filter(x=>x.replyTo).map(x=>String(x.replyTo)))];const quotes=ids.length?await Message.find({_id:{$in:ids},...pair(q.user.id,q.peer)}).select('from text image product order').lean():[];const lookup=new Map(quotes.map(x=>[String(x._id),x]));s.json(rows.reverse().map(x=>({...x,replyPreview:x.replyTo?lookup.get(String(x.replyTo)):undefined})))}));
r.post('/:peer/delivered',wrap(async(q,s)=>{const x=await Message.updateMany({from:q.peer,to:q.user.id,deliveredAt:null},{$set:{deliveredAt:new Date()}});if(x.modifiedCount)emit(q,[q.peer,q.user.id]);s.json({ok:true})}));
r.post('/:peer/seen',wrap(async(q,s)=>{const x=await Message.updateMany({from:q.peer,to:q.user.id,seenAt:null},{$set:{seenAt:new Date()}});if(x.modifiedCount)emit(q,[q.peer,q.user.id]);s.json({ok:true})}));
r.post('/:peer',wrap(async(q,s)=>{
 let {image,replyTo,product,order}=q.body;let text=typeof q.body.text==='string'?q.body.text.trim():'';
 const clientId=typeof q.body.clientId==='string'?q.body.clientId.slice(0,80):undefined; if(clientId){const previous=await Message.findOne({from:q.user.id,to:q.peer,clientId});if(previous)return s.json(previous);}
 let forwarded=false;
 if(q.body.forwardId){if(!valid(q.body.forwardId))fail('Invalid message');const original=await Message.findOne({_id:q.body.forwardId,$or:[{from:q.user.id},{to:q.user.id}]});if(!original)fail('Message unavailable',403);({text,image,product,order}=original);replyTo=undefined;forwarded=true;}
 if(text.length>2000||(!text&&!image&&!product&&!order))fail('Invalid message');
 if(image&&(typeof image!=='string'||image.length>1400000||!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(image)))fail('Invalid image');
 if(replyTo&&(!valid(replyTo)||!await Message.exists({_id:replyTo,...pair(q.user.id,q.peer)})))fail('Invalid reply');
 if(product&&(!valid(product)||!await Product.exists({_id:product,active:true})))fail('Invalid product');
 if(order){if(!valid(order))fail('Invalid order');const o=await Order.findById(order);const members=o?[o.customer,o.seller,o.rider].map(String):[];if(!members.includes(q.user.id)||!members.includes(q.peer))fail('Order sharing requires both participants',403)}
 const m=await Message.create({from:q.user.id,to:q.peer,text,image,replyTo,product,order,forwarded,clientId});if(q.peer!==q.user.id)await Notice.create({user:q.peer,text:'New message from '+q.user.name,type:'message',senderId:q.user.id,messageId:m.id});emit(q,[q.user.id,q.peer]);q.app.get('io').to(q.peer).emit('update');s.json(m);
}));
r.post('/:peer/reaction',wrap(async(q,s)=>{const {message,emoji}=q.body;if(!valid(message)||!['👍','❤️','😂','😮','😢','😡',''].includes(emoji))fail('Invalid reaction');const m=await Message.findOne({_id:message,...pair(q.user.id,q.peer)});if(!m)fail('Message not found',404);m.reactions=m.reactions.filter(x=>String(x.user)!==q.user.id);if(emoji)m.reactions.push({user:q.user.id,emoji});await m.save();emit(q,[q.user.id,q.peer]);s.json(m)}));
export default r;
