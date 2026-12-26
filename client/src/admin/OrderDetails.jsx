import AccountPicker from '../components/AccountPicker';
import React,{useState} from 'react';
import {money} from '../services/api';
import './orders.css';
const stages=['Pending','Confirmed','Preparing','Ready for pickup','Rider assigned','Out for delivery','Delivered','Completed'];
export default function OrderDetails({order,users,orders,busy,onAssign,onStatus,onClose}){
 const [rider,setRider]=useState(order.rider||'');
 const eligible=users.filter(u=>u.role==='rider'&&u.approved);
 const ready=['Pending','Confirmed','Preparing','Ready for pickup'].includes(order.status);
 const next={Pending:['Confirmed','Accept order'],Confirmed:['Preparing','Start preparing'],Preparing:['Ready for pickup','Ready for pickup']}[order.status];
 const stage=stages.indexOf(order.status==='Ready for pickup'&&order.rider?'Rider assigned':order.status);
 const name=id=>users.find(u=>String(u.id)===String(id))?.name||'Not assigned';
 const date=v=>v?new Date(v).toLocaleString('en-PH'):'—';
 return <section className="admin-card compact-order"><div className="admin-heading"><div><h2>Order #{order._id.slice(-8)}</h2><small>{date(order.createdAt)}</small></div><span className="order-state">{order.status}</span><button className="secondary" onClick={onClose}>Close</button></div>
 <div className="order-progress-scroll"><ol className="order-progress" aria-label="Order progress">{stages.map((s,i)=><li key={s} className={i<=stage?'reached':''} aria-current={i===stage?'step':undefined}><b>{i<stage?'✓':i+1}</b><span>{s}</span></li>)}</ol></div>
 <div className="order-preparation"><div><strong>Order preparation</strong><small>{next?`Current status: ${order.status}`:order.status==='Ready for pickup'?'Ready for rider pickup.':order.status}</small></div>{next&&<button type="button" disabled={busy} onClick={()=>onStatus(next[0])}>{next[1]}</button>}</div>
 <div className="order-summary">{[['Customer',name(order.customer)],['Seller',name(order.seller)],['Total',money(order.total)],['Payment',`${order.paymentMethod} · ${order.paymentStatus}`],['Address',order.address],['Phone',order.phone]].map(([k,v])=><div key={k}><small>{k}</small><strong>{v||'—'}</strong></div>)}</div>
 <form className="order-assignment" onSubmit={e=>{e.preventDefault();if(ready&&rider&&eligible.some(u=>u.id===rider))onAssign(rider)}}><strong>Delivery rider</strong><AccountPicker value={rider} onChange={setRider} placeholder="Select approved rider" disabled={busy} options={eligible.map(u=>({value:u.id,label:u.name,detail:`${orders.filter(o=>String(o.rider)===String(u.id)&&!['Delivered','Completed','Cancelled'].includes(o.status)).length} active deliveries`}))}/><button disabled={!ready||busy||!rider||rider===order.rider||!eligible.some(u=>u.id===rider)}>{order.rider?'Reassign':'Assign'}</button></form>
 <small className="order-hint">{order.rider?`Assigned to ${name(order.rider)}. `:''}{!ready?'Assignment is locked after delivery starts.':!eligible.length?'Add and approve a rider first.':'Choose a rider. Pickup remains locked until the seller is ready.'}</small>
 <details className="order-items"><summary>Items ({order.items?.length||0})</summary>{order.items?.map((i,j)=><p key={j}>{i.name} × {i.quantity} · {money(i.price*i.quantity)}</p>)}</details></section>
}
