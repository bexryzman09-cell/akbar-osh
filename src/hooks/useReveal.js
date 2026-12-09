import { useEffect } from "react";

export default function useReveal() {
    useEffect(() => {
        const els = document.querySelectorAll(
            ".ak-head, .ak-cat, .ak-feature, .ak-review, .ak-gallery__item, .ak-booking, .ak-cta"
        );
        const io = new IntersectionObserver(
            (entries) =>
                entries.forEach((e) => {
                    if (e.isIntersecting) {
                        e.target.classList.add("is-in");
                        io.unobserve(e.target);
                    }
                }),
            { threshold: 0.12 }
        );
        els.forEach((el) => { el.classList.add("ak-reveal"); io.observe(el); });
        return () => io.disconnect();
    }, []);
}