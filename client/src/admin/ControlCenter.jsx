import FormSelect from '../components/FormSelect';
import ModernSelect from '../components/ModernSelect';
import AnnouncementPreview,{CategoryLabel} from '../announcements/AnnouncementPreview';
import {categoryOptions} from '../announcements/announcementTypes';
import React,{useEffect,useState} from 'react';
import {Settings,Wallet,Bike,Users,Bell,Palette,ShieldCheck,Server,Megaphone,PackagePlus,ClipboardList,Store,MapPin,ChartColumn} from 'lucide-react';
import ImageUpload from '../components/ImageUpload';
import './control.css';
export function QuickActions({
    orders = [],
    users = [],
    onTab
}) {

    const pendingOrders = orders.filter(
        order => order.status === 'Pending'
    ).length;

    const unassignedOrders = orders.filter(
        order =>
            !order.rider &&
            order.status === 'Ready for pickup'
    ).length;

    const pendingSellers = users.filter(
        user =>
            user.role === 'seller' &&
            !user.approved
    ).length;

    const unpaidOrders = orders.filter(
        order =>
            order.paymentStatus === 'Unpaid' &&
            !['Cancelled', 'Refunded'].includes(order.status)
    ).length;


    const actions = [

        {
            title: 'Pending orders',
            description: 'Review new customer orders',
            tab: 'Orders',
            icon: ClipboardList,
            count: pendingOrders
        },

        {
            title: 'Assign rider',
            description: 'Orders ready for pickup',
            tab: 'Orders',
            icon: Bike,
            count: unassignedOrders
        },

        {
            title: 'Seller approvals',
            description: 'Review new applications',
            tab: 'Sellers',
            icon: Store,
            count: pendingSellers
        },
        
        {
           title: 'Unpaid orders',
            description: 'Review outstanding payments',
            tab: 'Payments',
            icon: Wallet,
            count: unpaidOrders
        }

    ];


    return (

        <section className="admin-card admin-quick-actions">

            <div className="quick-actions-heading">

                <div>

                    <h2>Quick actions</h2>

                    <p className="muted">
                        Important tasks that need your attention.
                    </p>

                </div>

                <button
                    type="button"
                    className="quick-announcement"
                    onClick={() => onTab('Announcements')}
                >

                    <Megaphone size={17} />

                    Create announcement

                </button>

            </div>


            <div className="control-actions">

                {actions.map(action => {

                    const Icon = action.icon;

                    return (

                        <button
                            type="button"
                            key={action.title}
                            onClick={() => onTab(action.tab)}
                        >

                            <div className="quick-action-top">

                                <span className="quick-action-icon">

                                    <Icon size={22} />

                                </span>

                                <b className={
                                    `quick-action-count ${
                                        action.count > 0
                                            ? 'attention'
                                            : ''
                                    }`
                                }>

                                    {action.count}

                                </b>

                            </div>

                            <strong>
                                {action.title}
                            </strong>

                            <small>
                                {action.description}
                            </small>

                        </button>

                    );

                })}

            </div>

        </section>

    );

}
export function SettingsCenter({api}){const [tab,T]=useState('General'),[data,D]=useState(null),[health,H]=useState(null),[msg,M]=useState(''),[busy,B]=useState(false);useEffect(()=>{api('/admin/config').then(D).catch(e=>M(e.message))},[]);const set=(k,v)=>D(d=>({...d,[k]:v}));const save=async e=>{e.preventDefault();B(true);M('');try{D(await api('/admin/config','PUT',data));M('Settings saved')}catch(e){M(e.message)}finally{B(false)}};const tabs=[['General',Settings],['Appearance',Palette],['Payments',Wallet],['Delivery',Bike],['Accounts',Users],['Notifications',Bell],['Security',ShieldCheck],['System',Server]];return <><h1>Settings</h1><p className="muted">Marketplace configuration and service diagnostics</p><div className="control-layout"><aside className="admin-card control-tabs">{tabs.map(([n,I])=><button key={n} className={tab===n?'chosen':''} onClick={()=>{T(n);M('')}}><I size={18}/>{n}</button>)}</aside><section className="admin-card control-form"><h2>{tab}</h2>{msg&&<p role="status">{msg}</p>}{['General','Appearance'].includes(tab)&&data?<form onSubmit={save}>{tab==='General'?<><label>Marketplace name<input required maxLength={80} value={data.name} onChange={e=>set('name',e.target.value)}/></label><label>Description<textarea maxLength={300} value={data.description} onChange={e=>set('description',e.target.value)}/></label><p>Currency: PHP · Time zone: Asia/Manila</p></>:<><label>Seasonal campaign<FormSelect value={data.season} onChange={e=>set('season',e.target.value)}>{['auto','newyear','valentine','summer','school','everyday','christmas'].map(v=><option key={v}>{v}</option>)}</FormSelect></label><label className="control-check"><input type="checkbox" checked={data.banners} onChange={e=>set('banners',e.target.checked)}/> Show promotional banners</label><label className="control-check"><input type="checkbox" checked={data.automaticGreetings!==false} onChange={e=>set("automaticGreetings",e.target.checked)}/> Automatic yearly holiday greetings</label><small>Published on the event date at midnight Philippine time when the server is running. No manual announcement needed.</small></>}<button disabled={busy}>Save changes</button></form>:tab==='System'?<><button onClick={()=>api('/admin/diagnostics').then(H).catch(e=>M(e.message))}>Check configuration</button>{health&&Object.entries(health).map(([k,v])=><div className="control-status" key={k}>{k}<strong>{v?(k==='database'?'Connected':'Configured'):'Unavailable / not configured'}</strong></div>)}<small>Configuration checks do not verify external payment or upload transactions.</small></>:<p>{{Payments:'Cash on delivery is available. Online payment credentials and activation remain server-managed.',Delivery:'Rider assignment, GPS and ratings are managed through Orders and Riders.',Accounts:'Manage approvals and password resets in the account management pages.',Notifications:'Manage broadcasts in Announcements. Order notifications are automatic.',Security:'Keep secrets in Render environment variables. Account password resets are available in account details.'}[tab]||'Loading settings...'}</p>}</section></div></>}
export function CampaignCenter({api}){const [rows,R]=useState([]),[msg,M]=useState(''),[busy,B]=useState(false),[title,T]=useState(''),[text,X]=useState(''),[audience,A]=useState('all'),[category,Cat]=useState('general'),[image,Img]=useState('');const load=()=>api('/admin/campaigns').then(R);useEffect(()=>{load().catch(e=>M(e.message))},[]);const act=async fn=>{B(true);M('');try{await fn();await load();M('Saved successfully')}catch(e){M(e.message)}finally{B(false)}};return <><h1>Announcements & campaigns</h1><p className="muted">Create targeted updates and storefront promotions.</p><div className="control-layout campaign-layout"><section className="admin-card control-form"><h2>Create announcement</h2><form onSubmit={e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.currentTarget));act(async()=>{await api('/admin/campaigns','POST',{...f,banner:false,expiresAt:f.expiresAt?new Date(f.expiresAt).toISOString():null});T('');X('');Img('')})}}><label>Title<input name="title" required maxLength={120} value={title} onChange={e=>T(e.target.value)}/></label><label>Message<textarea name="text" required maxLength={1000} rows={4} value={text} onChange={e=>X(e.target.value)}/></label><label>Audience<FormSelect name="audience" value={audience} onChange={e=>A(e.target.value)}>{['all','customer','seller','rider'].map(v=><option key={v}>{v}</option>)}</FormSelect></label><label>Category<ModernSelect label="Category" value={category} onChange={Cat} options={categoryOptions(['promotion','general','maintenance','delivery'])}/><input type="hidden" name="category" value={category}/></label><label>Optional banner image</label><ImageUpload initial={image} onUploaded={Img}/><p>Published announcements appear in notifications only.</p><label>Optional expiration<input type="datetime-local" name="expiresAt"/></label><button disabled={busy}>Save draft</button></form></section><section className="admin-card"><h2>Preview</h2><AnnouncementPreview {...{category,title,text,image}}/><p>Audience: {audience}</p></section></div>{msg&&<p role="status">{msg}</p>}<section className="admin-card"><h2>Announcement history</h2>{!rows.length&&<p>No announcements yet.</p>}{rows.map(c=><div className="campaign-record" key={c._id}><div><CategoryLabel category={c.category}/><strong>{c.title}</strong><p>{c.text}</p><small>{c.audience} · {c.status} · {c.recipientCount??0} recipients{c.expiresAt?' · Expires '+new Date(c.expiresAt).toLocaleString():''}</small></div><div className="control-record-actions">{c.status==='draft'&&<button disabled={busy} onClick={()=>{if(window.confirm('Publish this announcement to the selected audience?'))act(()=>api('/admin/campaigns/'+c._id+'/publish','POST'))}}>Publish</button>}{['draft','published','failed'].includes(c.status)&&<button className="secondary" disabled={busy} onClick={()=>act(()=>api('/admin/campaigns/'+c._id+'/archive','POST'))}>Archive</button>}</div></div>)}</section></>}
