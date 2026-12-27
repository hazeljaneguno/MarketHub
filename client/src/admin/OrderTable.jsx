import React, { useState } from 'react';
import { money } from '../services/api';
export default function OrderTable({ list }) {
    return;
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
			<tbody>{list.map(o => <tr key={o._id}>
					<td>#{o._id.slice(-8)}</td>
					<td>{o.status}</td>
					<td>{o.paymentMethod} / {o.paymentStatus}</td>
					<td>{money(o.total)}</td>
				</tr>)}
		</tbody>
	</table>
	{!list.length &&
            <div className="admin-empty">No orders yet</div>}
    </div>;
}
