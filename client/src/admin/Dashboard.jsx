import React from 'react';

import {
    Wallet,
    ShoppingCart,
    Package,
    Store,
    Users,
    Bike,
    Bell,
    CalendarDays,
    CalendarCheck,
    CalendarRange,
    Calendar,
    RefreshCw
} from 'lucide-react';

import { money } from '../services/api';
import { QuickActions } from './ControlCenter';
import ModernSelect from '../components/ModernSelect';
import OrderTable from './OrderTable';


/* ========================================
   1. COMPACT CURRENCY FORMAT
======================================== */

function compactMoney(value = 0) {

    const amount = Number(value);

    if (!Number.isFinite(amount)) {
        return '₱0';
    }

    return new Intl.NumberFormat('en-PH', {
        style: 'currency',
        currency: 'PHP',
        notation: Math.abs(amount) >= 1000
            ? 'compact'
            : 'standard',
        minimumFractionDigits: 0,
        maximumFractionDigits: 2
    }).format(amount);

}


/* ========================================
   2. REPORT PERIOD OPTIONS
======================================== */

const periodOptions = [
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
];


/* ========================================
   3. DASHBOARD
======================================== */

export default function Dashboard({
    tab,
    orders = [],
    products = [],
    users = [],
    onTab,
    refresh,
    run,
    period = 'All time',
    setPeriod: S
}) {

    const now = new Date();

    const start = new Date(now);

    start.setHours(0, 0, 0, 0);


    /* ========================================
       4. FILTER REPORT PERIOD
    ======================================== */

    if (period === 'Last 7 days') {

        start.setDate(start.getDate() - 6);

    }

    if (period === 'This month') {

        start.setDate(1);

    }

    const rows = orders.filter(order => {

        if (period === 'All time') return true;

        const created = new Date(order.createdAt);

        return created >= start && created <= now;

    });


    /* ========================================
       5. PAYMENT TOTALS
    ======================================== */

    const paid = rows.filter(
        order => order.paymentStatus === 'Paid'
    );

    const total = paid.reduce(
        (sum, order) =>
            sum + (Number(order.total) || 0),
        0
    );


    /* ========================================
       6. PENDING APPROVALS
    ======================================== */

    const pending = users.filter(user =>
        !user.approved &&
        ['seller', 'rider'].includes(user.role)
    );


    /* ========================================
       7. DASHBOARD METRICS
    ======================================== */

    const metrics = [

        {
            name: 'Paid order value',
            value: compactMoney(total),
            fullValue: money(total),
            icon: Wallet
        },

        {
            name: 'Orders',
            value: rows.length,
            icon: ShoppingCart
        },

        {
            name: 'Delivered',
            value: rows.filter(order =>
                ['Delivered', 'Completed']
                    .includes(order.status)
            ).length,
            icon: Package
        },

        {
            name: 'Active sellers',
            value: users.filter(user =>
                user.role === 'seller' &&
                user.approved
            ).length,
            icon: Store
        },

        {
            name: 'Customers',
            value: users.filter(user =>
                user.role === 'customer'
            ).length,
            icon: Users
        },

        {
            name: 'Active riders',
            value: users.filter(user =>
                user.role === 'rider' &&
                user.approved
            ).length,
            icon: Bike
        },

        {
            name: 'Products',
            value: products.filter(
                product => product.active
            ).length,
            icon: Package
        },

        {
            name: 'Pending approvals',
            value: pending.length,
            icon: Bell
        }

    ];


    /* ========================================
       8. SEVEN-DAY PAID ORDER CHART

       Independent of the report period.
    ======================================== */

    const allPaidOrders = orders.filter(
        order => order.paymentStatus === 'Paid'
    );

    const days = Array.from(
        { length: 7 },
        (_, index) => {

            const date = new Date(now);

            date.setDate(
                date.getDate() - 6 + index
            );

            const value = allPaidOrders

                .filter(order =>
                    new Date(order.createdAt)
                        .toDateString() ===
                    date.toDateString()
                )

                .reduce(
                    (sum, order) =>
                        sum + (Number(order.total) || 0),
                    0
                );

            return {

                key: date.toDateString(),

                label: date.toLocaleDateString(
                    'en-PH',
                    { weekday: 'short' }
                ),

                value

            };

        }
    );

    const max = Math.max(
        1,
        ...days.map(day => day.value)
    );

    const weeklyTotal = days.reduce(
        (sum, day) => sum + day.value,
        0
    );


    /* ========================================
       9. RECENT ORDERS
    ======================================== */

    const recentOrders = [...rows]

        .sort((a, b) =>
            new Date(b.createdAt) -
            new Date(a.createdAt)
        )

        .slice(0, 8);


    /* ========================================
       10. DASHBOARD INTERFACE
    ======================================== */

    return (

        <>

            {/* DASHBOARD HEADING */}

            <div className="admin-heading">

                <div>

                    <h1>
                        {tab === 'Dashboard'
                            ? 'Dashboard overview'
                            : 'Sales reports'}
                    </h1>

                    <p>
                        Welcome back. Here is your
                        marketplace activity.
                    </p>

                </div>

                <div className="admin-actions">

                    <ModernSelect
                        value={period}
                        onChange={S}
                        label="Report period"
                        icon={CalendarDays}
                        options={periodOptions}
                    />

                    <button
                        type="button"
                        className="secondary"
                        onClick={() => {

                            if (typeof run === 'function') {

                                run(refresh);

                            } else {

                                refresh?.();

                            }

                        }}
                    >

                        <RefreshCw size={16} />

                        Refresh

                    </button>

                </div>

            </div>


            {/* QUICK ACTIONS */}

            {tab === 'Dashboard' && (

                <QuickActions
                    orders={orders}
                    users={users}
                    onTab={onTab}
                />

            )}


            {/* DASHBOARD METRICS */}

            <div className="admin-metrics">

                {metrics.map(metric => {

                    const Icon = metric.icon;

                    return (

                        <div
                            className="admin-card"
                            key={metric.name}
                        >

                            <span className="metric-icon">

                                <Icon size={21} />

                            </span>

                            <small>

                                {metric.name}

                            </small>

                            <strong
                                className="admin-metric-value"
                                title={
                                    metric.fullValue ||
                                    String(metric.value)
                                }
                                aria-label={
                                    metric.fullValue ||
                                    String(metric.value)
                                }
                            >

                                {metric.value}

                            </strong>

                        </div>

                    );

                })}

            </div>


            {/* DASHBOARD COLUMNS */}

            <div className="admin-columns">


                {/* ========================================
                   PAID ORDER VALUE CHART
                ======================================== */}

                <section className="admin-card admin-sales-card">

                    <h2>
                        Paid order value · last 7 days
                    </h2>

                    <p className="muted">
                        Grouped by order creation date
                    </p>


                    <div
                        className="admin-chart"
                        role="group"
                        aria-label="Paid order value for the last seven days"
                    >

                        {days.map(day => (

                            <div
                                className="admin-chart-column"
                                key={day.key}
                                aria-label={
                                    `${day.label}: ${money(day.value)}`
                                }
                            >

                                {/* PRICE LABEL */}

                                <small
                                    className="admin-chart-value"
                                    title={money(day.value)}
                                >

                                    {compactMoney(day.value)}

                                </small>


                                {/* BAR TRACK */}

                                <div className="bar-track">

                                    <i
                                        style={{
                                            height: `${
                                                Math.max(
                                                    0,
                                                    day.value / max * 100
                                                )
                                            }%`
                                        }}
                                    />

                                </div>


                                {/* DAY LABEL */}

                                <small className="admin-chart-day">

                                    {day.label}

                                </small>

                            </div>

                        ))}

                    </div>


                    {/* EXACT WEEKLY TOTAL */}

                    <div className="admin-chart-summary">

                        <span>
                            Total paid order value
                        </span>

                        <strong>
                            {money(weeklyTotal)}
                        </strong>

                    </div>

                </section>


                {/* ========================================
                   PENDING APPROVALS
                ======================================== */}

                <section className="admin-card">

                    <h2>Pending approvals</h2>

                    {['seller', 'rider'].map(role => (

                        <button
                            type="button"
                            className="admin-approval"
                            key={role}
                            onClick={() =>
                                onTab(
                                    role === 'seller'
                                        ? 'Sellers'
                                        : 'Riders'
                                )
                            }
                        >

                            {role === 'seller'
                                ? 'Seller applications'
                                : 'Rider applications'}

                            <b>

                                {pending.filter(user =>
                                    user.role === role
                                ).length}

                            </b>

                        </button>

                    ))}


                    {/* ORDER STATUS */}

                    <h2>Order status</h2>

                    {[
                        'Pending',
                        'Preparing',
                        'Ready for pickup',
                        'Out for delivery',
                        'Delivered'
                    ].map(status => (

                        <div
                            className="admin-status"
                            key={status}
                        >

                            {status}

                            <b>

                                {rows.filter(order =>
                                    order.status === status
                                ).length}

                            </b>

                        </div>

                    ))}

                </section>

            </div>


            {/* ========================================
               RECENT ORDERS
            ======================================== */}

            <section className="admin-card">

                <div className="admin-heading">

                    <h2>Recent orders</h2>

                    <button
                        type="button"
                        className="secondary"
                        onClick={() => onTab('Orders')}
                    >

                        View all

                    </button>

                </div>

                <OrderTable list={recentOrders} />

            </section>

        </>

    );

}import React from 'react';

