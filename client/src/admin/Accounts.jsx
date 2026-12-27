import React, { useState } from 'react';
export default function Accounts({ tab, users, query, setQuery: Q, run, api, refresh }) {
    const filter = x => JSON.stringify(x).toLowerCase().includes(query.toLowerCase());
    const role = { Sellers: 'seller', Customers: 'customer', Riders: 'rider' }[tab];
    const list = users.filter(u => u.role === role && filter(u));
    return <><h1>{tab}</h1><input placeholder={'Search ' + tab.toLowerCase()} value={query} onChange={e => Q(e.target.value)}/><section className="admin-card admin-table"><table><thead><tr><th>Name</th><th>Email</th><th>Status</th><th>Action</th></tr></thead><tbody>{list.map(u => <tr key={u.id}><td>{u.name}</td><td>{u.email}</td><td>{u.approved ? 'Active' : 'Not approved'}</td><td><button className="secondary" onClick={() => run(async () => { await api('/users/' + u.id, 'PATCH', { approved: !u.approved }); await refresh(); })}>{u.approved ? 'Suspend' : 'Approve'}</button></td></tr>)}</tbody></table>{!list.length && <div className="admin-empty">No accounts found</div>}</section></>;
}
