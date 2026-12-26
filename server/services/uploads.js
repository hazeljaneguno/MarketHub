import {Router} from 'express';
import multer from 'multer';
import {v2 as cloudinary} from 'cloudinary';
import {auth} from '../middleware/auth.js';
import rateLimit from 'express-rate-limit';
const router=Router();
const upload=multer({storage:multer.memoryStorage(),limits:{fileSize:1000000,files:1,fields:0}});
router.post('/:kind',auth,rateLimit({windowMs:60000,limit:15}), (req,res,next)=>{
 const kind=req.params.kind;
 if(!req.user.approved||!['product','avatar'].includes(kind)||(kind==='product'&&!['seller','admin'].includes(req.user.role)))return res.status(403).json({error:'Upload not permitted'});
 if(!['CLOUDINARY_CLOUD_NAME','CLOUDINARY_API_KEY','CLOUDINARY_API_SECRET'].every(k=>process.env[k]))return res.status(503).json({error:'Cloudinary is not configured'});
 upload.single('image')(req,res,async err=>{
 if(err)return res.status(400).json({error:'Choose one image under 1 MB'});
 const b=req.file?.buffer;
 if(!b||!(b.subarray(0,3).equals(Buffer.from([255,216,255]))||b.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))||(b.toString('ascii',0,4)==='RIFF'&&b.toString('ascii',8,12)==='WEBP')))return res.status(400).json({error:'Choose a JPG, PNG or WebP image'});
 try{
 cloudinary.config({cloud_name:process.env.CLOUDINARY_CLOUD_NAME,api_key:process.env.CLOUDINARY_API_KEY,api_secret:process.env.CLOUDINARY_API_SECRET,secure:true});
 const result=await new Promise((resolve,reject)=>cloudinary.uploader.upload_stream({resource_type:'image',folder:'markethub/'+kind,allowed_formats:['jpg','jpeg','png','webp'],transformation:[{width:kind==='avatar'?400:1200,height:kind==='avatar'?400:1200,crop:'limit',quality:'auto',fetch_format:'auto'}]},(error,data)=>error?reject(error):resolve(data)).end(b));
 if(kind==='avatar'){req.user.avatar=result.secure_url;await req.user.save();}
 res.json({url:result.secure_url});
 }catch{res.status(502).json({error:'Image upload failed. Check Cloudinary configuration and quota.'})}
 });
});
export default router;
