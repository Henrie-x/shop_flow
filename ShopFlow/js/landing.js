const menuButton = document.querySelector("#landingMenu");
const siteHeader = document.querySelector(".site-header");

menuButton?.addEventListener("click", () => {
    const isOpen = siteHeader.classList.toggle("menu-open");
    menuButton.setAttribute("aria-expanded", String(isOpen));
});

// Reveal homepage sections as they enter the viewport.
const revealTargets = document.querySelectorAll(
    ".logo-strip, .section-heading, .feature-card, .how-layout > div, .steps article, .pricing-section, .site-footer"
);

revealTargets.forEach((element) => {
    element.classList.add("reveal-on-scroll");
});

if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
        (entries, observer) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;

                entry.target.classList.add("is-visible");
                observer.unobserve(entry.target);
            });
        },
        {
            threshold: 0.12,
            rootMargin: "0px 0px -35px 0px",
        }
    );

    revealTargets.forEach((element) => revealObserver.observe(element));
} else {
    revealTargets.forEach((element) => element.classList.add("is-visible"));
}
