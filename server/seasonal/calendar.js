export const events = [
 ['newyear',1,1,'Happy New Year!','Wishing you a wonderful new year from MarketHub.'],
 ['valentine',2,14,'Happy Valentine’s Day!','Wishing you a day filled with love and kindness.'],
 ['summer',3,1,'Welcome to summer!','Enjoy the sunny season with your local community.'],
 ['independence',6,12,'Happy Independence Day!','Celebrating Philippine Independence Day with our community.'],
 ['halloween',10,31,'Happy Halloween!','Have a fun and safe Halloween.'],
 ['christmas',12,25,'Merry Christmas!','Warm Christmas wishes from MarketHub.'],
 ['newyearseve',12,31,'Happy New Year’s Eve!','Wishing everyone a safe and joyful celebration.']
];
export function localDate(now=new Date()) {
 const p=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Manila',year:'numeric',month:'numeric',day:'numeric'}).formatToParts(now).map(x=>[x.type,x.value]));
 return {year:+p.year,month:+p.month,day:+p.day};
}
export function dueEvent(now=new Date()) {const {year,month,day}=localDate(now);const e=events.find(x=>x[1]===month&&x[2]===day);return e?{key:`${e[0]}-${year}`,title:e[3],text:e[4],scheduledAt:new Date(Date.UTC(year,month-1,day)-8*3600000)}:null;}
export function activeSeason(now=new Date()){const {month:m,day:d}=localDate(now);return m===1&&d<=7?'newyear':m===2&&d<=14?'valentine':m>=3&&m<=5?'summer':m===6&&d===12?'independence':m===10&&d>=25?'halloween':m===12&&d<=25?'christmas':m===12&&d>=26?'newyearseve':'everyday';}
