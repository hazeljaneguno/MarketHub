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

    const index = page === 'Information';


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

                    <nav
                        className="mh-info-nav"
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

                    </nav>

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