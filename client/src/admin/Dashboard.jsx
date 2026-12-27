import React, { useState } from 'react';
import { Wallet, ShoppingCart, Package, Store, Users, Bike, Bell, CalendarDays, CalendarCheck, CalendarRange, Calendar, RefreshCw } from 'lucide-react';
import { money } from '../services/api';
import { QuickActions } from './ControlCenter';
import ModernSelect from '../components/ModernSelect';
import OrderTable from './OrderTable';
export default function Dashboard({ tab, orders, products, users, onTab, refresh, run, period, setPeriod: S }) {
    const now = new Date();
    const start = new Date(now);
    start.setHours(0, 0, 0, 0);
    if (period === 'Last 7 days')
        start.setDate(start.getDate() - 6);
    if (period === 'This month')
        start.setDate(1);
    const rows = orders.filter(o => period === 'All time' || new Date(o.createdAt) >= start);
    const paid = rows.filter(o => o.paymentStatus === 'Paid');
    const total = paid.reduce((a, o) => a + o.total, 0);
    const pending = users.filter(u => !u.approved && ['seller', 'rider'].includes(u.role));
    const metrics = [['Paid order value', money(total), Wallet],
        ['Orders', rows.length, ShoppingCart],
        ['Delivered', rows.filter(o => ['Delivered', 'Completed'].includes(o.status)).length, Package],
        ['Active sellers', users.filter(u => u.role === 'seller' && u.approved).length, Store],
        ['Customers', users.filter(u => u.role === 'customer').length, Users],
        ['Active riders', users.filter(u => u.role === 'rider' && u.approved).length, Bike],
        ['Products', products.filter(p => p.active).length, Package],
        ['Pending approvals', pending.length, Bell]];
    const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(now); d.setDate(d.getDate() - 6 + i); return { label: d.toLocaleDateString('en-PH', { weekday: 'short' }), value: paid.filter(o => new Date(o.createdAt).toDateString() === d.toDateString()).reduce((a, o) => a + o.total, 0) }; });
    const max = Math.max(1, ...days.map(d => d.value));
    return <><div className="admin-heading"><div><h1>{tab === 'Dashboard' ? 'Dashboard overview' : 'Sales reports'}</h1><p>Welcome back. Here is your marketplace activity.</p></div><div className="admin-actions">
    <ModernSelect value={period} onChange={S} label="Report period" icon={CalendarDays} options={[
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
        ]}/>
    <button className="secondary" onClick={() => run(refresh)}><RefreshCw size={16}/> Refresh</button></div></div>{tab === 'Dashboard' && <QuickActions {...{ orders, users, onTab }}/>}<div className="admin-metrics">{metrics.map(([name, value, Icon]) => <div className="admin-card" key={name}><span className="metric-icon"><Icon size={21}/></span><small>{name}</small><strong>{value}</strong></div>)}</div><div className="admin-columns"><section className="admin-card"><h2>Paid order value · last 7 days</h2><p className="muted">Grouped by order creation date</p><div className="admin-chart">{days.map(d => <div key={d.label}><small>{money(d.value)}</small><div className="bar-track"><i style={{ height: `${d.value / max * 100}%` }}/></div><small>{d.label}</small></div>)}</div></section><section className="admin-card"><h2>Pending approvals</h2>{['seller', 'rider'].map(r => <button className="admin-approval" key={r} onClick={() => onTab(r === 'seller' ? 'Sellers' : 'Riders')}>{r === 'seller' ? 'Seller applications' : 'Rider applications'}<b>{pending.filter(u => u.role === r).length}</b></button>)}<h2>Order status</h2>{['Pending', 'Preparing', 'Ready for pickup', 'Out for delivery', 'Delivered'].map(s => <div className="admin-status" key={s}>{s}<b>{rows.filter(o => o.status === s).length}</b></div>)}</section></div><section className="admin-card"><div className="admin-heading"><h2>Recent orders</h2><button className="secondary" onClick={() => onTab('Orders')}>View all</button></div><OrderTable list={rows.slice(0, 8)}/></section></>;
}
