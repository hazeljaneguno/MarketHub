import {Gift,Megaphone,Wrench,Truck,PackagePlus,PackageCheck,TrendingDown,RefreshCw,AlertTriangle} from 'lucide-react';
const types={
 seasonal:['Seasonal greeting',Gift,'#166534','#f0fdf4'],
 promotion:['Promotion',Gift,'#be185d','#fdf2f8'], general:['General',Megaphone,'#2563eb','#eff6ff'], maintenance:['Maintenance',Wrench,'#92400e','#fffbeb'], delivery:['Delivery',Truck,'#7c3aed','#f5f3ff'],
 'new arrival':['New arrival',PackagePlus,'#0f766e','#f0fdfa'], 'back in stock':['Back in stock',PackageCheck,'#15803d','#f0fdf4'], 'price drop':['Price drop',TrendingDown,'#c2410c','#fff7ed'], 'product update':['Product update',RefreshCw,'#0e7490','#ecfeff'], 'special offer':['Special offer',Gift,'#be185d','#fdf2f8'], 'product advisory':['Product advisory',AlertTriangle,'#b91c1c','#fef2f2']
};
export function getAnnouncementType(category){const [label,icon,color,background]=types[String(category||'').toLowerCase()]||types.general;return {label,icon,color,background};}
export function categoryOptions(values){return values.map(value=>({value,...getAnnouncementType(value)}));}
