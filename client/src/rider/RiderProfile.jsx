import React from 'react';
import {UserRound,Mail,Phone,Bike,MapPin,ShieldCheck} from 'lucide-react';
import ImageUpload from '../components/ImageUpload';
import {RiderReviews} from '../extras/Ratings';
import './rider-profile.css';
export default function RiderProfile({user,onAvatar}) {
 const fields=[[UserRound,'Full name',user.name],[Mail,'Email address',user.email],[Phone,'Contact number',user.phone],[Bike,'Vehicle type',user.vehicle],[MapPin,'Delivery area',user.address]];
 return <section className="rider-profile-page">
  <section className="rider-card rider-profile-summary">
   <ImageUpload kind="avatar" initial={user.avatar||''} onUploaded={onAvatar}/>
   <div className="rider-profile-name"><h1>{user.name}</h1><p>Delivery rider</p><span className="rider-profile-status"><ShieldCheck size={16}/>{user.approved?'Approved account':'Awaiting approval'}</span></div>
  </section>
  <section className="rider-card rider-profile-info"><h2>Personal information</h2>{fields.map(([Icon,label,value])=><div className="rider-profile-field" key={label}><Icon size={20}/><div><small>{label}</small><strong>{value||'Not provided'}</strong></div></div>)}</section>
  <RiderReviews/>
 </section>;
}
