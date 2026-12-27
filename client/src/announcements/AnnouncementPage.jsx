import {CategoryLabel} from './AnnouncementPreview';
import React,{useEffect,useState} from 'react';
import {ArrowLeft,Megaphone} from 'lucide-react';
import {api} from '../services/api';
import '../help/support.css';
export default function AnnouncementPage({notice,onBack,onProduct}){const [data,D]=useState(null);useEffect(()=>{let live=true;D(null);if(notice.campaignId)api('/announcements/'+notice.campaignId).then(v=>{if(live)D(v)}).catch(()=>{});return()=>{live=false}},[notice.campaignId]);return <article className="mh-support"><button type="button" className="secondary" onClick={onBack}><ArrowLeft size={18}/> Notifications</button><CategoryLabel category={data?.category||notice.category}/><h1>{data?.title||'MarketHub announcement'}</h1><small>{data?.publisher||'MarketHub Administration'} · {new Date(data?.publishedAt||notice.createdAt).toLocaleString()}</small>{data?.image&&<img className="mh-announcement-image" src={data.image} alt="Announcement attachment"/>}<p style={{whiteSpace:'pre-wrap'}}>{data?.text||notice.text}</p>{data?.productId&&onProduct&&<button onClick={()=>onProduct(data.productId)}>View product</button>}</article>}
