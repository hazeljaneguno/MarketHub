import React,{useRef,useState,useEffect} from 'react';
import {Reply,Forward,Copy,X} from 'lucide-react';
export default function SwipeReply({children,onReply,onForward,text,onHold}){
 const gesture=useRef(null),timer=useRef(null),suppress=useRef(false),root=useRef(null);
 const [offset,setOffset]=useState(0),[menu,setMenu]=useState(false);
 const clear=()=>clearTimeout(timer.current);
 useEffect(()=>()=>clearTimeout(timer.current),[]);
 useEffect(()=>{if(!menu)return;const close=e=>{if(!root.current?.contains(e.target))setMenu(false)};const key=e=>{if(e.key==='Escape')setMenu(false)};document.addEventListener('pointerdown',close);document.addEventListener('keydown',key);return()=>{document.removeEventListener('pointerdown',close);document.removeEventListener('keydown',key)}},[menu]);
 function down(e){if(e.button!==0||e.target.closest('button,a,input,.mh-reaction-badge'))return;suppress.current=false;gesture.current={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,mode:'pending'};if(e.pointerType!=='mouse')timer.current=setTimeout(()=>{if(gesture.current?.mode==='pending'){gesture.current.mode='held';suppress.current=true;setMenu(true);onHold?.()}},450)}
 function move(e){const g=gesture.current;if(!g||g.id!==e.pointerId||g.mode==='held')return;const dx=e.clientX-g.x,dy=e.clientY-g.y;if(g.mode==='pending'&&Math.max(Math.abs(dx),Math.abs(dy))>9){clear();g.mode=dx>0&&dx>Math.abs(dy)*1.3?'swipe':'cancel';if(g.mode==='swipe')e.currentTarget.setPointerCapture(e.pointerId)}if(g.mode!=='swipe')return;g.dx=Math.max(0,dx);setOffset(Math.min(64,g.dx*.85));if(g.dx>=48&&!g.ready){g.ready=true;navigator.vibrate?.(12)}else if(g.dx<48)g.ready=false;}
 function finish(e,cancel=false){const g=gesture.current;if(!g||g.id!==e.pointerId)return;clear();gesture.current=null;setOffset(0);if(g.mode==='swipe'){suppress.current=true;if(!cancel&&g.dx>=48){setMenu(false);onReply()}}}
 function action(fn){setMenu(false);fn()}
 return <div ref={root} className="mh-swipe" onPointerDown={down} onPointerMove={move} onPointerUp={e=>finish(e)} onPointerCancel={e=>finish(e,true)} onLostPointerCapture={e=>finish(e,true)} onContextMenu={e=>{if(e.target.closest('button,a,input'))return;e.preventDefault();clear();gesture.current=null;setOffset(0);setMenu(true);onHold?.()}} onClickCapture={e=>{if(suppress.current&&!e.target.closest('.mh-hold-menu')){e.stopPropagation();e.preventDefault();suppress.current=false}}}>
 <span className="mh-swipe-arrow" aria-hidden="true" style={{opacity:Math.min(1,offset/40),transform:`scale(${.65+Math.min(1,offset/40)*.35})`}}><Reply size={18}/></span>
 <div className={'mh-swipe-content '+(offset?'dragging':'')} style={{transform:`translateX(${offset}px)`}}>{children}</div>
 {menu&&<div className="mh-hold-menu" role="group" aria-label="Message actions"><button type="button" onClick={()=>action(onReply)}><Reply size={16}/> Reply</button><button type="button" onClick={()=>action(onForward)}><Forward size={16}/> Forward</button>{text&&<button type="button" onClick={()=>action(()=>navigator.clipboard?.writeText(text).catch(()=>{}))}><Copy size={16}/> Copy</button>}<button type="button" aria-label="Close" onClick={()=>setMenu(false)}><X size={16}/></button></div>}
 </div>
}
