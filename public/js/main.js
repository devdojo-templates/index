/*
    Index — the interaction layer.

    Everything here is a progressive enhancement: with JavaScript off, the
    nav links still work, nothing is hidden, and the site stays fully
    usable. The matching transitions live in src/css/site.css.

    Pages change in place: instant navigation swaps <main> and keeps the
    sidebar, header and footer, so those bind once below. Everything that
    lives inside <main> goes through setUp(root) — once on load, and again
    for each new <main> after `instant:navigated`, tearing the previous
    page's observers down first.
*/

// Flag the document early so CSS only hides reveal targets when JS will
// actually reveal them. This file loads with defer, before first paint.
document.documentElement.classList.add('js');

// The observers the current <main> owns, released before the next one is set up.
const observers = [];

// The chrome persists for the whole visit: bind it once.
const menu = mobileMenu();
markCurrentMenuItem();
liveClock();
themeToggle();

setUp(document);

document.addEventListener('instant:navigated', function (event) {
    if (menu) {
        menu.close();
    }
    markCurrentMenuItem();
    setUp(event.detail.main);
});

/*
    Everything that touches the page's own content. `root` is the document
    on first load and the freshly swapped <main> after a navigation.
*/
function setUp(root) {
    tearDown();
    revealOnScroll(root);
    buildTableOfContents(root);
}

function tearDown() {
    observers.splice(0).forEach(function (observer) {
        observer.disconnect();
    });
}

/*
    Reveal-on-scroll. Anything already above the fold shows immediately;
    the rest fades up as it enters the viewport. Reduced-motion users get
    everything visible via the CSS gate — this observer still runs, it just
    has nothing visible to animate.
*/
function revealOnScroll(root) {
    const targets = root.querySelectorAll('[data-reveal]');

    if (!('IntersectionObserver' in window)) {
        targets.forEach(function (el) {
            el.classList.add('is-visible');
        });
        return;
    }

    const observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
            }
        });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.05 });

    observers.push(observer);

    targets.forEach(function (el) {
        if (el.getBoundingClientRect().top < window.innerHeight * 0.9) {
            el.classList.add('is-visible');
        } else {
            observer.observe(el);
        }
    });
}

/*
    The mobile menu. The hamburger toggles the panel and swaps to the pixel
    X while open; choosing a link closes it again. Returns a handle so a
    page change can close it too.
*/
function mobileMenu() {
    const toggle = document.querySelector('[data-menu-toggle]');
    const panel = document.querySelector('[data-menu-panel]');

    if (!toggle || !panel) {
        return null;
    }

    const openIcon = toggle.querySelector('[data-menu-icon-open]');
    const closeIcon = toggle.querySelector('[data-menu-icon-close]');

    function setOpen(open) {
        panel.classList.toggle('hidden', !open);
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        if (openIcon) {
            openIcon.classList.toggle('hidden', open);
        }
        if (closeIcon) {
            closeIcon.classList.toggle('hidden', !open);
        }
    }

    toggle.addEventListener('click', function () {
        setOpen(panel.classList.contains('hidden'));
    });

    panel.querySelectorAll('a[href]').forEach(function (link) {
        link.addEventListener('click', function () {
            setOpen(false);
        });
    });

    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && !panel.classList.contains('hidden')) {
            setOpen(false);
            toggle.focus();
        }
    });

    return {
        close: function () {
            setOpen(false);
        },
    };
}

/*
    Mark the nav item for the page we're on so the sidebar shows where you
    are. Exact-path match keeps it honest in both the live site and the
    builder preview (whose links carry a shared prefix). Recomputed after
    every page change, so the previous page's mark is cleared first.
*/
function markCurrentMenuItem() {
    const path = window.location.pathname.replace(/\/$/, '') || '/';

    document.querySelectorAll('aside a[href], [data-menu-panel] a[href]').forEach(function (link) {
        const target = link.pathname.replace(/\/$/, '') || '/';

        if (target === path) {
            link.setAttribute('aria-current', 'page');
        } else {
            link.removeAttribute('aria-current');
        }
    });
}

