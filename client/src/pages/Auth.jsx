import React,{useState,useRef} from 'react';
import {Eye,EyeOff} from 'lucide-react';
import {api} from '../services/api';
import GoogleSignIn from './GoogleSignIn';
import './auth.css';
export default function Auth({onLogin}){
 const [register,R]=useState(false),[error,E]=useState(''),[visible,V]=useState(false),[busy,B]=useState(false);const lock=useRef(false);
 const clientId=import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim();
 async function submit(path,body){if(lock.current)return;lock.current=true;B(true);E('');try{onLogin(await api(path,'POST',body))}catch(e){E(e.message)}finally{lock.current=false;B(false)}}
 return <form className="panel auth" onSubmit={e=>{e.preventDefault();submit(register?'/register':'/login',Object.fromEntries(new FormData(e.currentTarget)))}}>
 <h1>{register?'Join MarketHub':'Welcome back'}</h1><p className="auth-intro">{register?'Create your account and discover MarketHub.':'Sign in to your MarketHub account.'}</p>
 {clientId&&<><GoogleSignIn clientId={clientId} onSuccess={credential=>submit('/auth/google',{credential})} onError={e=>E(e.message)}/><small className="google-caption">Google sign-in is for customer accounts.</small><div className="auth-divider">or continue with email</div></>}
 {register&&<><input name="name" placeholder="Full name" autoComplete="name" required/><select name="role"><option value="customer">Customer</option><option value="seller">Seller</option><option value="rider">Rider</option></select></>}
 <input name="email" type="email" placeholder="Email" autoComplete="email" required/>
 <div className="auth-password"><input name="password" type={visible?'text':'password'} placeholder="Password" autoComplete={register?'new-password':'current-password'} minLength={8} required/><button type="button" className="auth-eye" aria-label={visible?'Hide password':'Show password'} aria-pressed={visible} onClick={()=>V(v=>!v)}>{visible?<EyeOff size={20}/>:<Eye size={20}/>}</button></div>
 <button disabled={busy}>{busy?'Please wait...':register?'Create account':'Sign in'}</button>{error&&<p className="error" role="alert">{error}</p>}<button type="button" className="secondary" disabled={busy} onClick={()=>{R(!register);V(false);E('')}}>{register?'Already registered? Sign in':'Create an account'}</button></form>
}
