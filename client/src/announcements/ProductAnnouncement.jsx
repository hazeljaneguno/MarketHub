import React,{useState} from 'react';
import {Megaphone} from 'lucide-react';
import {api} from '../services/api';
import ModernSelect from '../components/ModernSelect';
import './product-announcement.css';
export default function ProductAnnouncement({product}){
 const [open,S]=useState(false),[category,C]=useState('New arrival'),[busy,B]=useState(false),[message,M]=useState('');
 return <div className="mh-product-announcement"><button type="button" className="secondary" onClick={()=>S(v=>!v)} aria-expanded={open}><Megaphone size={17}/> Product announcement</button>{open&&<form onSubmit={async e=>{e.preventDefault();const data=Object.fromEntries(new FormData(e.currentTarget));if(!window.confirm('Publish this update to approved customers?'))return;B(true);M('');try{await api('/product-announcements','POST',{...data,category,productId:product._id});M('Announcement published.');S(false)}catch(err){M(err.message)}finally{B(false)}}}><strong>{product.name}</strong><ModernSelect label="Announcement type" value={category} onChange={C} options={['New arrival','Back in stock','Price drop','Product update','Special offer','Product advisory']}/><label>Title<input name="title" required maxLength={120}/></label><label>Message<textarea name="text" required maxLength={1000}/></label><small>Appears in customer notifications. Use accurate product information.</small><button disabled={busy}>{busy?'Publishing…':'Publish announcement'}</button></form>}{message&&<p role="status">{message}</p>}</div>
}
