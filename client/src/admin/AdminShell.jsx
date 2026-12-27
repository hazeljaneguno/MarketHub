import { RefreshCw } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { LayoutDashboard, ShoppingCart, Package, LayoutGrid, Store, Users, UserRound, Bike, Wallet, Bell, MessageCircle, Settings, ChartColumn, Menu, X, LogOut, ShoppingBag, PanelLeftClose, PanelLeftOpen, Megaphone } from 'lucide-react';
import './admin.css';
import './admin-sidebar.css';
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
export function AdminShell({ tab, onTab, user, logout, notices = [], children, onProfile, onRefresh }) {
    const [mobile, setMobile] = useState(() => window.matchMedia('(max-width: 760px)').matches);
    const [open, setOpen] = useState(false);
    const [collapsed, setCollapsed] = useState(() => localStorage.getItem('mh-admin-collapsed') === 'true');
    const unread = notices.filter(n => !n.read).length;
    /* ========================================
       RESPONSIVE SCREEN DETECTION
    ======================================== */
    useEffect(() => {
        const media = window.matchMedia('(max-width: 760px)');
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
        localStorage.setItem('mh-admin-collapsed', String(collapsed));
    }, [collapsed]);
    /* ========================================
       PREVENT BACKGROUND SCROLLING
    ======================================== */
    useEffect(() => {
        if (!mobile || !open)
            return;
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
            window.removeEventListener('keydown', handleKey);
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
        }
        else {
            setCollapsed(value => !value);
        }
    }
    function navigate(name) {
        if (name === 'Profile' && onProfile) {
            onProfile();
        }
        else {
            onTab(name);
        }
        setOpen(false);
    }
    const shellClass = [
        'admin-shell',
        !mobile && collapsed ? 'collapsed' : '',
        mobile && open ? 'drawer-open' : ''
    ].filter(Boolean).join(' ');
    return (<div className={shellClass}>

            {/* ========================================
            ADMIN SIDEBAR
        ======================================== */}

            <aside id="admin-sidebar" className={`admin-sidebar ${open ? 'open' : ''}`} aria-label="Administrator navigation" inert={mobile && !open ? true : undefined}>

                <div className="admin-brand">

                    <div className="admin-brand-icon">
                        <ShoppingBag size={24}/>
                    </div>

                    <div className="admin-brand-text">

                        <strong>MarketHub</strong>

                        <small>ADMIN CENTER</small>

                    </div>

                    <button type="button" className="admin-sidebar-close" aria-label="Close sidebar" onClick={() => setOpen(false)}>
                        <X size={20}/>
                    </button>

                </div>


                <nav className="admin-links">

                    <small className="admin-nav-label">
                        MANAGEMENT
                    </small>

                    {links.map(([name, Icon]) => (<button type="button" key={name} className={tab === name ? 'selected' : ''} aria-label={name} aria-current={tab === name ? 'page' : undefined} title={collapsed && !mobile
                ? name
                : undefined} onClick={() => navigate(name)}>

                            <Icon size={20}/>

                            <span className="admin-link-text">
                                {name}
                            </span>

                            {name === 'Notifications' &&
                unread > 0 && (<b className="admin-notice-count">
                                        {unread > 99 ? '99+' : unread}
                                    </b>)}

                        </button>))}

                </nav>


                <div className="admin-sidebar-footer">

                    <button type="button" className="admin-logout" aria-label="Sign out" title="Sign out" onClick={logout}>

                        <LogOut size={20}/>

                        <span className="admin-link-text">
                            Sign out
                        </span>

                    </button>

                </div>

            </aside>


            {/* MOBILE BACKGROUND OVERLAY */}

            {mobile && open && (<button type="button" className="admin-overlay" aria-label="Close sidebar" onClick={() => setOpen(false)}/>)}


            {/* ========================================
            ADMIN MAIN BODY
        ======================================== */}

            <div className="admin-body">

                <header className="admin-top">

                    <button type="button" className="admin-menu" onClick={toggleSidebar} aria-label={mobile
            ? open ? 'Close menu' : 'Open menu'
            : collapsed
                ? 'Expand sidebar'
                : 'Collapse sidebar'} aria-controls="admin-sidebar" aria-expanded={mobile ? open : !collapsed}>

                        {mobile ? (open
            ? <X size={22}/>
            : <Menu size={22}/>) : (collapsed
            ? <PanelLeftOpen size={22}/>
            : <PanelLeftClose size={22}/>)}

                    </button>


                    <div className="admin-top-title">

                        <strong>{tab}</strong>

                        <small>MarketHub Admin Center</small>

                    </div>


                    <div className="admin-top-right"><button
    type="button"
    className="admin-refresh"
    title="Refresh"
    aria-label="Refresh"
    onClick={() => {
        if (typeof onRefresh === 'function') {
            onRefresh();
        } else {
            window.location.reload();
        }
    }}
>
    <RefreshCw size={20} />
</button>

                        <button type="button" className="admin-notification-button" aria-label={`Notifications, ${unread} unread`} onClick={() => navigate('Notifications')}>

                            <Bell size={21}/>

                            {unread > 0 && (<b>
                                    {unread > 99 ? '99+' : unread}
                                </b>)}

                        </button>


                        <button type="button" className="admin-avatar" aria-label="Open my profile" onClick={() => navigate('Profile')}>

                            {user.avatar ? (<img src={user.avatar} alt=""/>) : (user.name?.[0]?.toUpperCase() || 'A')}

                        </button>


                        <button type="button" className="admin-account-name" onClick={() => navigate('Profile')}>

                            <strong>{user.name}</strong>

                            <small>Administrator</small>

                        </button>

                    </div>

                </header>


                <main className="admin-main">

                    {children}

                </main>

            </div>

        </div>);
}
