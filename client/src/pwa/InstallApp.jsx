import React, {useEffect,useState} from 'react';
import {Download,X} from 'lucide-react';
import './install.css';
let pending = null;
window.addEventListener('beforeinstallprompt', event => {event.preventDefault();pending=event;window.dispatchEvent(new Event('mh-install-ready'));});
const standalone=()=>window.matchMedia('(display-mode: standalone)').matches || navigator.standalone===true;
export default function InstallApp(){
 const [installed,setInstalled]=useState(standalone),[ready,setReady]=useState(Boolean(pending)),[open,setOpen]=useState(()=>!sessionStorage.getItem('mh-install-dismissed')),[help,setHelp]=useState(false);
 useEffect(()=>{const media=window.matchMedia('(display-mode: standalone)');const sync=()=>setInstalled(standalone());const available=()=>setReady(Boolean(pending));const done=()=>{pending=null;setReady(false);setInstalled(true);};window.addEventListener('mh-install-ready',available);window.addEventListener('appinstalled',done);media.addEventListener('change',sync);available();return()=>{window.removeEventListener('mh-install-ready',available);window.removeEventListener('appinstalled',done);media.removeEventListener('change',sync);};},[]);
 async function install(){if(!pending){setHelp(true);return;}const event=pending;pending=null;setReady(false);try{await event.prompt();const result=await event.userChoice;if(result.outcome==='accepted')setOpen(false);else setHelp(true);}catch{setHelp(true);}}
 function dismiss(){sessionStorage.setItem('mh-install-dismissed','1');setOpen(false);setHelp(false);}
 if(installed)return null;
 return <aside className="mh-install" aria-label="Install MarketHub">{open?<section className="mh-install-card"><button className="mh-install-close" aria-label="Dismiss installation banner" onClick={dismiss}><X size={18}/></button><div className="mh-install-heading"><img src="/icons/icon-192.png" alt=""/><div><strong>MarketHub app</strong><small>Shop directly from your home screen</small></div></div><button className="mh-install-primary" onClick={install}><Download size={18}/> {ready?'Install MarketHub':'Get the app'}</button>{help&&<div className="mh-install-help">On iPhone, open Safari, tap Share, then Add to Home Screen. On Android or desktop, open the browser menu and choose Install app or Add to Home screen if available. If unavailable, try Chrome, Edge or Safari.</div>}</section>:<button className="mh-install-reopen" onClick={()=>setOpen(true)}><Download size={17}/> Install app</button>}</aside>;
}