/*
    The floating table of contents on post pages, built from the article's
    h2 headings. Fewer than two headings isn't a table of contents, so the
    rail stays hidden. An observer highlights the section on screen.
*/
function buildTableOfContents(root) {
    const prose = root.querySelector('[data-prose]');
    const toc = root.querySelector('[data-toc]');
    const list = root.querySelector('[data-toc-list]');

    if (!prose || !toc || !list) {
        return;
    }

    const headings = Array.from(prose.querySelectorAll('h2'));

    if (headings.length < 2) {
        return;
    }

    const links = new Map();

    headings.forEach(function (heading, i) {
        if (!heading.id) {
            const slug = heading.textContent.toLowerCase()
                .replace(/[^a-z0-9\s-]/g, '')
                .trim()
                .replace(/\s+/g, '-');
            heading.id = slug || 'section-' + (i + 1);
        }

        const item = document.createElement('li');
        const link = document.createElement('a');
        link.href = '#' + heading.id;
        link.textContent = heading.textContent;
        link.className = 'toc-link';
        item.appendChild(link);
        list.appendChild(item);
        links.set(heading.id, link);
    });

    toc.hidden = false;

    if (!('IntersectionObserver' in window)) {
        return;
    }

    let activeId = null;

    const observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                activeId = entry.target.id;
            }
        });

        if (activeId) {
            links.forEach(function (link, id) {
                link.classList.toggle('toc-active', id === activeId);
            });
        }
    }, { rootMargin: '0px 0px -70% 0px' });

    observers.push(observer);

    headings.forEach(function (heading) {
        observer.observe(heading);
    });
}

/*
    The sidebar's local-time readout. Formats the owner's timezone as
    "10:42 AM PDT" and keeps it fresh; with JavaScript off the line simply
    stays empty.
*/
function liveClock() {
    const clocks = document.querySelectorAll('[data-clock]');

    if (!clocks.length) {
        return;
    }

    function tick() {
        clocks.forEach(function (el) {
            const zone = el.getAttribute('data-timezone');

            try {
                el.textContent = new Intl.DateTimeFormat('en-US', {
                    hour: 'numeric',
                    minute: '2-digit',
                    timeZone: zone || undefined,
                    timeZoneName: 'short',
                }).format(new Date());
            } catch (error) {
                el.textContent = '';
            }
        });
    }

    tick();
    setInterval(tick, 30000);
}

/*
    The theme control. Three states — light, system, dark — stored in
    localStorage under 'index-theme' (absent = follow the OS). A tiny
    inline script in the layout head stamps data-theme before first paint
    so there is never a flash of the wrong scheme.
*/
function themeToggle() {
    const groups = document.querySelectorAll('[data-theme-toggle]');

    if (!groups.length) {
        return;
    }

    const KEY = 'index-theme';

    function current() {
        try {
            const stored = localStorage.getItem(KEY);
            if (stored === 'light' || stored === 'dark' || stored === 'system') {
                return stored;
            }
            return 'dark';
        } catch (error) {
            return 'dark';
        }
    }

    function apply(preference) {
        if (preference === 'system') {
            document.documentElement.removeAttribute('data-theme');
        } else {
            document.documentElement.setAttribute('data-theme', preference);
        }

        groups.forEach(function (group) {
            group.querySelectorAll('[data-set-theme]').forEach(function (button) {
                const active = button.getAttribute('data-set-theme') === preference;
                button.toggleAttribute('data-active', active);
                button.setAttribute('aria-pressed', active ? 'true' : 'false');
            });
        });
    }

    groups.forEach(function (group) {
        group.querySelectorAll('[data-set-theme]').forEach(function (button) {
            button.addEventListener('click', function () {
                const preference = button.getAttribute('data-set-theme');

                try {
                    localStorage.setItem(KEY, preference);
                } catch (error) {
                    // Storage unavailable — the choice still applies for this page.
                }

                apply(preference);
            });
        });
    });

    apply(current());
}
