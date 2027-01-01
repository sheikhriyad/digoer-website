(() => {
    const navigation = document.querySelector('#primary-navigation');
    if (navigation) {
        const normalize = path => path.replace(/\/+$/, '');
        const current = normalize(location.pathname);
        const links = [...navigation.querySelectorAll('a[href]')];
        const projectLink = navigation.closest('.header')?.querySelector(':is(.digoer-header-cta a,a.button)[href]');
        if (projectLink) links.push(projectLink);

        let activeLink = null;
        let activePath = null;
        for (const link of links) {
            if (link.getAttribute('href').trim().startsWith('#')) continue;
            const url = new URL(link.href, location.href);
            if (url.origin !== location.origin) continue;
            const path = normalize(url.pathname);
            const matches = path === current || (path && current.startsWith(path + '/'));
            if (matches && (activePath === null || path.length > activePath.length)) {
                activeLink = link;
                activePath = path;
            }
        }
        activeLink?.setAttribute('aria-current', activePath === current ? 'page' : 'location');
    }

    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    if (reducedMotion.matches || !('IntersectionObserver' in window)) return;
    if (document.body.classList.contains('elementor-editor-active') || new URLSearchParams(location.search).has('elementor-preview')) return;

    const observer = new IntersectionObserver(entries => {
        for (const { target, isIntersecting } of entries) {
            if (!isIntersecting) continue;
            observer.unobserve(target);
            if (reducedMotion.matches) continue;
            target.classList.add('motion-enter');
            const cleanup = event => {
                if (event.target !== target) return;
                target.classList.remove('motion-enter');
                target.removeEventListener('animationend', cleanup);
                target.removeEventListener('animationcancel', cleanup);
            };
            target.addEventListener('animationend', cleanup);
            target.addEventListener('animationcancel', cleanup);
        }
    }, { threshold: 0, rootMargin: '0px 0px -9% 0px' });

    const animatedContent = [
        '.section-title', '.hero-copy', '.hero-panel', '.partner-trust-inner',
        '.detail-lead', '.detail-hero-image', '.article-header', '.project-inquiry-hero', '.contact-hero-content',
        '.card-grid > .card', '.project-grid > .project-card', '.blog-grid > .blog-card',
        '.digoer-review-list', '.faq-list', '.contact-form', '.project-inquiry-form',
        '.article-body h2', '.article-body figure', '.article-comments',
        '.journal-feature', '.journal-sidebar-panel', '.statement', '.project-next-steps',        '.article-body blockquote', '.contact-methods', '.footer-cta',
        '.digoer-case-details', '.digoer-case-review'
    ];
    const targets = `.site-content :is(${animatedContent.join(',')}), .footer :is(.digoer-footer-brand-column,.digoer-footer-links)`;
    for (const section of document.querySelectorAll(targets)) {
        observer.observe(section);
    }
})();
