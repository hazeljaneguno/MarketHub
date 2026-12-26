import jwt from 'jsonwebtoken'; import {User} from '../models/index.js';
export async function auth(req,res,next){try{const {sub,ver=0}=jwt.verify(req.headers.authorization?.split(' ')[1],process.env.JWT_SECRET);req.user=await User.findById(sub);if(!req.user||ver!==(req.user.tokenVersion||0))throw Error();next()}catch{res.status(401).json({error:'Sign in required'})}}
export const role=(...roles)=>(req,res,next)=>roles.includes(req.user.role)&&req.user.approved?next():res.status(403).json({error:'Permission denied or account awaiting approval'});
