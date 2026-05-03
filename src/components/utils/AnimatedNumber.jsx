import { useEffect, useRef, useState } from "react";

/**
 * Animates a number rolling up from 0 to `value` on mount / when value changes.
 * Renders the formatted string produced by `formatter(currentValue)`.
 */
export default function AnimatedNumber({ value, formatter, duration = 900 }) {
    const [display, setDisplay] = useState(0);
    const rafRef = useRef(null);
    const startRef = useRef(null);
    const fromRef = useRef(0);

    useEffect(() => {
        const from = fromRef.current;
        const to = value;

        if (rafRef.current) cancelAnimationFrame(rafRef.current);
        startRef.current = null;

        const step = (timestamp) => {
            if (!startRef.current) startRef.current = timestamp;
            const elapsed = timestamp - startRef.current;
            const progress = Math.min(elapsed / duration, 1);
            // ease-out cubic
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = from + (to - from) * eased;
            setDisplay(current);
            if (progress < 1) {
                rafRef.current = requestAnimationFrame(step);
            } else {
                fromRef.current = to;
            }
        };

        rafRef.current = requestAnimationFrame(step);
        return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
    }, [value, duration]);

    return <>{formatter ? formatter(display) : Math.round(display)}</>;
}