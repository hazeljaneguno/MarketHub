import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, Search, BookOpen, ChevronRight, Info, ShieldCheck, FileText, Truck, PackageCheck, Store, Bike, Headset } from 'lucide-react';
import './support.css';

const policies = {
    'About MarketHub': 'MarketHub connects independent sellers, buyers and delivery riders. Sellers manage listings and prepare orders; assigned riders handle delivery.',
    'Privacy Policy': 'Draft for operator review. MarketHub processes account details, contact and delivery information, order records, messages, uploaded images and location shared during delivery. These support account access, transactions, communication and delivery. Google sign-in, hosting, database and image storage providers may process relevant information. Contact the operator to request access, correction or deletion. Retention periods, operator identity and privacy contact must be confirmed before publication.',
    'Terms and Conditions': 'Draft for operator review. Provide accurate account and order information, protect credentials, respect other users and comply with applicable law. Sellers must describe products accurately and maintain stock. Riders must handle assigned deliveries safely. Fees, dispute procedures and account restrictions must be confirmed by the operator.',
    'Returns and refunds': 'Contact the seller through Chat with your order reference and the issue. Keep relevant evidence. Eligibility, timelines and refund methods must be confirmed by the operator; statutory consumer rights remain applicable.',
    'Shipping and delivery': 'Check order status in Orders. Sellers prepare orders and the assigned rider handles delivery. Confirm address and contact details before checkout. Delivery coverage, charges and pickup arrangements must be confirmed before ordering.',
    'Seller agreement': 'Draft: sellers are responsible for accurate listings, lawful products, stock, preparation and customer communication. Fees and settlement rules require operator confirmation.',
    'Rider agreement': 'Draft: riders must handle assigned orders safely, protect customer information and share location only as needed for delivery. Compensation and cash remittance rules require operator confirmation.',
    'Contact support': 'For a product or order question, use Chat to contact the seller. For platform or privacy issues, use the operator contact once published. No dedicated support address has been configured.'
};
const guides = {
    customer: [['Place an order','Shop > choose product > Add to cart > Cart > Place order','Mamili sa Shop, idagdag sa Cart at piliin ang Place order.','Shop'],['Track an order','Orders > select your order and view delivery information.','Buksan ang Orders upang makita ang kalagayan ng order.','Orders']],
    seller: [['Add products','Products > fill in product information > Add product.','Sa Products, ilagay ang detalye at idagdag ang produkto.','Products'],['Prepare orders','Orders > Confirmed > Preparing > Ready for pickup.','Sa Orders, kumpirmahin at ihanda ang order.','Orders']],
    rider: [['Assigned deliveries','Deliveries > open an assigned order and follow the next action.','Buksan ang Deliveries at sundin ang susunod na hakbang.','Deliveries']],
    admin: [['Manage accounts','Sellers or Riders > review account > Approve.','Suriin ang account bago aprubahan.','Sellers'],['Publish updates','Announcements > create draft > Publish.','Gumawa ng draft at piliin ang Publish.','Announcements']]
};
const topics = [['Help Center', BookOpen], ['About MarketHub', Info], ['Privacy Policy', ShieldCheck], ['Terms and Conditions', FileText], ['Shipping and delivery', Truck], ['Returns and refunds', PackageCheck], ['Seller agreement', Store], ['Rider agreement', Bike], ['Contact support', Headset]];
export function SupportLinks({onOpen}) {
    return <div className="mh-support-links">{['Help Center','About MarketHub','Privacy Policy','Terms and Conditions','Returns and refunds','Shipping and delivery','Contact support'].map(name => <button type="button" key={name} onClick={() => onOpen?.(name)}>{name}</button>)}</div>;
}

