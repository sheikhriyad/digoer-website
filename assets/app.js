(function () {
  // 1. Live Multi-Palette Theme Switcher (persisted in localStorage, defaults to olive)
  var rootEl = document.documentElement;
  var savedPalette = 'olive';
  try { savedPalette = localStorage.getItem('digoer-theme') || 'olive'; } catch (_) {}
  function setPalette(p) {
    rootEl.setAttribute('data-palette', p);
    try { localStorage.setItem('digoer-theme', p); } catch (_) {}
    document.querySelectorAll('.q-swatch').forEach(function (btn) {
      btn.classList.toggle('is-active', btn.getAttribute('data-pal') === p);
    });
  }
  setPalette(savedPalette);
  document.querySelectorAll('.q-swatch').forEach(function (btn) {
    btn.addEventListener('click', function () {
      setPalette(btn.getAttribute('data-pal'));
    });
  });

  // 2. Sticky header transition on scroll
  var hdr = document.getElementById('qHeader');
  function syncHeader() {
    if (!hdr) return;
    if (document.body.getAttribute('data-force-light-nav') === '1') {
      hdr.classList.add('is-scrolled');
      return;
    }
    hdr.classList.toggle('is-scrolled', window.scrollY > 36);
  }
  window.addEventListener('scroll', syncHeader, { passive: true });
  syncHeader();

  // 3. Scroll progress rail
  var fill = document.getElementById('scrollFill');
  function syncProgress() {
    if (!fill) return;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    fill.style.width = (max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0).toFixed(1) + '%';
  }
  window.addEventListener('scroll', function () { requestAnimationFrame(syncProgress); }, { passive: true });
  syncProgress();

  // 4. Mega Menu Reliable Hover + Click Handler (zero-gap issue solved!)
  document.querySelectorAll('.q-nav-group').forEach(function (grp) {
    var timer = null;
    var trig = grp.querySelector('.q-nav-link');
    grp.addEventListener('mouseenter', function () {
      clearTimeout(timer);
      document.querySelectorAll('.q-nav-group').forEach(function (g) { if (g !== grp) g.classList.remove('is-open'); });
      grp.classList.add('is-open');
    });
    grp.addEventListener('mouseleave', function () {
      timer = setTimeout(function () { grp.classList.remove('is-open'); }, 220);
    });
    if (trig) {
      trig.addEventListener('click', function (e) {
        if (!grp.classList.contains('is-open')) {
          e.preventDefault();
          grp.classList.add('is-open');
        }
      });
    }
  });

  // Mobile Menu Drawer
  var mBtn = document.getElementById('qMenuToggle');
  var mDrawer = document.getElementById('qMobileDrawer');
  if (mBtn && mDrawer) {
    mBtn.addEventListener('click', function () {
      var open = mDrawer.classList.toggle('is-open');
      mBtn.textContent = open ? '✕' : '☰';
    });
  }

  // 5. Tactile Click Ripple Animation on ALL buttons, cards & links
  document.addEventListener('click', function (e) {
    var target = e.target.closest('button, .q-btn-lime, .q-btn-darkpill, .q-btn-outline, .q-cap-card, .q-case-card, .q-tech-card, .q-flag-pill, .q-pin, .q-icon-btn, .q-filter-pill, .q-sel-btn');
    if (!target) return;
    target.classList.add('q-ripple-host');
    var rect = target.getBoundingClientRect();
    var size = Math.max(rect.width, rect.height);
    var span = document.createElement('span');
    span.className = 'q-ripple';
    span.style.width = span.style.height = size + 'px';
    span.style.left = (e.clientX - rect.left - size / 2) + 'px';
    span.style.top = (e.clientY - rect.top - size / 2) + 'px';
    target.appendChild(span);
    setTimeout(function () { span.remove(); }, 600);
  });

  // 6. Interactive Services Split Accordion (01-06) + Panel Pop Animation
  var srvItems = document.querySelectorAll('.q-srv-item');
  var coreTitle = document.getElementById('qCoreTitle');
  var coreBullets = document.getElementById('qCoreBullets');
  var coreImg = document.getElementById('qCoreImg');
  var corePanel = document.querySelector('.q-core-panel');
  var basePath = document.body.getAttribute('data-base') || './';
  var coreMap = {
    wp: {
      title: 'WordPress Core Capabilities',
      img: 'assets/images/p1.jpg',
      items: ['Custom CPT Architecture', 'Elementor Zero-Bloat', 'Rank Math Technical SEO', '/llms.txt AEO Ready', '95+ Core Web Vitals', 'Easy Team Handover']
    },
    sh: {
      title: 'Shopify & E-Commerce Core',
      img: 'assets/images/p2.jpg',
      items: ['Custom Storefront UI', 'Product Discovery UX', 'Conversion Checkout', 'Mobile Speed Tuning', 'Collection Architecture', 'Retention Flows']
    },
    dm: {
      title: 'Digital Marketing Core',
      img: 'assets/images/j1.jpg',
      items: ['Campaign Planning', 'Paid Social & Search', 'Funnel Analytics', 'Conversion Audits', 'Audience Targeting', 'Landing Page UX']
    },
    gd: {
      title: 'Brand & Graphic Design Core',
      img: 'assets/images/p3.webp',
      items: ['Visual Identity Systems', 'Digital Ad Creatives', 'UI Component Kits', '3D & Spatial Visuals', 'Typography Hierarchy', 'Consistent Brand Assets']
    },
    em: {
      title: 'Email & Lifecycle Core',
      img: 'assets/images/j2.png',
      items: ['Welcome Automations', 'Cart Recovery Flows', 'Customer Retention', 'Clean HTML Templates', 'Segmentation Setup', 'Deliverability Care']
    },
    cs: {
      title: 'Cyber Security & Backups Core',
      img: 'assets/images/j3.png',
      items: ['WordPress Hardening', 'Verified Off-Site Backups', 'Cloudflare R2 Offload', 'Malware & Bloat Clean', 'Access Controls', 'Restore Drills']
    }
  };
  srvItems.forEach(function (item) {
    var btn = item.querySelector('.q-srv-btn');
    if (!btn) return;
    btn.addEventListener('click', function () {
      srvItems.forEach(function (x) { x.classList.remove('is-active'); });
      item.classList.add('is-active');
      var key = item.getAttribute('data-srv');
      var data = coreMap[key];
      if (data && coreTitle && coreBullets && coreImg) {
        coreTitle.textContent = data.title;
        coreBullets.innerHTML = data.items.map(function (i) { return '<li>' + i + '</li>'; }).join('');
        coreImg.src = basePath + data.img;
        if (corePanel) {
          corePanel.classList.remove('is-pulse');
          void corePanel.offsetWidth;
          corePanel.classList.add('is-pulse');
        }
      }
    });
  });

  // 7. Interactive World Map Moving Flag Pins
  var mapTitle = document.getElementById('qMapCountry');
  var mapNote = document.getElementById('qMapNote');
  function selectMapCountry(country, note) {
    document.querySelectorAll('.q-pin, .q-flag-chip').forEach(function (el) {
      el.classList.toggle('is-active', el.getAttribute('data-country') === country);
    });
    if (mapTitle && country) mapTitle.textContent = country;
    if (mapNote && note) mapNote.textContent = note;
  }
  document.querySelectorAll('.q-pin, .q-flag-chip').forEach(function (el) {
    el.addEventListener('click', function () {
      selectMapCountry(el.getAttribute('data-country'), el.getAttribute('data-note'));
    });
  });

  // 8. Interactive Tech & Tools Tabs
  document.querySelectorAll('.q-tab').forEach(function (tab) {
    tab.addEventListener('click', function () {
      document.querySelectorAll('.q-tab').forEach(function (t) { t.classList.remove('is-active'); });
      tab.classList.add('is-active');
      var target = tab.getAttribute('data-tab');
      document.querySelectorAll('.q-tech-grid').forEach(function (g) {
        g.classList.toggle('is-active', g.getAttribute('data-panel') === target);
      });
    });
  });

  // 9. Interactive FAQ Accordion
  document.querySelectorAll('.q-faq-q').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = btn.closest('.q-faq-item');
      var open = item.classList.toggle('is-open');
      var ic = btn.querySelector('.q-faq-plus');
      if (ic) ic.textContent = open ? '–' : '+';
    });
  });

  // Portfolio Filter + Blog Search/Filter + Services Numbered Selector + Copy Link
  document.querySelectorAll('[data-pf]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.querySelectorAll('[data-pf]').forEach(function (x) { x.classList.remove('is-active'); });
      btn.classList.add('is-active');
      var f = btn.getAttribute('data-pf');
      document.querySelectorAll('#portGrid [data-pcat]').forEach(function (c) {
        c.style.display = (f === 'all' || c.getAttribute('data-pcat') === f) ? '' : 'none';
      });
    });
  });

  // Services Page Numbered Selector (syncs #wp, #sh, #dm, #gd, #em, #cs hash)
  var selBtns = document.querySelectorAll('.q-sel-btn');
  var selPanels = document.querySelectorAll('.q-sel-panel[data-srv-panel]');
  function activateServiceTab(key) {
    if (!key) return;
    var found = false;
    selBtns.forEach(function (b) {
      var m = b.getAttribute('data-srv-tab') === key;
      if (m) found = true;
      b.classList.toggle('is-active', m);
    });
    if (!found) return;
    selPanels.forEach(function (p) {
      p.classList.toggle('is-hidden', p.getAttribute('data-srv-panel') !== key);
    });
  }
  selBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var k = btn.getAttribute('data-srv-tab');
      activateServiceTab(k);
      try { history.replaceState(null, '', '#' + k); } catch (_) {}
    });
  });
  if (selBtns.length) {
    var initHash = (window.location.hash || '').replace('#', '');
    if (initHash) activateServiceTab(initHash);
    window.addEventListener('hashchange', function () {
      activateServiceTab((window.location.hash || '').replace('#', ''));
    });
  }

  // Blog Index Filter & Live Search
  var blogSearch = document.getElementById('blogSearch');
  var blogCount = document.getElementById('blogCount');
  var activeBcat = 'all';
  function filterBlog() {
    var q = (blogSearch ? blogSearch.value : '').trim().toLowerCase();
    var shown = 0;
    document.querySelectorAll('#blogGrid [data-bcat]').forEach(function (card) {
      var catOk = activeBcat === 'all' || card.getAttribute('data-bcat') === activeBcat;
      var txtOk = !q || card.textContent.toLowerCase().indexOf(q) !== -1;
      var vis = catOk && txtOk;
      card.style.display = vis ? '' : 'none';
      if (vis) shown++;
    });
    if (blogCount) blogCount.textContent = shown + (shown === 1 ? ' article' : ' articles');
  }
  document.querySelectorAll('[data-bcat-btn]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.querySelectorAll('[data-bcat-btn]').forEach(function (b) { b.classList.remove('is-active'); });
      btn.classList.add('is-active');
      activeBcat = btn.getAttribute('data-bcat-btn');
      filterBlog();
    });
  });
  if (blogSearch) blogSearch.addEventListener('input', filterBlog);

  // Copy link button on blog posts
  document.querySelectorAll('[data-copy-link]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (navigator.clipboard) navigator.clipboard.writeText(window.location.href).catch(function () {});
      var orig = btn.textContent;
      btn.textContent = 'Link copied \u2713';
      setTimeout(function () { btn.textContent = orig; }, 1800);
    });
  });

  // Form Chips & Preview Notice
  document.querySelectorAll('.q-chip-row').forEach(function (row) {
    row.querySelectorAll('.q-chip-opt').forEach(function (c) {
      c.addEventListener('click', function () {
        row.querySelectorAll('.q-chip-opt').forEach(function (x) { x.classList.remove('is-active'); });
        c.classList.add('is-active');
      });
    });
  });
  document.querySelectorAll('form[data-demo-form]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var fb = f.querySelector('.form-feedback');
      if (fb) {
        fb.textContent = 'Brief captured! On digoer.com live hosting this sends directly to hello@digoer.com.';
        fb.classList.remove('is-hidden');
      }
    });
  });

  // Sticky Horizontal Scroll Case Studies Rail (Qtec-matched scroll pin)
  var csSec = document.getElementById('qCaseStudies');
  var csStack = document.getElementById('qCsStack');
  var csVp = document.getElementById('qCsViewport');
  if (csSec && csStack && csVp) {
    var csMaxShift = 0;
    function layoutCaseStudies() {
      if (window.innerWidth < 961) {
        csSec.style.height = '';
        csStack.style.transform = '';
        csMaxShift = 0;
        return;
      }
      var rightSpace = Math.max(420, window.innerWidth - csVp.getBoundingClientRect().left - 48);
      csMaxShift = Math.max(0, csStack.scrollWidth - rightSpace);
      csSec.style.height = (window.innerHeight + csMaxShift) + 'px';
      syncCaseStudiesScroll();
    }
    function syncCaseStudiesScroll() {
      if (window.innerWidth < 961 || csMaxShift <= 0) return;
      var rect = csSec.getBoundingClientRect();
      var p = Math.min(1, Math.max(0, -rect.top / csMaxShift));
      csStack.style.transform = 'translate3d(' + (-p * csMaxShift).toFixed(1) + 'px, 0, 0)';
    }
    window.addEventListener('resize', layoutCaseStudies, { passive: true });
    window.addEventListener('scroll', function () { requestAnimationFrame(syncCaseStudiesScroll); }, { passive: true });
    layoutCaseStudies();
  }

  // Dynamic Floating Client Review Carousel Window (supports unlimited admin-uploaded slides)
  document.querySelectorAll('[data-review-carousel]').forEach(function (carousel) {
    var track = carousel.querySelector('.q-rev-track');
    if (!track) return;

    // Optional JSON injection hook for WordPress/CMS admin endpoint or inline array
    if (Array.isArray(window.DIGOER_REVIEWS) && window.DIGOER_REVIEWS.length) {
      track.innerHTML = '';
      window.DIGOER_REVIEWS.forEach(function (r, i) {
        var slide = document.createElement('article');
        slide.className = 'q-rev-slide';
        var avHtml = r.avatarUrl
          ? '<img src="' + r.avatarUrl + '" alt="' + (r.name || 'Client') + '" />'
          : (r.initials || (r.name ? r.name.slice(0, 2).toUpperCase() : 'CL'));
        slide.innerHTML =
          '<div class="q-rev-meta">' +
            '<div class="q-rev-author"><div class="q-rev-avatar">' + avHtml + '</div><div><strong>' + (r.name || '') + '</strong><span>' + (r.role || '') + '</span></div></div>' +
            '<div style="display:flex;align-items:center;gap:8px;"><span class="q-stars" aria-label="5 out of 5 stars">&#9733;&#9733;&#9733;&#9733;&#9733;</span><span class="mono" style="font-size:11.5px;font-weight:700;color:var(--accent-text);">' + (r.rating || '5.0') + '</span></div>' +
          '</div>' +
          '<blockquote class="q-rev-quote">&ldquo;' + (r.quote || '') + '&rdquo;</blockquote>' +
          '<div class="q-rev-slide-foot">' +
            '<span class="mono" style="font-size:11.5px;color:var(--muted);">VERIFIED NOTE ' + String(i + 1).padStart(2, '0') + '</span>' +
            (r.url ? '<a href="' + r.url + '" class="q-bento-open">Read full client note &rarr;</a>' : '') +
          '</div>';
        track.appendChild(slide);
      });
    }

    var slides = Array.prototype.slice.call(track.querySelectorAll('.q-rev-slide'));
    if (!slides.length) return;
    var dotsWrap = carousel.querySelector('.q-rev-dots');
    var idxEl = carousel.querySelector('[data-rev-idx]');
    var totalEl = carousel.querySelector('[data-rev-total]');
    var prevBtn = carousel.querySelector('[data-rev-prev]');
    var nextBtn = carousel.querySelector('[data-rev-next]');
    var toggleBtn = carousel.querySelector('[data-rev-toggle]');
    var progFill = carousel.querySelector('.q-rev-progress-fill');
    var current = 0;
    var paused = false;
    var timer = null;

    if (totalEl) totalEl.textContent = String(slides.length).padStart(2, '0');
    if (dotsWrap) {
      dotsWrap.innerHTML = '';
      slides.forEach(function (_, idx) {
        var dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'q-rev-dot' + (idx === 0 ? ' is-active' : '');
        dot.setAttribute('aria-label', 'Go to review ' + (idx + 1));
        dot.addEventListener('click', function () { goTo(idx); });
        dotsWrap.appendChild(dot);
      });
    }

    function restartProgress() {
      if (!progFill) return;
      progFill.classList.remove('is-anim');
      void progFill.offsetWidth;
      if (!paused && slides.length > 1) progFill.classList.add('is-anim');
    }

    function render() {
      track.style.transform = 'translate3d(-' + (current * 100) + '%, 0, 0)';
      if (idxEl) idxEl.textContent = String(current + 1).padStart(2, '0');
      if (dotsWrap) {
        dotsWrap.querySelectorAll('.q-rev-dot').forEach(function (d, i) {
          d.classList.toggle('is-active', i === current);
        });
      }
      restartProgress();
    }

    function scheduleNext() {
      clearInterval(timer);
      if (!paused && slides.length > 1) {
        timer = setInterval(function () {
          current = (current + 1) % slides.length;
          render();
        }, 5000);
      }
    }

    function goTo(idx) {
      current = (idx + slides.length) % slides.length;
      render();
      scheduleNext();
    }

    if (prevBtn) prevBtn.addEventListener('click', function () { goTo(current - 1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { goTo(current + 1); });
    if (toggleBtn) {
      toggleBtn.addEventListener('click', function () {
        paused = !paused;
        toggleBtn.innerHTML = paused ? '&#9654;' : '&#10074;&#10074;';
        toggleBtn.setAttribute('aria-label', paused ? 'Play review slides' : 'Pause review slides');
        restartProgress();
        scheduleNext();
      });
    }

    carousel.addEventListener('mouseenter', function () { clearInterval(timer); if (progFill) progFill.classList.remove('is-anim'); });
    carousel.addEventListener('mouseleave', function () { if (!paused) { restartProgress(); scheduleNext(); } });

    // Touch swipe support on mobile
    var touchStartX = 0;
    track.addEventListener('touchstart', function (e) { touchStartX = e.changedTouches[0].clientX; }, { passive: true });
    track.addEventListener('touchend', function (e) {
      var dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 42) goTo(dx < 0 ? current + 1 : current - 1);
    }, { passive: true });

    render();
    scheduleNext();
  });

  // Floating "Discuss Your Project" Quick-Connect Menu (Bangladesh & Lithuania WhatsApp + Project Brief)
  var fChat = document.querySelector('.q-float-chat');
  var fDock = null;
  var fMenu = null;
  if (fChat) {
    var briefHref = fChat.getAttribute('href') || './start-project/';
    var avatarEl = fChat.querySelector('.q-float-avatar');
    var avatarSrc = avatarEl ? avatarEl.getAttribute('src') : './assets/images/sheikh-riyad.jpg';

    fDock = document.createElement('div');
    fDock.className = 'q-float-dock';

    fMenu = document.createElement('div');
    fMenu.className = 'q-float-menu';
    fMenu.setAttribute('hidden', '');
    fMenu.setAttribute('role', 'dialog');
    fMenu.setAttribute('aria-label', 'Discuss Your Project via WhatsApp or Project Brief');
    fMenu.innerHTML =
      '<div class="q-float-menu-head">' +
        '<img src="' + avatarSrc + '" alt="Sheikh Riyad" />' +
        '<div><strong style="display:block;font-size:13.5px;color:var(--ink);">Sheikh Riyad</strong><span style="font-size:11.5px;color:var(--muted);">Online &middot; Direct WhatsApp</span></div>' +
        '<button type="button" class="q-float-menu-close" aria-label="Close contact options">&times;</button>' +
      '</div>' +
      '<a class="q-float-opt" href="https://wa.me/8801613101162?text=Hi%20Sheikh%20Riyad%2C%20I%20would%20like%20to%20discuss%20a%20project%20with%20Digoer." target="_blank" rel="noopener noreferrer">' +
        '<span class="q-float-opt-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2zm5.8 14.07c-.24.68-1.42 1.3-1.97 1.38-.52.08-1.18.11-1.91-.12-.44-.14-1-.33-1.72-.64-3.03-1.31-5-4.37-5.15-4.57-.15-.2-1.23-1.64-1.23-3.13s.78-2.22 1.06-2.52c.28-.3.6-.38.8-.38h.58c.19 0 .44-.07.69.53.24.6.83 2.02.9 2.17.07.15.12.33.02.53-.1.2-.15.33-.3.5-.15.18-.32.4-.45.53-.15.15-.3.31-.13.61.18.3.78 1.29 1.68 2.09 1.15 1.03 2.13 1.35 2.43 1.5.3.15.48.13.66-.07.18-.2.75-.88.95-1.18.2-.3.4-.25.68-.15.28.1 1.76.83 2.06.98.3.15.5.22.58.35.07.12.07.72-.17 1.4z"/></svg></span>' +
        '<span class="q-float-opt-text"><strong>WhatsApp Bangladesh</strong><span>+8801613101162</span></span>' +
        '<span class="q-float-opt-arr">&nearr;</span>' +
      '</a>' +
      '<a class="q-float-opt" href="https://wa.me/37060035026?text=Hi%20Digoer%20team%2C%20I%20would%20like%20to%20discuss%20a%20project." target="_blank" rel="noopener noreferrer">' +
        '<span class="q-float-opt-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2zm5.8 14.07c-.24.68-1.42 1.3-1.97 1.38-.52.08-1.18.11-1.91-.12-.44-.14-1-.33-1.72-.64-3.03-1.31-5-4.37-5.15-4.57-.15-.2-1.23-1.64-1.23-3.13s.78-2.22 1.06-2.52c.28-.3.6-.38.8-.38h.58c.19 0 .44-.07.69.53.24.6.83 2.02.9 2.17.07.15.12.33.02.53-.1.2-.15.33-.3.5-.15.18-.32.4-.45.53-.15.15-.3.31-.13.61.18.3.78 1.29 1.68 2.09 1.15 1.03 2.13 1.35 2.43 1.5.3.15.48.13.66-.07.18-.2.75-.88.95-1.18.2-.3.4-.25.68-.15.28.1 1.76.83 2.06.98.3.15.5.22.58.35.07.12.07.72-.17 1.4z"/></svg></span>' +
        '<span class="q-float-opt-text"><strong>WhatsApp Lithuania</strong><span>+37060035026</span></span>' +
        '<span class="q-float-opt-arr">&nearr;</span>' +
      '</a>' +
      '<a class="q-float-opt is-brief" href="' + briefHref + '">' +
        '<span class="q-float-opt-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zm1 7V3.5L19.5 9zM8 13h8v1.8H8zm0 4h5v1.8H8z"/></svg></span>' +
        '<span class="q-float-opt-text"><strong>Send Project Brief</strong><span>Online Form</span></span>' +
        '<span class="q-float-opt-arr">&rarr;</span>' +
      '</a>';

    fChat.parentNode.insertBefore(fDock, fChat);
    fDock.appendChild(fMenu);
    fDock.appendChild(fChat);
    fChat.setAttribute('aria-expanded', 'false');

    function setFloatOpen(open) {
      if (open) fMenu.removeAttribute('hidden');
      else fMenu.setAttribute('hidden', '');
      fChat.setAttribute('aria-expanded', open ? 'true' : 'false');
    }

    fChat.addEventListener('click', function (e) {
      e.preventDefault();
      setFloatOpen(fMenu.hasAttribute('hidden'));
    });
    fMenu.querySelector('.q-float-menu-close').addEventListener('click', function () {
      setFloatOpen(false);
    });
    document.addEventListener('click', function (e) {
      if (!fDock.contains(e.target)) setFloatOpen(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setFloatOpen(false);
    });
  }

  // Scroll reveal & hide floating dock over footer (unless menu is open)
  var fFooter = document.querySelector('.q-footer');
  if (fDock && fFooter && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      var menuOpen = fMenu && !fMenu.hasAttribute('hidden');
      var hide = entries[0].isIntersecting && !menuOpen;
      fDock.style.opacity = hide ? '0' : '1';
      fDock.style.pointerEvents = hide ? 'none' : 'auto';
    }, { threshold: 0.12 }).observe(fFooter);
  }
  var obs = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) e.target.classList.add('is-in'); });
  }, { threshold: 0.08 });
  document.querySelectorAll('.reveal').forEach(function (el) { obs.observe(el); });
})();
