import React,{useState} from 'react';
import Auth from '../pages/Auth';
import {base} from '../services/api';
import './account.css';
const KEY='mh-saved-identities';
export function identities(){try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch{return []}}
export function remember(user){if(!user?.email)return;localStorage.setItem(KEY,JSON.stringify([...identities().filter(x=>x.email!==user.email),{email:user.email,name:user.name,role:user.role}]))}
export default function AccountChooser({onLogin,onBack}){const [rows,R]=useState(identities),[email,E]=useState('');return <main className="mh-account-chooser"><button type="button" onClick={onBack}>Back to shop</button><h1>Switch account</h1><p>Select an account or sign in with another account. For your security, sign in again to switch.</p>{rows.map(u=><div className="mh-account-row" key={u.email}><button type="button" onClick={()=>E(u.email)}><strong>{u.name}</strong><small>{u.role} · {u.email}</small></button><button type="button" onClick={()=>{const next=rows.filter(x=>x.email!==u.email);localStorage.setItem(KEY,JSON.stringify(next));R(next);if(email===u.email)E('')}}>Forget</button></div>)}<button type="button" onClick={()=>E('')}>Add another account</button><Auth key={email} initialEmail={email} onLogin={onLogin}/></main>}
