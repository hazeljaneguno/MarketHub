import React,{useEffect,useRef,useState} from 'react';
import {SmilePlus,Reply} from 'lucide-react';
import {createPortal} from 'react-dom';
const emojis=['👍','❤️','😂','😮','😢','😡'];
export default function ReactionPicker({message,me,onReact,onReply,request}){
 const anchor=useRef(null),popup=useRef(null);const [position,setPosition]=useState(null);
 const selected=message.reactions?.find(x=>String(x.user)===String(me))?.emoji||'';
 function open(){if(!anchor.current)return;const r=anchor.current.getBoundingClientRect();setPosition({left:Math.max(8,Math.min(r.left-90,window.innerWidth-252)),top:r.top>65?r.top-56:Math.min(r.bottom+8,window.innerHeight-58)})}
 function toggle(){if(position)setPosition(null);else open()}
 useEffect(()=>{if(request)open()},[request]);
 useEffect(()=>{if(!position)return;const close=e=>{if(!anchor.current?.contains(e.target)&&!popup.current?.contains(e.target))setPosition(null)};const escape=e=>{if(e.key==='Escape'){setPosition(null);anchor.current?.focus()}};const hide=()=>setPosition(null);document.addEventListener('pointerdown',close);document.addEventListener('keydown',escape);window.addEventListener('resize',hide);window.addEventListener('scroll',hide,true);return()=>{document.removeEventListener('pointerdown',close);document.removeEventListener('keydown',escape);window.removeEventListener('resize',hide);window.removeEventListener('scroll',hide,true)}},[position]);
 return <div className="mh-actions"><button type="button" title="Reply" aria-label="Reply" onClick={onReply}><Reply size={17}/></button><button type="button" ref={anchor} title="Add reaction" aria-label="Add reaction" aria-expanded={!!position} onClick={toggle}><SmilePlus size={19}/></button>{position&&createPortal(<div ref={popup} className="mh-reaction-popup" style={position} role="group" aria-label="Message reactions">{emojis.map(emoji=><button type="button" key={emoji} aria-label={'React '+emoji} aria-pressed={selected===emoji} onClick={()=>{setPosition(null);onReact(selected===emoji?'':emoji)}}>{emoji}</button>)}</div>,document.body)}</div>
}
