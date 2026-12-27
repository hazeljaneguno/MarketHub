import React, {
    useEffect,
    useRef,
    useState,
    useId
} from 'react';

import {
    ChevronDown,
    Check
} from 'lucide-react';

import './modern-select.css';


export default function ModernSelect({
    value,
    options = [],
    onChange,
    placeholder = 'Select an option',
    icon: Icon,
    disabled = false,
    label = 'Select an option'
}) {

    const [open, setOpen] = useState(false);

    const container = useRef(null);
    const trigger = useRef(null);
    const menu = useRef(null);
    const id = useId();

    const items = options.map(option =>
        typeof option === 'string'
            ? { label: option, value: option }
            : option
    );

    const selected = items.find(
        option => option.value === value
    );


    const SelectedIcon = selected?.icon || Icon;

    /* CLOSE WHEN CLICKING OUTSIDE */

    useEffect(() => {

        if (!open) return;

        function outside(event) {

            if (!container.current?.contains(event.target)) {
                setOpen(false);
            }

        }

        document.addEventListener('pointerdown', outside);

        return () => {
            document.removeEventListener('pointerdown', outside);
        };

    }, [open]);


    /* FOCUS SELECTED OPTION */

    useEffect(() => {

        if (!open) return;

        const selectedOption = menu.current?.querySelector(
            '[aria-selected="true"]:not(:disabled)'
        );

        const firstOption = menu.current?.querySelector(
            'button:not(:disabled)'
        );

        (selectedOption || firstOption)?.focus();

    }, [open]);


    function selectOption(option) {

        if (option.disabled) return;

        onChange?.(option.value);

        setOpen(false);
        trigger.current?.focus();

    }


    /* KEYBOARD NAVIGATION */

    function handleKeyDown(event) {

        if (event.key === 'Escape') {

            event.preventDefault();
            setOpen(false);
            trigger.current?.focus();
            return;

        }

        if (event.key === 'Tab') {
            setOpen(false);
            return;
        }

        if (
            !open &&
            ['ArrowDown', 'ArrowUp'].includes(event.key)
        ) {
            event.preventDefault();
            setOpen(true);
            return;
        }

        if (!open) return;

        const buttons = Array.from(
            menu.current?.querySelectorAll(
                'button:not(:disabled)'
            ) || []
        );

        if (!buttons.length) return;

        const index = buttons.indexOf(document.activeElement);

        if (event.key === 'ArrowDown') {

            event.preventDefault();

            buttons[
                (index + 1) % buttons.length
            ]?.focus();

        }

        if (event.key === 'ArrowUp') {

            event.preventDefault();

            buttons[
                (index - 1 + buttons.length) % buttons.length
            ]?.focus();

        }

        if (event.key === 'Home') {
            event.preventDefault();
            buttons[0]?.focus();
        }

        if (event.key === 'End') {
            event.preventDefault();
            buttons.at(-1)?.focus();
        }

    }


    return (

        <div
            ref={container}
            className={`modern-select ${open ? 'open' : ''}`}
            onKeyDown={handleKeyDown}
        >

            <button
                ref={trigger}
                type="button"
                className="modern-select-trigger"
                disabled={disabled}
                aria-label={`${label}: ${selected?.label || placeholder}`}
                aria-haspopup="listbox"
                aria-expanded={open}
                aria-controls={open ? id : undefined}
                onClick={() => setOpen(previous => !previous)}
            >

                {(selected?.icon || Icon) && (
                    <SelectedIcon
                        style={{color:selected?.color}}
                        size={18}
                        className="modern-select-icon"
                    />
                )}

                <span className="modern-select-value">

                    {selected?.label || placeholder}

                </span>

                <ChevronDown
                    size={17}
                    className="modern-select-arrow"
                />

            </button>


            {open && (

                <div
                    ref={menu}
                    id={id}
                    role="listbox"
                    aria-label={label}
                    className="modern-select-menu"
                >

                    {items.map(option => {

                        const active = option.value === value;

                        const OptionIcon = option.icon;

                        return (

                            <button
                                key={option.value}
                                type="button"
                                role="option"
                                tabIndex={-1}
                                aria-selected={active}
                                disabled={option.disabled}
                                className={
                                    `modern-select-option ${
                                        active ? 'selected' : ''
                                    }`
                                }
                                onClick={() => selectOption(option)}
                            >

                                {OptionIcon && (
                                    <OptionIcon size={17} style={{color:option.color}}/>
                                )}

                                <span>
                                    {option.label}
                                </span>

                                {active && (
                                    <Check
                                        size={17}
                                        className="modern-select-check"
                                    />
                                )}

                            </button>

                        );

                    })}

                    {!items.length && (
                        <p className="modern-select-empty">
                            No options available
                        </p>
                    )}

                </div>

            )}

        </div>

    );

}