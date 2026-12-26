import React from 'react';
import {Reply,Image,ShoppingBag,Package} from 'lucide-react';
export default function ReplyPreview({quoted,mine,me,contact,onJump,children}){
 const name=quoted?.from===me?'you':contact?.name||'the other person';
 const label=mine?(quoted?.from===me?'You replied to yourself':`You replied to ${name}`):(quoted?.from===me?`${contact?.name||'Someone'} replied to you`:`${contact?.name||'Someone'} replied to themselves`);
 return <div className="mh-replied"><div className="mh-replied-label"><Reply size={13}/>{quoted?label:'Reply to a message'}</div><button type="button" className="mh-quote" disabled={!quoted} onClick={()=>onJump(quoted._id)} aria-label="Jump to original message">{quoted?.image?<img src={quoted.image} alt="Original attachment"/>:quoted?.text?<span>{quoted.text}</span>:quoted?.product?<span><ShoppingBag size={16}/> Product</span>:quoted?.order?<span><Package size={16}/> Order</span>:<span>Message unavailable</span>}</button><div className="mh-replied-new">{children}</div></div>
}
