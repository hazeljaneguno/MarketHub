import React, { useEffect, useState } from 'react';

import {
    LayoutDashboard,
    ShoppingCart,
    Package,
    LayoutGrid,
    Store,
    Users,
    UserRound,
    Bike,
    Wallet,
    Bell,
    MessageCircle,
    Settings,
    ChartColumn,
    Menu,
    X,
    LogOut,
    ShoppingBag,
    RefreshCw,
    PanelLeftClose,
    PanelLeftOpen,
    Megaphone
} from 'lucide-react';

import {
    Eye,
    Pencil,
    Trash2,
    Archive,
    ArchiveRestore
} from 'lucide-react';

import {
    CalendarDays,
    CalendarCheck,
    CalendarRange,
    Calendar
} from 'lucide-react';

import {
    QuickActions,
    SettingsCenter
} from './ControlCenter';

import { money } from '../services/api';

import './admin.css';

import ModernSelect from '../components/ModernSelect';



/* ========================================
   SIDEBAR NAVIGATION
======================================== */

const links = [
    ['Dashboard', LayoutDashboard],
    ['Orders', ShoppingCart],
    ['Products', Package],
    ['Categories', LayoutGrid],
    ['Sellers', Store],
    ['Customers', Users],
    ['Riders', Bike],
    ['Payments', Wallet],
    ['Messages', MessageCircle],
    ['Notifications', Bell],
    ['Announcements', Megaphone],
    ['Reports', ChartColumn],
    ['Settings', Settings],
    ['Profile', UserRound]
];


/* ========================================
   ADMIN RESPONSIVE LAYOUT
======================================== */

