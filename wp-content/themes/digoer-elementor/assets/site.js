(() => {
    const root = document.documentElement;
    const media = matchMedia('(prefers-color-scheme: dark)');
    let mode = 'system';
    try { mode = localStorage.getItem('digoer-theme') || mode; } catch {}
    const modes = ['system', 'light', 'dark'];
    if (!modes.includes(mode)) mode = 'system';
    const labels = { system: 'System', light: 'Light', dark: 'Dark' };
    const icons = {
        system: 'M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM8 22h8m-4-4v4',
        light: 'M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4m0-14.2-1.4 1.4M6.3 17.7l-1.4 1.4M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10Z',
        dark: 'M20.6 14.2A8.8 8.8 0 0 1 9.8 3.4a8.8 8.8 0 1 0 10.8 10.8Z'
    };
    function themeIcon(option) {
        const namespace = 'http://www.w3.org/2000/svg';
        const svg = document.createElementNS(namespace, 'svg');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('aria-hidden', 'true');
        svg.setAttribute('focusable', 'false');
        const path = document.createElementNS(namespace, 'path');
        path.setAttribute('d', icons[option]);
        svg.append(path);
        return svg;
    }
    let activeThemePicker = null;
    const closeThemePicker = () => {
        if (!activeThemePicker) return;
        activeThemePicker.menu.hidden = true;
        activeThemePicker.trigger.setAttribute('aria-expanded', 'false');
        activeThemePicker = null;
    };
    const updateTheme = () => {
        root.dataset.theme = mode === 'dark' || (mode === 'system' && media.matches) ? 'dark' : 'light';
        root.dataset.themeMode = mode;
        document.querySelectorAll('.theme-trigger').forEach(button => {
            button.setAttribute('aria-label', 'Color theme: ' + labels[mode] + '. Change theme');
            button.title = 'Color theme: ' + labels[mode];
            button.replaceChildren(themeIcon(mode));
        });
        document.querySelectorAll('[data-digoer-theme-choice]').forEach(button => {
            button.setAttribute('aria-pressed', String(button.dataset.digoerThemeChoice === mode));
        });
    };
    document.querySelectorAll('.theme-trigger').forEach((trigger, index) => {
        const menu = document.createElement('div');
        menu.className = 'theme-options';
        menu.id = 'digoer-theme-options-' + index;
        menu.hidden = true;
        menu.setAttribute('aria-label', 'Choose color theme');
        for (const option of modes) {
            const button = document.createElement('button');
            button.type = 'button';
            button.dataset.digoerThemeChoice = option;
            button.setAttribute('aria-label', labels[option]);
            button.title = labels[option];
            button.append(themeIcon(option));
            menu.append(button);
        }
        trigger.setAttribute('aria-controls', menu.id);
        trigger.setAttribute('aria-expanded', 'false');
        trigger.after(menu);
    });
    updateTheme();
    media.addEventListener('change', updateTheme);
    const menu = document.querySelector('.menu-button');
    let openSubmenu = null;
    function closeSubmenu() {
        if (!openSubmenu) return;
        openSubmenu.button.setAttribute('aria-expanded', 'false');
        openSubmenu.panel.hidden = true;
        openSubmenu = openSubmenu.parent;
    }
    function closeSubmenusOutside(target) {
        while (openSubmenu && !openSubmenu.button.parentElement.contains(target)) closeSubmenu();
    }
    function fitSubmenu() {
        let panel = openSubmenu?.panel;
        if (!panel) return;
        while (panel.parentElement.closest('.digoer-submenu')) {
            panel = panel.parentElement.closest('.digoer-submenu');
        }
        panel.style.removeProperty('--submenu-offset');
        panel.style.removeProperty('--submenu-height');
        if (getComputedStyle(panel).position !== 'absolute') return;
        const bounds = panel.getBoundingClientRect();
        const viewport = document.documentElement;
        const group = panel.parentElement.getBoundingClientRect();
        const centered = group.left + (group.width - bounds.width) / 2;
        const left = Math.max(16, Math.min(centered, viewport.clientWidth - bounds.width - 16));
        panel.style.setProperty('--submenu-offset', `${left - bounds.left}px`);
        panel.style.setProperty('--submenu-height', `${Math.min(384, Math.max(48, viewport.clientHeight - bounds.top - 16))}px`);
    }
    window.addEventListener('resize', fitSubmenu);
    document.addEventListener('focusin', event => closeSubmenusOutside(event.target));
    function showSubmenu(button) {
        const panel = document.getElementById(button.getAttribute('aria-controls'));
        if (!panel || !panel.hidden) return;
        panel.hidden = false;
        button.setAttribute('aria-expanded', 'true');
        openSubmenu = {button, panel, parent:openSubmenu};
        fitSubmenu();
    }
    const navigation = document.getElementById('primary-navigation');
    const hoverMenu = window.matchMedia('(min-width:761px) and (any-hover:hover)');
    let hoverCloseTimer;
    navigation?.addEventListener('pointerover', event => {
        if (!hoverMenu.matches || menu?.getClientRects().length || event.pointerType !== 'mouse') return;
        const group = event.target.closest('.digoer-menu-group');
        if (!group) return;
        clearTimeout(hoverCloseTimer);
        if (!group.contains(document.activeElement)) closeSubmenusOutside(event.target);
        if (group.contains(event.relatedTarget)) return;
        const button = group.querySelector(':scope > .digoer-menu-disclosure');
        if (button) {
            closeSubmenusOutside(button);
            showSubmenu(button);
        }
    });
    navigation?.addEventListener('pointerout', event => {
        if (!hoverMenu.matches || menu?.getClientRects().length || event.pointerType !== 'mouse') return;
        const group = event.target.closest('.digoer-menu-group');
        if (!group || group.contains(event.relatedTarget)) return;
        clearTimeout(hoverCloseTimer);
        const nextTarget = event.relatedTarget;
        hoverCloseTimer = setTimeout(() => {
            const focused = document.activeElement;
            if (group.matches(':hover') || group.contains(focused)) return;
            closeSubmenusOutside(nextTarget instanceof Node ? nextTarget : document.body);
        }, 240);
    });
    menu?.addEventListener('click', () => {
        const open = document.getElementById('primary-navigation')?.classList.toggle('nav-open') || false;
        menu.setAttribute('aria-expanded', String(open));
        menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
        if (!open) closeSubmenusOutside(menu);
    });
    function updateJournal(archive) {
        const search = archive.querySelector('[data-digoer-journal-search]');
        const topic = archive.querySelector('[data-digoer-journal-topic][aria-pressed="true"]')?.dataset.digoerJournalTopic || '*';
        const terms = (search?.value || '').trim().toLowerCase().split(/\s+/).filter(Boolean);
        let count = 0;
        archive.querySelectorAll('.journal-results .blog-card').forEach(card => {
            const categories = card.dataset.digoerCategories.split(',');
            const text = card.textContent.toLowerCase();
            card.hidden = (topic !== '*' && !categories.includes(topic)) || !terms.every(term => text.includes(term));
            if (!card.hidden) count++;
        });
        archive.querySelector('[data-digoer-journal-count]').textContent = count === 1 ? '1 article' : count + ' articles';
        archive.querySelector('[data-digoer-journal-empty]').hidden = count !== 0;
    }
    document.querySelectorAll('[data-digoer-journal]').forEach(updateJournal);
    document.addEventListener('input', event => {
        if (event.target.matches('[data-digoer-journal-search]')) updateJournal(event.target.closest('[data-digoer-journal]'));
    });
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const hoverPointer = matchMedia('(hover: hover)');
    if (!new URLSearchParams(location.search).has('elementor-preview')) {
        document.querySelectorAll('.partner-carousel').forEach(setupPartnerCarousel);
    }

    function setupPartnerCarousel(carousel) {
        const track = carousel.querySelector('.partner-carousel-window');
        const controls = carousel.querySelector('.partner-carousel-controls');
        const cards = track ? [...track.querySelectorAll('.partner-logo-card')] : [];
        if (cards.length < 2 || !controls) return;

        const counter = controls.querySelector('.elementor-heading-title, :scope > span');
        const previous = controls.querySelector('.digoer-partner-previous.elementor-button, button');
        let visible = !('IntersectionObserver' in window);
        let timer;
        const positions = () => {
            const end = Math.max(0, track.scrollWidth - track.clientWidth);
            const origin = cards[0].offsetLeft;
            const offsets = cards.map(card => Math.min(end, card.offsetLeft - origin));
            return offsets.filter((offset, index) => index === 0 || offset - offsets[index - 1] > 1);
        };
        const current = offsets => offsets.reduce((nearest, offset, index) =>
            Math.abs(offset - track.scrollLeft) < Math.abs(offsets[nearest] - track.scrollLeft) ? index : nearest, 0);
        const updateCounter = () => {
            if (!counter) return;
            const index = current(positions());
            counter.textContent = String(index + 1).padStart(2, '0') + ' / ' + String(cards.length).padStart(2, '0');
        };
        const move = direction => {
            const offsets = positions();
            if (offsets.length < 2) return;
            const index = current(offsets);
            const next = (index + direction + offsets.length) % offsets.length;
            const wrapped = Math.abs(next - index) !== 1;
            track.scrollTo({ left: offsets[next], behavior: reducedMotion.matches || wrapped ? 'instant' : 'smooth' });
        };
        const updatePlayback = () => {
            clearTimeout(timer);
            if (reducedMotion.matches || positions().length < 2 || !visible || document.hidden
                || (hoverPointer.matches && track.matches(':hover'))) return;
            timer = setTimeout(() => {
                move(1);
                updatePlayback();
            }, 4500);
        };
        controls.addEventListener('click', event => {
            const button = event.target.closest('button, .digoer-partner-previous, .digoer-partner-next');
            if (!button) return;
            event.preventDefault();
            move(button === previous ? -1 : 1);
            updatePlayback();
        });
        track.addEventListener('scroll', updateCounter, { passive: true });
        track.addEventListener('pointerdown', () => clearTimeout(timer), { passive: true });
        track.addEventListener('pointerup', updatePlayback, { passive: true });
        track.addEventListener('pointercancel', updatePlayback, { passive: true });
        track.addEventListener('pointerenter', updatePlayback);
        track.addEventListener('pointerleave', updatePlayback);
        document.addEventListener('visibilitychange', updatePlayback);
        reducedMotion.addEventListener('change', updatePlayback);
        if ('ResizeObserver' in window) {
            new ResizeObserver(() => {
                updateCounter();
                updatePlayback();
            }).observe(track);
        }
        if ('IntersectionObserver' in window) {
            new IntersectionObserver(([entry]) => {
                visible = entry.isIntersecting;
                updatePlayback();
            }, { threshold: 0.25 }).observe(track);
        }
        updateCounter();
        updatePlayback();
    }

    document.addEventListener('click', async event => {
        closeSubmenusOutside(event.target);
        const submenuLabel = event.target.closest('.digoer-menu-group > a[href="#"]');
        if (submenuLabel) {
            event.preventDefault();
            const toggle = submenuLabel.parentElement.querySelector(':scope > .digoer-menu-disclosure');
            if (toggle) showSubmenu(toggle);
            return;
        }
        const button = event.target.closest('button, .digoer-footer-privacy a[href="#digoer-privacy-dialog"]');
        if (activeThemePicker && !event.target.closest('.theme-control')) closeThemePicker();
        if (!button) return;
        if (button.matches('.digoer-menu-disclosure')) {
            if (button.getAttribute('aria-expanded') === 'true') {
                while (openSubmenu && openSubmenu.button !== button) closeSubmenu();
                closeSubmenu();
            } else {
                showSubmenu(button);
            }
        } else if (button.matches('.theme-trigger')) {
            const alreadyOpen = activeThemePicker?.trigger === button;
            closeThemePicker();
            if (!alreadyOpen) {
                const menu = document.getElementById(button.getAttribute('aria-controls'));
                if (!menu) return;
                menu.hidden = false;
                button.setAttribute('aria-expanded', 'true');
                activeThemePicker = { trigger: button, menu };
            }
        } else if (button.matches('[data-digoer-theme-choice]')) {
            mode = button.dataset.digoerThemeChoice;
            try { localStorage.setItem('digoer-theme', mode); } catch {}
            updateTheme();
            activeThemePicker?.trigger.focus();
            closeThemePicker();
        } else if (button.matches('[data-digoer-privacy], .digoer-footer-privacy a[href="#digoer-privacy-dialog"]')) {
            const dialog = document.getElementById('digoer-privacy-dialog');
            if (!dialog) return;
            event.preventDefault();
            if (!dialog.open) {
                const status = dialog.querySelector('[data-digoer-privacy-status]');
                if (status) status.textContent = '';
                dialog.showModal();
            }
        } else if (button.matches('[data-digoer-reset-theme]')) {
            const status = button.closest('dialog')?.querySelector('[data-digoer-privacy-status]');
            let cleared = true;
            try { localStorage.removeItem('digoer-theme'); } catch { cleared = false; }
            mode = 'system';
            updateTheme();
            if (status) status.textContent = cleared ? status.dataset.success : status.dataset.error;
        } else if (button.matches('[data-digoer-journal-topic]')) {
            const archive = button.closest('[data-digoer-journal]');
            archive.querySelectorAll('[data-digoer-journal-topic]').forEach(item => {
                item.classList.toggle('filter-active', item === button);
                item.setAttribute('aria-pressed', String(item === button));
            });
            updateJournal(archive);
        } else if (button.matches('[data-digoer-project-filter], [data-digoer-topic]')) {
            const group = button.closest('.filters');
            const section = group.closest('section');
            group.querySelectorAll('button').forEach(item => {
                item.classList.toggle('filter-active', item === button);
                item.setAttribute('aria-pressed', String(item === button));
            });
            const filter = button.dataset.digoerProjectFilter || button.dataset.digoerTopic;
            section.querySelectorAll('[data-digoer-categories]').forEach(card => {
                card.hidden = filter !== '*' && !card.dataset.digoerCategories.split(',').includes(filter);
            });
        } else if (button.matches('[data-digoer-review]')) {
            const slider = button.closest('.digoer-review-list');
            const cards = [...slider.querySelectorAll('.review-card')];
            const current = cards.findIndex(card => !card.hidden);
            const next = (current + Number(button.dataset.digoerReview) + cards.length) % cards.length;
            cards.forEach((card, index) => { card.hidden = index !== next; });
        } else if (button.matches('.faq[aria-expanded]')) {
            const item = button.closest('.faq-item');
            const answer = item?.querySelector('.faq-answer');
            if (!answer) return;
            const open = button.getAttribute('aria-expanded') !== 'true';
            button.setAttribute('aria-expanded', String(open));
            answer.setAttribute('aria-hidden', String(!open));
            item.classList.toggle('faq-item-open', open);
            answer.classList.toggle('faq-answer-open', open);
            const indicator = button.querySelector('b');
            if (indicator) indicator.textContent = open ? '−' : '+';
        } else if (button.matches('.share-button')) {
            try {
                if (navigator.share) await navigator.share({ title: document.title, url: location.href });
                else {
                    await navigator.clipboard.writeText(location.href);
                    button.textContent = 'Link copied';
                }
            } catch (error) {
                if (error.name !== 'AbortError') button.textContent = 'Copy the address from your browser';
            }
        }
    });
    document.addEventListener('keydown', event => {
        if (event.key !== 'Escape') return;
        if (activeThemePicker) {
            activeThemePicker.trigger.focus();
            closeThemePicker();
        } else if (openSubmenu) {
            const button = openSubmenu.button;
            closeSubmenu();
            button.focus();
        }
    });
})();
