import AddressBook from '../addresses/AddressBook';
import React from 'react';

import {
    ArrowLeft,
    UserRound,
    Mail,
    ShieldCheck,
    Package,
    LogOut,
    Camera,
    ChevronRight
} from 'lucide-react';

import ImageUpload from '../components/ImageUpload';

import './profile.css';


export default function ProfilePage({
    user,
    orders = [],
    onBack,
    onOrders,
    onLogout,
    onAvatar, onHelp
}) {

    if (!user) return null;

    const role = user.role || 'customer';

    return (

        <section
            className="mh-profile-page"
            aria-labelledby="profile-title"
        >

            {/* ========================================
                PAGE HEADER
            ======================================== */}

            <div className="mh-profile-heading">

                <button
                    type="button"
                    className="mh-profile-back"
                    onClick={onBack}
                    aria-label="Go back"
                >
                    <ArrowLeft size={20} />
                </button>

                <div>

                    <h1 id="profile-title">
                        My profile
                    </h1>

                    <p className="mh-profile-muted">
                        Manage your MarketHub account.
                    </p>

                </div>

            </div>


            {/* ========================================
                PROFILE SUMMARY
            ======================================== */}

            <div className="mh-profile-card">

                <div className="mh-profile-summary">

                    {user.avatar ? (

                        <img
                            src={user.avatar}
                            alt={`${user.name}'s profile picture`}
                        />

                    ) : (

                        <div className="mh-profile-avatar">

                            <UserRound size={30} />

                        </div>

                    )}

                    <div className="mh-profile-summary-text">

                        <h2>
                            {user.name}
                        </h2>

                        <p className="mh-profile-muted mh-profile-role">
                            {role} account
                        </p>

                    </div>

                </div>


                {/* PROFILE PICTURE UPLOAD */}

                <div className="mh-profile-upload-section">

                    <div className="mh-profile-section-title">

                        <Camera size={18} />

                        <h3>Profile picture</h3>

                    </div>

                    <div className="mh-profile-upload">

                        <ImageUpload
                            kind="avatar"
                            initial={user.avatar || ''}
                            onUploaded={onAvatar}
                        />

                    </div>

                </div>

            </div>


            {/* ========================================
                ACCOUNT INFORMATION
            ======================================== */}

            <div className="mh-profile-card">

                <h2>Account information</h2>

                {/* FULL NAME */}

                <div className="mh-profile-info">

                    <div className="mh-profile-info-icon">
                        <UserRound size={20} />
                    </div>

                    <div>

                        <small>Full name</small>

                        <strong>{user.name}</strong>

                    </div>

                </div>


                {/* EMAIL ADDRESS */}

                <div className="mh-profile-info">

                    <div className="mh-profile-info-icon">
                        <Mail size={20} />
                    </div>

                    <div>

                        <small>Email address</small>

                        <strong>
                            {user.email || 'Not available'}
                        </strong>

                    </div>

                </div>


                {/* ACCOUNT STATUS */}

                <div className="mh-profile-info">

                    <div className="mh-profile-info-icon">
                        <ShieldCheck size={20} />
                    </div>

                    <div>

                        <small>Account status</small>

                        <strong
                            className={
                                user.approved
                                    ? 'mh-profile-approved'
                                    : 'mh-profile-pending'
                            }
                        >
                            {user.approved
                                ? 'Approved'
                                : 'Awaiting approval'}
                        </strong>

                    </div>

                </div>

            </div>


            {role === 'customer' && <div className="mh-profile-card"><AddressBook key={user.id}/></div>}

            {/* ========================================
                PURCHASES AND ORDERS
            ======================================== */}

            <div className="mh-profile-card">

                <div className="mh-profile-orders-heading">

                    <div>

                        <h2>
                            {role === 'customer'
                                ? 'My purchases'
                                : 'Orders'}
                        </h2>

                        <p className="mh-profile-muted">

                            {orders.length} {
                                orders.length === 1
                                    ? 'order'
                                    : 'orders'
                            }

                        </p>

                    </div>

                    <div className="mh-profile-info-icon">
                        <Package size={22} />
                    </div>

                </div>

                <button
                    type="button"
                    className="mh-profile-action"
                    onClick={onOrders}
                >

                    <Package size={19} />

                    <span>View orders</span>

                    <ChevronRight size={18} />

                </button>

            </div>


            {/* ========================================
                SIGN OUT
            ======================================== */}

            <button
                type="button"
                className="mh-profile-action mh-profile-logout"
                onClick={onLogout}
            >

                <LogOut size={19} />

                <span>Sign out</span>

                <ChevronRight size={18} />

            </button>

        <button type="button" className="mh-profile-action" onClick={onHelp}>Help Center</button></section>

    );

}