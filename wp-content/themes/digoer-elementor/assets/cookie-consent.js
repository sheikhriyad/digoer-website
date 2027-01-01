(() => {
    const banner = document.querySelector('[data-cookie-banner]');
    const dialog = document.querySelector('[data-cookie-dialog]');
    if (!banner || !dialog) return;

    const checkbox = dialog.querySelector('[data-cookie-analytics]');
    const key = 'digoer-cookie-choice';
    const lifetime = 180 * 24 * 60 * 60 * 1000;
    const id = banner.dataset.analyticsId;
    let choice;
    let analyticsLoaded = false;

    try {
        const saved = JSON.parse(localStorage.getItem(key));
        if (typeof saved?.analytics === 'boolean' && saved.expires > Date.now()) choice = saved.analytics;
    } catch {
        // The visitor can still choose for the current page if storage is unavailable.
    }

    function updateAnalytics(allowed) {
        if (!id) return;
        window['ga-disable-' + id] = !allowed;
        if (!allowed || analyticsLoaded) return;
        analyticsLoaded = true;
        window.dataLayer = window.dataLayer || [];
        function gtag() { window.dataLayer.push(arguments); }
        gtag('js', new Date());
        gtag('config', id, { allow_google_signals: false, allow_ad_personalization_signals: false });
        const tag = document.createElement('script');
        tag.async = true;
        tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
        document.head.append(tag);
    }

    banner.hidden = choice !== undefined;
    updateAnalytics(choice === true);

    document.addEventListener('click', event => {
        const button = event.target.closest('button[data-cookie-open],button[data-cookie-choice]');
        if (!button) return;
        if (button.hasAttribute('data-cookie-open')) {
            checkbox.checked = choice === true;
            if (!dialog.open) dialog.showModal();
            return;
        }
        const action = button.dataset.cookieChoice;
        choice = action === 'accept' || (action === 'save' && checkbox.checked);
        try {
            localStorage.setItem(key, JSON.stringify({ analytics: choice, expires: Date.now() + lifetime }));
        } catch {
            // Apply this choice for the current page.
        }
        updateAnalytics(choice);
        if (dialog.open) dialog.close();
        banner.hidden = true;
    });
})();
