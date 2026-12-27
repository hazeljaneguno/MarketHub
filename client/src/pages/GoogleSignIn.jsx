import React,{useEffect,useRef,useState} from 'react';
let loading, initialized, active;
function load(){
 if(window.google?.accounts?.id)return Promise.resolve(window.google.accounts.id);
 if(!loading)loading=new Promise((resolve,reject)=>{
  const script=document.createElement('script');script.src='https://accounts.google.com/gsi/client';script.async=true;
  script.onload=()=>window.google?.accounts?.id?resolve(window.google.accounts.id):(script.remove(),reject(Error('Google sign-in unavailable')));
  script.onerror=()=>{script.remove();reject(Error('Unable to load Google sign-in'))};document.head.appendChild(script);
 }).catch(e=>{loading=undefined;throw e});return loading;
}
export default function GoogleSignIn({clientId,onSuccess,onError}){
 const [status,Status]=useState("loading"),[attempt,Attempt]=useState(0);
 const node=useRef(null),callbacks=useRef({onSuccess,onError});callbacks.current={onSuccess,onError};
 useEffect(()=>{if(!clientId)return;Status("loading");let cancelled=false;let observer;
 const handler=r=>r?.credential?callbacks.current.onSuccess(r.credential):callbacks.current.onError(Error('Google credential missing'));
 load().then(g=>{if(cancelled||!node.current)return;if(initialized&&initialized!==clientId)throw Error('Reload to change Google client ID');active=handler;
 if(!initialized){g.initialize({client_id:clientId,callback:r=>active?.(r),auto_select:false});initialized=clientId}
 let last=0;const render=()=>{if(!node.current)return;const width=Math.min(400,Math.floor(node.current.clientWidth));if(width<200||width===last)return;last=width;node.current.replaceChildren();g.renderButton(node.current,{theme:'outline',size:'large',shape:'rectangular',text:'continue_with',logo_alignment:'left',width});Status("ready")};render();if(window.ResizeObserver){observer=new ResizeObserver(render);observer.observe(node.current)}
 }).catch(e=>{if(!cancelled){Status("error");callbacks.current.onError(e)}});
 return()=>{cancelled=true;observer?.disconnect();if(active===handler)active=undefined};},[clientId,attempt]);
 return <div className="google-option"><div className="google-signin" ref={node}/>{!clientId?<><button type="button" disabled className="google-fallback">Continue with Google</button><small>Google sign-in is not configured. Please use email sign-in.</small></>:status!=="ready"?<><button type="button" className="google-fallback" disabled={status==="loading"} onClick={()=>Attempt(a=>a+1)}>{status==="loading"?"Loading Google sign-in…":"Retry Google sign-in"}</button></>:null}</div>;
}