export function AdminShell({
    tab,
    onTab,
    user,
    logout,
    notices = [],
    children,
    onProfile
}) {

    const [mobile, setMobile] = useState(
        () => window.matchMedia('(max-width: 760px)').matches
    );

    const [open, setOpen] = useState(false);

    const [collapsed, setCollapsed] = useState(
        () => localStorage.getItem('mh-admin-collapsed') === 'true'
    );

    const unread = notices.filter(n => !n.read).length;


    /* ========================================
       RESPONSIVE SCREEN DETECTION
    ======================================== */

    useEffect(() => {

        const media = window.matchMedia(
            '(max-width: 760px)'
        );

        function handleResize(event) {
            setMobile(event.matches);
            setOpen(false);
        }

        media.addEventListener('change', handleResize);

        return () => {
            media.removeEventListener('change', handleResize);
        };

    }, []);


    /* ========================================
       REMEMBER DESKTOP SIDEBAR
    ======================================== */

    useEffect(() => {

        localStorage.setItem(
            'mh-admin-collapsed',
            String(collapsed)
        );

    }, [collapsed]);


    /* ========================================
       PREVENT BACKGROUND SCROLLING
    ======================================== */

    useEffect(() => {

        if (!mobile || !open) return;

        const previous = document.body.style.overflow;

        document.body.style.overflow = 'hidden';

        function handleKey(event) {

            if (event.key === 'Escape') {
                setOpen(false);
            }

        }

        window.addEventListener('keydown', handleKey);

        return () => {

            document.body.style.overflow = previous;

            window.removeEventListener(
                'keydown',
                handleKey
            );

        };

    }, [mobile, open]);


    /* ========================================
       CLOSE MOBILE SIDEBAR ON NAVIGATION
    ======================================== */

    useEffect(() => {
        setOpen(false);
    }, [tab]);


    function toggleSidebar() {

        if (mobile) {
            setOpen(value => !value);
        } else {
            setCollapsed(value => !value);
        }

    }


    function navigate(name) {

        if (name === 'Profile' && onProfile) {
            onProfile();
        } else {
            onTab(name);
        }

        setOpen(false);

    }


    const shellClass = [
        'admin-shell',
        !mobile && collapsed ? 'collapsed' : '',
        mobile && open ? 'drawer-open' : ''
    ].filter(Boolean).join(' ');


    return (

        <div className={shellClass}>

            {/* ========================================
                ADMIN SIDEBAR
            ======================================== */}

            <aside
                id="admin-sidebar"
                className={`admin-sidebar ${open ? 'open' : ''}`}
                aria-label="Administrator navigation"
                inert={mobile && !open ? true : undefined}
            >

                <div className="admin-brand">

                    <div className="admin-brand-icon">
                        <ShoppingBag size={24} />
                    </div>

                    <div className="admin-brand-text">

                        <strong>MarketHub</strong>

                        <small>ADMIN CENTER</small>

                    </div>

                    <button
                        type="button"
                        className="admin-sidebar-close"
                        aria-label="Close sidebar"
                        onClick={() => setOpen(false)}
                    >
                        <X size={20} />
                    </button>

                </div>


                <nav className="admin-links">

                    <small className="admin-nav-label">
                        MANAGEMENT
                    </small>

                    {links.map(([name, Icon]) => (

                        <button
                            type="button"
                            key={name}
                            className={
                                tab === name ? 'selected' : ''
                            }
                            aria-label={name}
                            aria-current={
                                tab === name ? 'page' : undefined
                            }
                            title={
                                collapsed && !mobile
                                    ? name
                                    : undefined
                            }
                            onClick={() => navigate(name)}
                        >

                            <Icon size={20} />

                            <span className="admin-link-text">
                                {name}
                            </span>

                            {name === 'Notifications' &&
                                unread > 0 && (

                                    <b className="admin-notice-count">
                                        {unread > 99 ? '99+' : unread}
                                    </b>

                                )
                            }

                        </button>

                    ))}

                </nav>


                <div className="admin-sidebar-footer">

                    <button
                        type="button"
                        className="admin-logout"
                        aria-label="Sign out"
                        title="Sign out"
                        onClick={logout}
                    >

                        <LogOut size={20} />

                        <span className="admin-link-text">
                            Sign out
                        </span>

                    </button>

                </div>

            </aside>


            {/* MOBILE BACKGROUND OVERLAY */}

            {mobile && open && (

                <button
                    type="button"
                    className="admin-overlay"
                    aria-label="Close sidebar"
                    onClick={() => setOpen(false)}
                />

            )}


            {/* ========================================
                ADMIN MAIN BODY
            ======================================== */}

            <div className="admin-body">

                <header className="admin-top">

                    <button
                        type="button"
                        className="admin-menu"
                        onClick={toggleSidebar}
                        aria-label={
                            mobile
                                ? open ? 'Close menu' : 'Open menu'
                                : collapsed
                                    ? 'Expand sidebar'
                                    : 'Collapse sidebar'
                        }
                        aria-controls="admin-sidebar"
                        aria-expanded={
                            mobile ? open : !collapsed
                        }
                    >

                        {mobile ? (

                            open
                                ? <X size={22} />
                                : <Menu size={22} />

                        ) : (

                            collapsed
                                ? <PanelLeftOpen size={22} />
                                : <PanelLeftClose size={22} />

                        )}

                    </button>


                    <div className="admin-top-title">

                        <strong>{tab}</strong>

                        <small>MarketHub Admin Center</small>

                    </div>


                    <div className="admin-top-right">

                        <button
                            type="button"
                            className="admin-notification-button"
                            aria-label={`Notifications, ${unread} unread`}
                            onClick={() => navigate('Notifications')}
                        >

                            <Bell size={21} />

                            {unread > 0 && (

                                <b>
                                    {unread > 99 ? '99+' : unread}
                                </b>

                            )}

                        </button>


                        <button
                            type="button"
                            className="admin-avatar"
                            aria-label="Open my profile"
                            onClick={() => navigate('Profile')}
                        >

                            {user.avatar ? (

                                <img
                                    src={user.avatar}
                                    alt=""
                                />

                            ) : (

                                user.name?.[0]?.toUpperCase() || 'A'

                            )}

                        </button>


                        <button
                            type="button"
                            className="admin-account-name"
                            onClick={() => navigate('Profile')}
                        >

                            <strong>{user.name}</strong>

                            <small>Administrator</small>

                        </button>

                    </div>

                </header>


                <main className="admin-main">

                    {children}

                </main>

            </div>

        </div>

    );

}

