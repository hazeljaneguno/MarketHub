import React,{useState} from 'react';
import {UserRound,Users,LogOut,Plus,X,CircleHelp} from 'lucide-react';
import './account.css';
export default function AccountMenu({user,onProfile,onHelp,onSwitch,onLogout}){
 const [open,S]=useState(false);return <div className="mh-account-menu"><button type="button" className="mh-account-trigger" onClick={()=>S(!open)} aria-label="Account menu" aria-expanded={open}>{user.avatar?<img src={user.avatar} alt=""/>:<UserRound size={21}/>}</button>{open&&<><button type="button" className="mh-account-overlay" aria-label="Close account menu" onClick={()=>S(false)}/><section className="mh-account-panel" aria-label="Account options"><strong>{user.name}</strong><small>{user.role}</small>{[[UserRound,'My profile',onProfile],[Users,'Switch account',onSwitch],[CircleHelp,'Help Center',onHelp],[LogOut,'Sign out',onLogout]].filter(([, ,fn])=>typeof fn==='function').map(([Icon,label,fn])=><button type="button" key={label} onClick={()=>{S(false);fn?.()}}><Icon size={19}/>{label}</button>)}</section></>}</div>
}
