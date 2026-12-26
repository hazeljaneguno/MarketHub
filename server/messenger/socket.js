import {User} from '../models/index.js';
import {allowed} from './access.js';
const counts=new Map();
export const online=id=>counts.has(String(id));
export function attachMessenger(io){
 io.on('connection',async s=>{
  try{const u=await User.findById(s.user);if(!u?.approved||!s.connected)return s.disconnect(true);
  s.join(s.user);counts.set(s.user,(counts.get(s.user)||0)+1);
  s.on('disconnect',()=>{const n=(counts.get(s.user)||1)-1;if(n)counts.set(s.user,n);else counts.delete(s.user)});
  let last=0;s.on('messenger:typing',async ({peer}={})=>{if(Date.now()-last<800)return;last=Date.now();try{if(await allowed(await User.findById(s.user),peer))io.to(String(peer)).emit('messenger:typing',{from:s.user})}catch{}});
  }catch{s.disconnect(true)}
 });
}
