import React, { useState } from 'react';
import { SettingsCenter } from './ControlCenter';
import Dashboard from './Dashboard';
import Reports from './Reports';
import Accounts from './Accounts';
import Payments from './Payments';
import Categories from './Categories';
export function AdminPage({ tab, orders = [], products = [], users = [], onTab, refresh, run, api }) {
    const [period, setPeriod] = useState('All time');
    const [query, setQuery] = useState('');
    const props = { tab, orders, products, users, onTab, refresh, run, api, period, setPeriod, query, setQuery };
    switch (tab) {
        case 'Dashboard': return <Dashboard {...props}/>;
        case 'Reports': return <Reports {...props}/>;
        case 'Sellers':
        case 'Customers':
        case 'Riders': return <Accounts {...props}/>;
        case 'Payments': return <Payments orders={orders}/>;
        case 'Categories': return <Categories products={products} onTab={onTab}/>;
        default: return <SettingsCenter api={api}/>;
    }
}
