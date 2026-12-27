import React from 'react';
import {getAnnouncementType} from './announcementTypes';
import './announcement-theme.css';
export function CategoryLabel({category}){const t=getAnnouncementType(category),Icon=t.icon;return <span className="mh-category-label" style={{color:t.color,background:t.background}}><Icon size={16}/>{t.label}</span>}
export default function AnnouncementPreview({category,title,text,image}){const t=getAnnouncementType(category);return <article className="mh-category-preview" style={{'--ac':t.color,'--ab':t.background}}><CategoryLabel category={category}/><h3>{title||'Announcement title'}</h3>{image&&<img src={image} alt="Announcement attachment"/>}<p>{text||'Your message appears here.'}</p><small>MarketHub · Preview</small></article>}