export function AdminPage({tab,orders,products,users,onTab,refresh,run,api}){

	const [period,S]=useState('All time'),[query,Q]=useState('');
	const now=new Date();const start=new Date(now);start.setHours(0,0,0,0);
	if(period==='Last 7 days')start.setDate(start.getDate()-6);
	if(period==='This month')start.setDate(1);
	const rows=orders.filter(o=>period==='All time'||new Date(o.createdAt)>=start);
	const paid=rows.filter(o=>o.paymentStatus==='Paid');
	const total=paid.reduce((a,o)=>a+o.total,0);
	const pending=users.filter(u=>!u.approved&&['seller','rider'].includes(u.role));
	const metrics=[['Paid order value',money(total),Wallet],
	['Orders',rows.length,ShoppingCart],
	['Delivered',rows.filter(o=>['Delivered','Completed'].includes(o.status)).length,Package],
	['Active sellers',users.filter(u=>u.role==='seller'&&u.approved).length,Store],
	['Customers',users.filter(u=>u.role==='customer').length,Users],
	['Active riders',users.filter(u=>u.role==='rider'&&u.approved).length,Bike],
	['Products',products.filter(p=>p.active).length,Package],
	['Pending approvals',pending.length,Bell]];
	const filter=x=>JSON.stringify(x).toLowerCase().includes(query.toLowerCase());
	const table=(list)=> 
	<div className="admin-table">
		<table>
			<thead>
				<tr>
					<th>Order</th>
					<th>Status</th>
					<th>Payment</th>
					<th>Total</th>
				</tr>
			</thead>
			<tbody>{list.map(o=>
				<tr key={o._id}>
					<td>#{o._id.slice(-8)}</td>
					<td>{o.status}</td>
					<td>{o.paymentMethod} / {o.paymentStatus}</td>
					<td>{money(o.total)}</td>
				</tr>
			)}
		</tbody>
	</table>
	{
		!list.length&&
		<div className="admin-empty">No orders yet</div>
	}
</div>;
if(['Dashboard','Reports'].includes(tab)){const days=Array.from({length:7},(_,i)=>{const d=new Date(now);d.setDate(d.getDate()-6+i);return {label:d.toLocaleDateString('en-PH',{weekday:'short'}),value:paid.filter(o=>new Date(o.createdAt).toDateString()===d.toDateString()).reduce((a,o)=>a+o.total,0)}});const max=Math.max(1,...days.map(d=>d.value));return <><div className="admin-heading"><div><h1>{tab==='Dashboard'?'Dashboard overview':'Sales reports'}</h1><p>Welcome back. Here is your marketplace activity.</p></div><div className="admin-actions">
<ModernSelect
    value={period}
    onChange={S}
    label="Report period"
    icon={CalendarDays}
    options={[
        {
            label: 'All time',
            value: 'All time',
            icon: CalendarDays
        },
        {
            label: 'Today',
            value: 'Today',
            icon: CalendarCheck
        },
        {
            label: 'Last 7 days',
            value: 'Last 7 days',
            icon: CalendarRange
        },
        {
            label: 'This month',
            value: 'This month',
            icon: Calendar
        }
    ]}
/>
<button className="secondary" onClick={()=>run(refresh)}><RefreshCw size={16}/> Refresh</button></div></div>{tab==='Dashboard'&&<QuickActions {...{orders,users,onTab}}/>}<div className="admin-metrics">{metrics.map(([name,value,Icon])=><div className="admin-card" key={name}><span className="metric-icon"><Icon size={21}/></span><small>{name}</small><strong>{value}</strong></div>)}</div><div className="admin-columns"><section className="admin-card"><h2>Paid order value · last 7 days</h2><p className="muted">Grouped by order creation date</p><div className="admin-chart">{days.map(d=><div key={d.label}><small>{money(d.value)}</small><div className="bar-track"><i style={{height:`${d.value/max*100}%`}}/></div><small>{d.label}</small></div>)}</div></section><section className="admin-card"><h2>Pending approvals</h2>{['seller','rider'].map(r=><button className="admin-approval" key={r} onClick={()=>onTab(r==='seller'?'Sellers':'Riders')}>{r==='seller'?'Seller applications':'Rider applications'}<b>{pending.filter(u=>u.role===r).length}</b></button>)}<h2>Order status</h2>{['Pending','Preparing','Ready for pickup','Out for delivery','Delivered'].map(s=><div className="admin-status" key={s}>{s}<b>{rows.filter(o=>o.status===s).length}</b></div>)}</section></div><section className="admin-card"><div className="admin-heading"><h2>Recent orders</h2><button className="secondary" onClick={()=>onTab('Orders')}>View all</button></div>{table(rows.slice(0,8))}</section></>}
if(['Sellers','Customers','Riders'].includes(tab)){const role={Sellers:'seller',Customers:'customer',Riders:'rider'}[tab];const list=users.filter(u=>u.role===role&&filter(u));return <><h1>{tab}</h1><input placeholder={'Search '+tab.toLowerCase()} value={query} onChange={e=>Q(e.target.value)}/><section className="admin-card admin-table"><table><thead><tr><th>Name</th><th>Email</th><th>Status</th><th>Action</th></tr></thead><tbody>{list.map(u=><tr key={u.id}><td>{u.name}</td><td>{u.email}</td><td>{u.approved?'Active':'Not approved'}</td><td><button className="secondary" onClick={()=>run(async()=>{await api('/users/'+u.id,'PATCH',{approved:!u.approved});await refresh()})}>{u.approved?'Suspend':'Approve'}</button></td></tr>)}</tbody></table>{!list.length&&<div className="admin-empty">No accounts found</div>}</section></>}
if(tab==='Payments')return <><h1>Payments</h1><p>Paid order value: {money(orders.filter(o=>o.paymentStatus==='Paid').reduce((a,o)=>a+o.total,0))}</p><section className="admin-card">{table(orders)}</section></>;
if (tab === 'Categories') {

    const categories = [
        ...new Set(
            products.map(p => p.category).filter(Boolean)
        )
    ].map(name => ({
        name,
        items: products.filter(p => p.category === name)
    }));

    return (

        <section className="admin-categories">

            <div className="admin-heading">

                <div>
                    <h1>Product categories</h1>
                    <p>Browse categories used by marketplace sellers.</p>
                </div>

                <span className="category-total">
                    {categories.length} categories
                </span>

            </div>

            <div className="admin-card">

                {categories.map(category => (

                    <div
                        className="admin-category-row"
                        key={category.name}
                    >

                        <div className="admin-category-icon">
                            <Package size={22} />
                        </div>

                        <div className="admin-category-info">

                            <strong>{category.name}</strong>

                            <small>
                                {category.items.length} {
                                    category.items.length === 1
                                        ? 'product'
                                        : 'products'
                                }
                            </small>

                        </div>

                        <button
                            type="button"
                            className="admin-category-action"
                            title="View products"
                            aria-label={`View products in ${category.name}`}
                            onClick={() => onTab('Products')}
                        >
                            <Eye size={18} />
                        </button>

                    </div>

                ))}

                {!categories.length && (

                    <div className="admin-category-empty">

                        <Package size={36} />

                        <strong>No categories yet</strong>

                        <p>
                            Categories will appear when sellers
                            add products.
                        </p>

                    </div>

                )}

            </div>

        </section>

    );

}
return <SettingsCenter api={api}/>}