export default function SupportCenter({
    page,
    role = 'customer',
    onBack,
    onNavigate,
    onOpen
}) {

    const [query, Q] = useState('');
    const [guideQuery, G] = useState('');
    const [fil, F] = useState(false);

    const heading = useRef(null);
    const container = useRef(null);

    const index = !page || page === 'Information';


    /* ========================================
       SCROLL TO TOP WHEN OPENING A PAGE
    ======================================== */

    useEffect(() => {

        window.scrollTo(0, 0);

        container.current?.scrollIntoView({
            behavior: 'auto',
            block: 'start'
        });

        heading.current?.focus({
            preventScroll: true
        });

    }, [page]);


    /* ========================================
       BACK NAVIGATION
    ======================================== */

    function handleBack() {

        if (index) {

            onBack?.();

        } else {

            Q('');
            onOpen?.('Information');

        }

    }


    /* ========================================
       FILTER INFORMATION TOPICS
    ======================================== */

    const visible = topics.filter(([name]) =>

        name.toLowerCase().includes(
            query.trim().toLowerCase()
        )

    );


    /* ========================================
       FILTER ACCOUNT GUIDES
    ======================================== */

    const matching = (
        guides[role] || guides.customer
    ).filter(guide =>

        guide.join(' ').toLowerCase().includes(
            guideQuery.trim().toLowerCase()
        )

    );


    return (

        <section
            ref={container}
            className="mh-support mh-info-center"
            aria-labelledby="mh-support-title"
        >

            {/* ========================================
               PAGE HEADER
            ======================================== */}

            <div className="mh-info-header">

                <button
                    type="button"
                    className="secondary mh-info-back"
                    aria-label={
                        index
                            ? 'Back to marketplace'
                            : 'Back to information topics'
                    }
                    onClick={handleBack}
                >

                    <ArrowLeft size={22} />

                </button>

                <strong>

                    {index
                        ? 'Help & Information'
                        : page
                    }

                </strong>

            </div>


            {/* ========================================
               INFORMATION TOPIC LIST
            ======================================== */}

            {index ? (

                <div className="mh-info-index">

                    <div className="mh-info-intro">

                        <h1
                            id="mh-support-title"
                            ref={heading}
                            tabIndex={-1}
                        >
                            How can we help you?
                        </h1>

                        <p>
                            Find answers and learn more
                            about MarketHub.
                        </p>

                    </div>


                    {/* SEARCH TOPICS */}

                    <label className="mh-info-search">

                        <Search size={19} />

                        <input
                            aria-label="Search information topics"
                            placeholder="Search topics..."
                            value={query}
                            onChange={e => Q(e.target.value)}
                        />

                    </label>


                    {/* INFORMATION OPTIONS */}

                    <div
                        className="mh-info-nav"
                        role="navigation"
                        aria-label="Information topics"
                    >

                        <h2>Explore information</h2>

                        {visible.map(([name, Icon]) => (

                            <button
                                type="button"
                                key={name}
                                className="mh-info-topic"
                                onClick={() => onOpen?.(name)}
                            >

                                <Icon size={21} />

                                <span>{name}</span>

                                <ChevronRight size={17} />

                            </button>

                        ))}

                        {!visible.length && (

                            <p className="mh-info-empty">
                                No matching topics.
                                Try another search.
                            </p>

                        )}

                    </div>

                </div>

            ) : (

                /* ========================================
                   DEDICATED INFORMATION PAGE
                ======================================== */

                <article className="mh-info-article">

                    <h1
                        id="mh-support-title"
                        ref={heading}
                        tabIndex={-1}
                        className="mh-info-accessible-title"
                    >
                        {page}
                    </h1>


                    {/* ========================================
                       HELP CENTER GUIDES
                    ======================================== */}

                    {page === 'Help Center' ? (

                        <>

                            <p>
                                Find the next step for your
                                MarketHub account.
                            </p>


                            {/* SEARCH GUIDES */}

                            <label className="mh-info-search">

                                <Search size={19} />

                                <input
                                    aria-label="Search guides"
                                    placeholder="Search guides..."
                                    value={guideQuery}
                                    onChange={e =>
                                        G(e.target.value)
                                    }
                                />

                            </label>


                            {/* LANGUAGE SELECTOR */}

                            <div className="mh-info-language">

                                <button
                                    type="button"
                                    className={!fil ? 'active' : ''}
                                    aria-pressed={!fil}
                                    onClick={() => F(false)}
                                >
                                    English
                                </button>

                                <button
                                    type="button"
                                    className={fil ? 'active' : ''}
                                    aria-pressed={fil}
                                    onClick={() => F(true)}
                                >
                                    Filipino
                                </button>

                            </div>


                            {/* GUIDES */}

                            {matching.map(guide => (

                                <details key={guide[0]}>

                                    <summary>

                                        <BookOpen size={20} />

                                        <span>
                                            {guide[0]}
                                        </span>

                                        <ChevronRight
                                            size={17}
                                            className="mh-guide-arrow"
                                        />

                                    </summary>

                                    <p>
                                        {guide[fil ? 2 : 1]}
                                    </p>

                                    {onNavigate && (

                                        <button
                                            type="button"
                                            onClick={() =>
                                                onNavigate(guide[3])
                                            }
                                        >

                                            Go to {
                                                guide[3] === 'Messages'
                                                    ? 'Chat'
                                                    : guide[3]
                                            }

                                        </button>

                                    )}

                                </details>

                            ))}

                            {!matching.length && (

                                <p className="mh-info-empty">
                                    No matching guides.
                                </p>

                            )}

                        </>

                    ) : (

                        /* ========================================
                           POLICY AND INFORMATION CONTENT
                        ======================================== */

                        <div className="mh-policy-content">

                            <p>

                                {policies[page] ||
                                    'Select a topic to continue.'
                                }

                            </p>

                        </div>

                    )}

                </article>

            )}

        </section>

    );

}