import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, Search, BookOpen, ChevronRight, Info, ShieldCheck, FileText, Truck, PackageCheck, Store, Bike, Headset } from 'lucide-react';
import './support.css';

import { policies, guides, filipino, policyFil, guideTitles } from './translations';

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
    const [fil, F] = useState(() => {
        try { return localStorage.getItem('mh-help-language') === 'fil'; } catch { return false; }
    });
    const t = text => fil ? (filipino[text] || text) : text;
    useEffect(() => {
        try { localStorage.setItem('mh-help-language', fil ? 'fil' : 'en'); } catch {}
    }, [fil]);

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

        (name + " " + (filipino[name] || "")).toLowerCase().includes(
            query.trim().toLowerCase()
        )

    );


    /* ========================================
       FILTER ACCOUNT GUIDES
    ======================================== */

    const matching = (
        guides[role] || guides.customer
    ).filter(guide =>

        (guide.join(' ') + ' ' + (guideTitles[guide[0]] || '')).toLowerCase().includes(
            guideQuery.trim().toLowerCase()
        )

    );


    return (

        <section
            ref={container}
            lang={fil ? 'fil' : 'en'}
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
                            ? t('Back to marketplace')
                            : t('Back to information topics')
                    }
                    onClick={handleBack}
                >

                    <ArrowLeft size={22} />

                </button>

                <strong>

                    {index
                        ? t('Help & Information')
                        : t(page)
                    }

                </strong>

            </div>


                            {/* LANGUAGE SELECTOR */}

                            <div className="mh-info-language" role="group" aria-label={t('Language')}>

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
                            {t('How can we help you?')}
                        </h1>

                        <p>
                            {t('Find answers and learn more about MarketHub.')}
                        </p>

                    </div>


                    {/* SEARCH TOPICS */}

                    <label className="mh-info-search">

                        <Search size={19} />

                        <input
                            aria-label={t('Search information topics')}
                            placeholder={t('Search topics...')}
                            value={query}
                            onChange={e => Q(e.target.value)}
                        />

                    </label>


                    {/* INFORMATION OPTIONS */}

                    <div
                        className="mh-info-nav"
                        role="navigation"
                        aria-label={t('Information topics')}
                    >

                        <h2>{t('Explore information')}</h2>

                        {visible.map(([name, Icon]) => (

                            <button
                                type="button"
                                key={name}
                                className="mh-info-topic"
                                onClick={() => onOpen?.(name)}
                            >

                                <Icon size={21} />

                                <span>{t(name)}</span>

                                <ChevronRight size={17} />

                            </button>

                        ))}

                        {!visible.length && (

                            <p className="mh-info-empty">
                                {t('No matching topics. Try another search.')}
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
                        {t(page)}
                    </h1>


                    {/* ========================================
                       HELP CENTER GUIDES
                    ======================================== */}

                    {page === 'Help Center' ? (

                        <>

                            <p>
                                {t('Find the next step for your MarketHub account.')}
                            </p>


                            {/* SEARCH GUIDES */}

                            <label className="mh-info-search">

                                <Search size={19} />

                                <input
                                    aria-label={t('Search guides')}
                                    placeholder={t('Search guides...')}
                                    value={guideQuery}
                                    onChange={e =>
                                        G(e.target.value)
                                    }
                                />

                            </label>


                            {/* GUIDES */}

                            {matching.map(guide => (

                                <details key={guide[0]}>

                                    <summary>

                                        <BookOpen size={20} />

                                        <span>
                                            {fil ? (guideTitles[guide[0]] || guide[0]) : guide[0]}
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

                                            {t('Go to')} {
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
                                    {t('No matching guides.')}
                                </p>

                            )}

                        </>

                    ) : (

                        /* ========================================
                           POLICY AND INFORMATION CONTENT
                        ======================================== */

                        <div className="mh-policy-content">

                            <p>

                                {(fil ? policyFil[page] : policies[page]) ||
                                    t('Select a topic to continue.')
                                }

                            </p>

                        </div>

                    )}

                </article>

            )}

        </section>

    );

}