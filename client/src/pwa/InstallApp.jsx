import React, { useEffect, useState } from 'react';
import { Download, X, Smartphone } from 'lucide-react';

import './install.css';


/* ========================================
   1. DEVICE DETECTION
======================================== */

const isAndroid = () => {

    return (
        navigator.userAgentData?.platform === 'Android' ||
        /Android/i.test(navigator.userAgent)
    );

};

const standalone = () => {

    return (
        window.matchMedia(
            '(display-mode: standalone)'
        ).matches ||
        navigator.standalone === true
    );

};


/* ========================================
   2. CAPTURE INSTALLATION PROMPT
======================================== */

let pending = null;

window.addEventListener(
    'beforeinstallprompt',
    event => {

        // Only handle Android installation.

        if (!isAndroid()) return;

        event.preventDefault();

        pending = event;

        window.dispatchEvent(
            new Event('mh-install-ready')
        );

    }
);


/* ========================================
   3. INSTALL APP COMPONENT
======================================== */

export default function InstallApp() {

    const [android] = useState(isAndroid);

    const [installed, setInstalled] =
        useState(standalone);

    const [ready, setReady] =
        useState(Boolean(pending));

    const [open, setOpen] = useState(
        () => !sessionStorage.getItem(
            'mh-install-dismissed'
        )
    );

    const [help, setHelp] = useState(false);

    const [installing, setInstalling] =
        useState(false);


    /* ========================================
       4. INSTALLATION EVENTS
    ======================================== */

    useEffect(() => {

        if (!android) return;

        const media = window.matchMedia(
            '(display-mode: standalone)'
        );

        const sync = () => {
            setInstalled(standalone());
        };

        const available = () => {
            setReady(Boolean(pending));
        };

        const done = () => {

            pending = null;

            setReady(false);
            setInstalled(true);
            setInstalling(false);
            setHelp(false);

        };

        window.addEventListener(
            'mh-install-ready',
            available
        );

        window.addEventListener(
            'appinstalled',
            done
        );

        media.addEventListener(
            'change',
            sync
        );

        available();

        return () => {

            window.removeEventListener(
                'mh-install-ready',
                available
            );

            window.removeEventListener(
                'appinstalled',
                done
            );

            media.removeEventListener(
                'change',
                sync
            );

        };

    }, [android]);


    /* ========================================
       5. INSTALL APPLICATION
    ======================================== */

    async function install() {

        if (!android || installed || installing) {
            return;
        }

        if (!pending) {

            setHelp(true);
            return;

        }

        const event = pending;

        pending = null;

        setReady(false);
        setInstalling(true);
        setHelp(false);

        try {

            await event.prompt();

            const result = await event.userChoice;

            if (result.outcome === 'accepted') {

                setOpen(false);

            } else {

                setHelp(true);

            }

        } catch (error) {

            console.error(
                'MarketHub installation failed:',
                error
            );

            setHelp(true);

        } finally {

            setInstalling(false);

        }

    }


    /* ========================================
       6. DISMISS BANNER
    ======================================== */

    function dismiss() {

        sessionStorage.setItem(
            'mh-install-dismissed',
            '1'
        );

        setOpen(false);
        setHelp(false);

    }


    /* ========================================
       7. REOPEN BANNER
    ======================================== */

    function reopen() {

        sessionStorage.removeItem(
            'mh-install-dismissed'
        );

        setOpen(true);

    }


    /* ========================================
       8. HIDE ON OTHER DEVICES
    ======================================== */

    if (!android || installed) {
        return null;
    }


    /* ========================================
       9. INSTALLATION INTERFACE
    ======================================== */

    return (

        <aside
            className="mh-install"
            aria-label="Install MarketHub"
        >

            {open ? (

                <section className="mh-install-card">

                    {/* CLOSE BUTTON */}

                    <button
                        type="button"
                        className="mh-install-close"
                        aria-label="Dismiss installation banner"
                        onClick={dismiss}
                    >
                        <X size={18} />
                    </button>


                    {/* APPLICATION INFORMATION */}

                    <div className="mh-install-heading">

                        <img
                            src="/icons/icon-192.png"
                            alt="MarketHub"
                        />

                        <div>

                            <strong>
                                MarketHub App
                            </strong>

                            <small>
                                Your marketplace, anytime
                                and anywhere.
                            </small>

                        </div>

                    </div>


                    {/* ANDROID INFORMATION */}

                    <div className="mh-install-platform">

                        <Smartphone size={15} />

                        <span>
                            Available for Android
                        </span>

                    </div>


                    {/* INSTALL BUTTON */}

                    <button
                        type="button"
                        className="mh-install-primary"
                        onClick={install}
                        disabled={installing}
                    >

                        <Download size={18} />

                        {installing
                            ? 'Installing...'
                            : ready
                                ? 'Install MarketHub'
                                : 'Get the app'
                        }

                    </button>


                    {/* INSTALLATION HELP */}

                    {help && (

                        <div className="mh-install-help">

                            <strong>
                                How to install
                            </strong>

                            <ol>

                                <li>
                                    Open MarketHub using
                                    Google Chrome.
                                </li>

                                <li>
                                    Tap the three-dot menu.
                                </li>

                                <li>
                                    Select Install app or
                                    Add to Home screen,
                                    if available.
                                </li>

                                <li>
                                    Confirm the installation.
                                </li>

                            </ol>

                        </div>

                    )}

                </section>

            ) : (

                <button
                    type="button"
                    className="mh-install-reopen"
                    onClick={reopen}
                >

                    <Download size={17} />

                    Install app

                </button>

            )}

        </aside>

    );

}