import mongoose from 'mongoose';
import {User,Order} from '../models/index.js';
export const valid=id=>mongoose.isValidObjectId(id);
export const pair=(a,b)=>({$or:[{from:a,to:b},{from:b,to:a}]});
export async function allowed(a,b){
 if(!a?.approved||!valid(b))return null;
 const peer=await User.findOne({_id:b,approved:true}).select('name role approved avatar');
 if(!peer)return null;
 if(String(a._id)===String(b))return peer;
 if(a.role==='admin'||peer.role==='admin'||[a.role,peer.role].sort().join(':')==='customer:seller')return peer;
 if([a.role,peer.role].includes('rider')&&a.role!==peer.role&&await Order.exists({[a.role]:a._id,[peer.role]:peer._id}))return peer;
 return null;
}
