import React, { useState } from 'react';
import { money } from '../services/api';
import OrderTable from './OrderTable';
export default function Payments({ orders }) {
    return <><h1>Payments</h1><p>Paid order value: {money(orders.filter(o => o.paymentStatus === 'Paid').reduce((a, o) => a + o.total, 0))}</p><section className="admin-card"><OrderTable list={orders}/></section></>;
}
