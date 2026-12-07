
(async () => {
    const grid = document.querySelector('#bl-grid');
    const related = document.querySelector('#bl-related');
    const time = document.querySelector('#bl-time');

    if (!grid && !related) return;

    let items;

    try {
        const r = await fetch('/blog/blogs.json', {
            cache: 'no-store'
        });

        if (!r.ok) throw Error(r.status);

        items = await r.json();

    } catch (e) {
        console.error('Blog catalogue unavailable', e);
        return;
    }

    const el = (tag, text, cls) => {
        const n = document.createElement(tag);

        if (text) n.textContent = text;
        if (cls) n.className = cls;

        return n;
    };

    function card(a) {
        const link = el('a', null, 'bl-card');
        link.href = a.url;

        // Resolve image URL without double encoding
        const imageURL = new URL(
            a.image,
            window.location.origin
        );

        const img = el('img');

        img.alt = a.title;
        img.loading = 'eager';
        img.decoding = 'async';

        let retried = false;

        // Retry failed images once, bypassing cache
        img.addEventListener('error', () => {
            if (!retried) {
                retried = true;

                const retryURL = new URL(imageURL.href);

                retryURL.searchParams.set(
                    'retry',
                    Date.now()
                );

                console.warn(
                    'Retrying blog image:',
                    imageURL.href
                );

                img.src = retryURL.href;

            } else {
                console.error(
                    'Blog image failed:',
                    a.title,
                    img.src
                );
            }
        });

        img.src = imageURL.href;

        link.append(img);

        const b = el('div');

        b.append(
            el('span', a.category, 'bl-label'),
            el('h2', a.title),
            el('p', a.description),
            el(
                'small',
                `${a.minutes} min read · ${a.date} ↗`
            )
        );

        link.append(b);

        return link;
    }

    // Related articles
    if (related) {
        const currentPath = location.pathname
            .replace(/index\.html$/, '')
            .replace(/\/?$/, '/');

        const current = items.find(
            a => a.url === currentPath
        );

        if (current && time) {
            time.textContent =
                current.minutes + ' min read';
        }

        const others = items
            .filter(a => a !== current)
            .slice(0, 3);

        related.replaceChildren(
            ...(others.length
                ? others.map(card)
                : [el('p', 'More articles coming soon.')])
        );

        return;
    }

    // Main blog listing
    let cat = 'All articles';

    const search = document.querySelector('#bl-search');
    const filters = document.querySelector('#bl-filters');

    function render() {
        const q = (search?.value || '')
            .trim()
            .toLowerCase();

        const found = items.filter(a =>
            (
                cat === 'All articles' ||
                a.category === cat
            ) &&
            [
                a.title,
                a.description,
                a.category
            ].join(' ').toLowerCase().includes(q)
        );

        grid.replaceChildren(
            ...(found.length
                ? found.map(card)
                : [el('p', 'No matching articles.')])
        );
    }

    // Automatically generate categories
    if (filters) {
        filters.replaceChildren();

        for (const c of [
            'All articles',
            ...new Set(items.map(a => a.category))
        ]) {
            const b = el('button', c);

            b.type = 'button';

            b.setAttribute(
                'aria-pressed',
                String(c === cat)
            );

            b.onclick = () => {
                cat = c;

                for (const x of filters.children) {
                    x.setAttribute(
                        'aria-pressed',
                        String(x === b)
                    );
                }

                render();
            };

            filters.append(b);
        }
    }

    search?.addEventListener('input', render);

    render();
})();
