import React from 'react';
import {ClipboardList,ClipboardCheck,PackageCheck,Bike,CheckCircle,XCircle} from 'lucide-react';
import './delivery-progress.css';
const steps=[['Assigned',ClipboardList,'#64748b'],['Accepted',ClipboardCheck,'#2563eb'],['Ready',PackageCheck,'#b45309'],['Delivering',Bike,'#7c3aed'],['Delivered',CheckCircle,'#15803d']];
export default function DeliveryProgress({currentStep=0,cancelled=false,declined=false}){
 if(cancelled||declined)return <div className="mh-progress-stopped"><XCircle size={20}/>{cancelled?'Order cancelled':'Assignment declined'}</div>;
 const step=Math.max(0,Math.min(4,Math.floor(Number(currentStep)||0)));
 return <ol className="mh-delivery-progress" aria-label="Delivery progress" style={{'--progress-accent':steps[step][2]}}>{steps.map(([label,Icon],i)=><li key={label} className={i<step?'complete':i===step?'current':'pending'} aria-current={i===step?'step':undefined}><span className="mh-progress-icon"><Icon size={20} aria-hidden="true"/></span><span>{label}</span></li>)}</ol>;
}