import {
    Wallet,
    ShoppingCart,
    Package,
    Store,
    Users,
    Bike,
    Bell,
    CalendarDays,
    CalendarCheck,
    CalendarRange,
    Calendar,
    RefreshCw
} from 'lucide-react';

import { money } from '../services/api';
import { QuickActions } from './ControlCenter';
import ModernSelect from '../components/ModernSelect';
import OrderTable from './OrderTable';


/* ========================================
   1. COMPACT CURRENCY FORMAT
======================================== */

function compactMoney(value = 0) {

    const amount = Number(value);

    if (!Number.isFinite(amount)) {
        return '₱0';
    }

    return new Intl.NumberFormat('en-PH', {
        style: 'currency',
        currency: 'PHP',
        notation: Math.abs(amount) >= 1000
            ? 'compact'
            : 'standard',
        minimumFractionDigits: 0,
        maximumFractionDigits: 2
    }).format(amount);

}


/* ========================================
   2. REPORT PERIOD OPTIONS
======================================== */

const periodOptions = [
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
];


/* ========================================
   3. DASHBOARD
======================================== */

export default function Dashboard({
    tab,
    orders = [],
    products = [],
    users = [],
    onTab,
    refresh,
    run,
    period = 'All time',
    setPeriod: S
}) {

    const now = new Date();

    const start = new Date(now);

    start.setHours(0, 0, 0, 0);


    /* ========================================
       4. FILTER REPORT PERIOD
    ======================================== */

    if (period === 'Last 7 days') {

        start.setDate(start.getDate() - 6);

    }

    if (period === 'This month') {

        start.setDate(1);

    }

    const rows = orders.filter(order => {

        if (period === 'All time') return true;

        const created = new Date(order.createdAt);

        return created >= start && created <= now;

    });


    /* ========================================
       5. PAYMENT TOTALS
    ======================================== */

    const paid = rows.filter(
        order => order.paymentStatus === 'Paid'
    );

    const total = paid.reduce(
        (sum, order) =>
            sum + (Number(order.total) || 0),
        0
    );


    /* ========================================
       6. PENDING APPROVALS
    ======================================== */

    const pending = users.filter(user =>
        !user.approved &&
        ['seller', 'rider'].includes(user.role)
    );


    /* ========================================
       7. DASHBOARD METRICS
    ======================================== */

    const metrics = [

        {
            name: 'Paid order value',
            value: compactMoney(total),
            fullValue: money(total),
            icon: Wallet
        },

        {
            name: 'Orders',
            value: rows.length,
            icon: ShoppingCart
        },

        {
            name: 'Delivered',
            value: rows.filter(order =>
                ['Delivered', 'Completed']
                    .includes(order.status)
            ).length,
            icon: Package
        },

        {
            name: 'Active sellers',
            value: users.filter(user =>
                user.role === 'seller' &&
                user.approved
            ).length,
            icon: Store
        },

        {
            name: 'Customers',
            value: users.filter(user =>
                user.role === 'customer'
            ).length,
            icon: Users
        },

        {
            name: 'Active riders',
            value: users.filter(user =>
                user.role === 'rider' &&
                user.approved
            ).length,
            icon: Bike
        },

        {
            name: 'Products',
            value: products.filter(
                product => product.active
            ).length,
            icon: Package
        },

        {
            name: 'Pending approvals',
            value: pending.length,
            icon: Bell
        }

    ];


    /* ========================================
       8. SEVEN-DAY PAID ORDER CHART

       Independent of the report period.
    ======================================== */

    const allPaidOrders = orders.filter(
        order => order.paymentStatus === 'Paid'
    );

    const days = Array.from(
        { length: 7 },
        (_, index) => {

            const date = new Date(now);

            date.setDate(
                date.getDate() - 6 + index
            );

            const value = allPaidOrders

                .filter(order =>
                    new Date(order.createdAt)
                        .toDateString() ===
                    date.toDateString()
                )

                .reduce(
                    (sum, order) =>
                        sum + (Number(order.total) || 0),
                    0
                );

            return {

                key: date.toDateString(),

                label: date.toLocaleDateString(
                    'en-PH',
                    { weekday: 'short' }
                ),

                value

            };

        }
    );

    const max = Math.max(
        1,
        ...days.map(day => day.value)
    );

    const weeklyTotal = days.reduce(
        (sum, day) => sum + day.value,
        0
    );


    /* ========================================
       9. RECENT ORDERS
    ======================================== */

    const recentOrders = [...rows]

        .sort((a, b) =>
            new Date(b.createdAt) -
            new Date(a.createdAt)
        )

        .slice(0, 8);


    /* ========================================
       10. DASHBOARD INTERFACE
    ======================================== */

    return (

        <>

            {/* DASHBOARD HEADING */}

            <div className="admin-heading">

                <div>

                    <h1>
                        {tab === 'Dashboard'
                            ? 'Dashboard overview'
                            : 'Sales reports'}
                    </h1>

                    <p>
                        Welcome back. Here is your
                        marketplace activity.
                    </p>

                </div>

                <div className="admin-actions">

                    <ModernSelect
                        value={period}
                        onChange={S}
                        label="Report period"
                        icon={CalendarDays}
                        options={periodOptions}
                    />

                    <button
                        type="button"
                        className="secondary"
                        onClick={() => {

                            if (typeof run === 'function') {

                                run(refresh);

                            } else {

                                refresh?.();

                            }

                        }}
                    >

                        <RefreshCw size={16} />

                        Refresh

                    </button>

                </div>

            </div>


            {/* QUICK ACTIONS */}

            {tab === 'Dashboard' && (

                <QuickActions
                    orders={orders}
                    users={users}
                    onTab={onTab}
                />

            )}


            {/* DASHBOARD METRICS */}

            <div className="admin-metrics">

                {metrics.map(metric => {

                    const Icon = metric.icon;

                    return (

                        <div
                            className="admin-card"
                            key={metric.name}
                        >

                            <span className="metric-icon">

                                <Icon size={21} />

                            </span>

                            <small>

                                {metric.name}

                            </small>

                            <strong
                                className="admin-metric-value"
                                title={
                                    metric.fullValue ||
                                    String(metric.value)
                                }
                                aria-label={
                                    metric.fullValue ||
                                    String(metric.value)
                                }
                            >

                                {metric.value}

                            </strong>

                        </div>

                    );

                })}

            </div>


            {/* DASHBOARD COLUMNS */}

            <div className="admin-columns">


                {/* ========================================
                   PAID ORDER VALUE CHART
                ======================================== */}

                <section className="admin-card admin-sales-card">

                    <h2>
                        Paid order value · last 7 days
                    </h2>

                    <p className="muted">
                        Grouped by order creation date
                    </p>


                    <div
                        className="admin-chart"
                        role="group"
                        aria-label="Paid order value for the last seven days"
                    >

                        {days.map(day => (

                            <div
                                className="admin-chart-column"
                                key={day.key}
                                aria-label={
                                    `${day.label}: ${money(day.value)}`
                                }
                            >

                                {/* PRICE LABEL */}

                                <small
                                    className="admin-chart-value"
                                    title={money(day.value)}
                                >

                                    {compactMoney(day.value)}

                                </small>


                                {/* BAR TRACK */}

                                <div className="bar-track">

                                    <i
                                        style={{
                                            height: `${
                                                Math.max(
                                                    0,
                                                    day.value / max * 100
                                                )
                                            }%`
                                        }}
                                    />

                                </div>


                                {/* DAY LABEL */}

                                <small className="admin-chart-day">

                                    {day.label}

                                </small>

                            </div>

                        ))}

                    </div>


                    {/* EXACT WEEKLY TOTAL */}

                    <div className="admin-chart-summary">

                        <span>
                            Total paid order value
                        </span>

                        <strong>
                            {money(weeklyTotal)}
                        </strong>

                    </div>

                </section>


                {/* ========================================
                   PENDING APPROVALS
                ======================================== */}

                <section className="admin-card">

                    <h2>Pending approvals</h2>

                    {['seller', 'rider'].map(role => (

                        <button
                            type="button"
                            className="admin-approval"
                            key={role}
                            onClick={() =>
                                onTab(
                                    role === 'seller'
                                        ? 'Sellers'
                                        : 'Riders'
                                )
                            }
                        >

                            {role === 'seller'
                                ? 'Seller applications'
                                : 'Rider applications'}

                            <b>

                                {pending.filter(user =>
                                    user.role === role
                                ).length}

                            </b>

                        </button>

                    ))}


                    {/* ORDER STATUS */}

                    <h2>Order status</h2>

                    {[
                        'Pending',
                        'Preparing',
                        'Ready for pickup',
                        'Out for delivery',
                        'Delivered'
                    ].map(status => (

                        <div
                            className="admin-status"
                            key={status}
                        >

                            {status}

                            <b>

                                {rows.filter(order =>
                                    order.status === status
                                ).length}

                            </b>

                        </div>

                    ))}

                </section>

            </div>


            {/* ========================================
               RECENT ORDERS
            ======================================== */}

            <section className="admin-card">

                <div className="admin-heading">

                    <h2>Recent orders</h2>

                    <button
                        type="button"
                        className="secondary"
                        onClick={() => onTab('Orders')}
                    >

                        View all

                    </button>

                </div>

                <OrderTable list={recentOrders} />

            </section>

        </>

    );

}