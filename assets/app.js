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
  document.addEventListener('click', function (e) {
    var sw = e.target.closest('.q-swatch');
    if (sw) setPalette(sw.getAttribute('data-pal'));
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

  // 6. Interactive Services Split Accordion (01-06, Event Delegated)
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
  document.addEventListener('click', function (e) {
    var srvBtn = e.target.closest('.q-srv-btn');
    if (!srvBtn) return;
    var item = srvBtn.closest('.q-srv-item');
    if (!item) return;
    document.querySelectorAll('.q-srv-item').forEach(function (x) { x.classList.remove('is-active'); });
    item.classList.add('is-active');
    var key = item.getAttribute('data-srv');
    var data = coreMap[key];
    var coreTitle = document.getElementById('qCoreTitle');
    var coreBullets = document.getElementById('qCoreBullets');
    var coreImg = document.getElementById('qCoreImg');
    var corePanel = document.querySelector('.q-core-panel');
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

  // 7. Interactive World Map Moving Flag Pins (Event Delegated)
  function selectMapCountry(country, note) {
    var mapTitle = document.getElementById('qMapCountry');
    var mapNote = document.getElementById('qMapNote');
    document.querySelectorAll('.q-pin, .q-flag-chip').forEach(function (el) {
      el.classList.toggle('is-active', el.getAttribute('data-country') === country);
    });
    if (mapTitle && country) mapTitle.textContent = country;
    if (mapNote && note) mapNote.textContent = note;
  }
  document.addEventListener('click', function (e) {
    var pin = e.target.closest('.q-pin, .q-flag-chip');
    if (pin) selectMapCountry(pin.getAttribute('data-country'), pin.getAttribute('data-note'));
  });

  // 8. Interactive Tech & Tools Tabs (Event Delegated)
  document.addEventListener('click', function (e) {
    var tab = e.target.closest('.q-tab');
    if (!tab) return;
    var wrap = tab.closest('section, .wrap, main') || document;
    wrap.querySelectorAll('.q-tab').forEach(function (t) { t.classList.remove('is-active'); });
    tab.classList.add('is-active');
    var target = tab.getAttribute('data-tab');
    wrap.querySelectorAll('.q-tech-grid, .q-wb-pane').forEach(function (g) {
      g.classList.toggle('is-active', g.getAttribute('data-panel') === target);
    });
  });

  // 9. Interactive FAQ Accordion (Event Delegated)
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('.q-faq-q');
    if (!btn) return;
    var item = btn.closest('.q-faq-item');
    if (!item) return;
    var open = item.classList.toggle('is-open');
    var ic = btn.querySelector('.q-faq-plus');
    if (ic) ic.textContent = open ? '–' : '+';
  });

  // Portfolio Filter (Event Delegated)
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-pf]');
    if (!btn) return;
    document.querySelectorAll('[data-pf]').forEach(function (x) { x.classList.remove('is-active'); });
    btn.classList.add('is-active');
    var f = btn.getAttribute('data-pf');
    document.querySelectorAll('#portGrid [data-pcat]').forEach(function (c) {
      c.style.display = (f === 'all' || c.getAttribute('data-pcat') === f) ? '' : 'none';
    });
  });

  // Services Page Numbered Selector (syncs #wp, #sh, #dm, #gd, #em, #cs hash)
  function activateServiceTab(key) {
    if (!key) return;
    var selBtns = document.querySelectorAll('.q-sel-btn');
    var selPanels = document.querySelectorAll('.q-sel-panel[data-srv-panel]');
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
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('.q-sel-btn');
    if (!btn) return;
    var k = btn.getAttribute('data-srv-tab');
    activateServiceTab(k);
    try { history.replaceState(null, '', '#' + k); } catch (_) {}
  });
  if (document.querySelector('.q-sel-btn')) {
    var initHash = (window.location.hash || '').replace('#', '');
    if (initHash) activateServiceTab(initHash);
    window.addEventListener('hashchange', function () {
      activateServiceTab((window.location.hash || '').replace('#', ''));
    });
  }

  // Blog Index Filter & Live Search (Event Delegated)
  var activeBcat = 'all';
  function filterBlog() {
    var blogSearch = document.getElementById('blogSearch');
    var blogCount = document.getElementById('blogCount');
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
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-bcat-btn]');
    if (!btn) return;
    document.querySelectorAll('[data-bcat-btn]').forEach(function (b) { b.classList.remove('is-active'); });
    btn.classList.add('is-active');
    activeBcat = btn.getAttribute('data-bcat-btn');
    filterBlog();
  });
  document.addEventListener('input', function (e) {
    if (e.target && e.target.id === 'blogSearch') filterBlog();
  });

  // Copy link button on blog & detail views
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-copy-link]');
    if (!btn) return;
    if (navigator.clipboard) navigator.clipboard.writeText(window.location.href).catch(function () {});
    var orig = btn.textContent;
    btn.textContent = 'Link copied ✓';
    setTimeout(function () { btn.textContent = orig; }, 1800);
  });

  // Form Chips & Smart Inquiry Submission (supports live Webhook + WhatsApp/Mailto fallback)
  document.addEventListener('click', function (e) {
    var c = e.target.closest('.q-chip-opt');
    if (!c) return;
    var row = c.closest('.q-chip-row');
    if (row) row.querySelectorAll('.q-chip-opt').forEach(function (x) { x.classList.remove('is-active'); });
    c.classList.add('is-active');
  });
  document.addEventListener('submit', function (e) {
    var f = e.target.closest('form[data-demo-form]');
    if (!f) return;
    e.preventDefault();
    var fb = f.querySelector('.form-feedback');
    if (!fb) return;

    var inputs = Array.prototype.slice.call(f.querySelectorAll('input, select, textarea'));
    var summary = inputs
      .filter(function (el) { return el.type !== 'checkbox' && el.value && el.value.trim(); })
      .map(function (el) { return (el.placeholder ? el.placeholder.replace(/\*/g, '').trim() + ': ' : '') + el.value.trim(); })
      .join('\n');

    var siteCfg = window.__digoerSiteData || {};
    var endpoint = (siteCfg.brand && siteCfg.brand.formEndpoint) || '';
    var bdClean = (siteCfg.whatsapp && siteCfg.whatsapp.bangladesh && siteCfg.whatsapp.bangladesh.clean) || '8801613101162';
    var ltClean = (siteCfg.whatsapp && siteCfg.whatsapp.lithuania && siteCfg.whatsapp.lithuania.clean) || '37060035026';
    var email = (siteCfg.brand && siteCfg.brand.email) || 'hello@digoer.com';
    var encMsg = encodeURIComponent('Hi Digoer team, here is my project enquiry:\n\n' + summary);

    if (endpoint) {
      fb.textContent = 'Sending your brief...';
      fb.classList.remove('is-hidden');
      var payload = {};
      inputs.forEach(function (el, idx) {
        if (el.type !== 'checkbox') payload[el.name || ('field_' + idx)] = el.value;
      });
      fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload)
      })
        .then(function (r) {
          if (!r.ok) throw new Error('HTTP ' + r.status);
          fb.innerHTML = 'Sent directly to <strong>' + email + '</strong>. Thank you!';
          f.reset();
        })
        .catch(function () {
          fb.innerHTML = 'Brief captured! Send directly via <a href="https://wa.me/' + bdClean + '?text=' + encMsg + '" target="_blank" rel="noopener" style="text-decoration:underline;">WhatsApp BD (+8801613101162)</a> or <a href="mailto:' + email + '?body=' + encMsg + '" style="text-decoration:underline;">Email</a>.';
        });
    } else {
      fb.innerHTML = 'Brief ready! Send instantly via <a href="https://wa.me/' + bdClean + '?text=' + encMsg + '" target="_blank" rel="noopener" style="text-decoration:underline;">WhatsApp BD</a>, <a href="https://wa.me/' + ltClean + '?text=' + encMsg + '" target="_blank" rel="noopener" style="text-decoration:underline;">WhatsApp LT</a>, or <a href="mailto:' + email + '?subject=' + encodeURIComponent('Digoer Project Enquiry') + '&body=' + encMsg + '" style="text-decoration:underline;">' + email + '</a>.';
      fb.classList.remove('is-hidden');
    }
  });

  // Sticky Horizontal Scroll Case Studies Rail (Qtec-matched scroll pin)
  var csSec = document.getElementById('qCaseStudies');
  var csStack = document.getElementById('qCsStack');
  var csVp = document.getElementById('qCsViewport');
  var csMaxShift = 0;
  function layoutCaseStudies() {
    csSec = document.getElementById('qCaseStudies');
    csStack = document.getElementById('qCsStack');
    csVp = document.getElementById('qCsViewport');
    if (!csSec || !csStack || !csVp) return;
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
    if (!csSec || !csStack || window.innerWidth < 961 || csMaxShift <= 0) return;
    var rect = csSec.getBoundingClientRect();
    var p = Math.min(1, Math.max(0, -rect.top / csMaxShift));
    csStack.style.transform = 'translate3d(' + (-p * csMaxShift).toFixed(1) + 'px, 0, 0)';
  }
  if (csSec && csStack && csVp) {
    window.addEventListener('resize', layoutCaseStudies, { passive: true });
    window.addEventListener('scroll', function () { requestAnimationFrame(syncCaseStudiesScroll); }, { passive: true });
    layoutCaseStudies();
  }

  // Dynamic Floating Client Review Carousel Window (supports unlimited CMS/admin slides)
  var activeRevTimers = [];
  function initReviewCarousels() {
    activeRevTimers.forEach(function (t) { clearInterval(t); });
    activeRevTimers = [];

    document.querySelectorAll('[data-review-carousel]').forEach(function (carousel) {
      var track = carousel.querySelector('.q-rev-track');
      if (!track) return;

      if (Array.isArray(window.DIGOER_REVIEWS) && window.DIGOER_REVIEWS.length) {
        track.innerHTML = '';
        window.DIGOER_REVIEWS.forEach(function (r, i) {
          var slide = document.createElement('article');
          slide.className = 'q-rev-slide';
          var avHtml = r.avatarUrl
            ? '<img src="' + (r.avatarUrl.indexOf('http') === 0 ? r.avatarUrl : basePath + r.avatarUrl) + '" alt="' + (r.name || 'Client') + '" />'
            : (r.initials || (r.name ? r.name.slice(0, 2).toUpperCase() : 'CL'));
          var noteHref = r.url ? (r.url.indexOf('http') === 0 ? r.url : basePath + r.url) : '';
          slide.innerHTML =
            '<div class="q-rev-meta">' +
              '<div class="q-rev-author"><div class="q-rev-avatar">' + avHtml + '</div><div><strong>' + (r.name || '') + '</strong><span>' + (r.role || '') + '</span></div></div>' +
              '<div style="display:flex;align-items:center;gap:8px;"><span class="q-stars" aria-label="5 out of 5 stars">&#9733;&#9733;&#9733;&#9733;&#9733;</span><span class="mono" style="font-size:11.5px;font-weight:700;color:var(--accent-text);">' + (r.rating || '5.0') + '</span></div>' +
            '</div>' +
            '<blockquote class="q-rev-quote">&ldquo;' + (r.quote || '') + '&rdquo;</blockquote>' +
            '<div class="q-rev-slide-foot">' +
              '<span class="mono" style="font-size:11.5px;color:var(--muted);">' + (r.tag || ('VERIFIED NOTE ' + String(i + 1).padStart(2, '0'))) + '</span>' +
              (noteHref ? '<a href="' + noteHref + '" class="q-bento-open">Read full client note &rarr;</a>' : '') +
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
          activeRevTimers.push(timer);
        }
      }

      function goTo(idx) {
        current = (idx + slides.length) % slides.length;
        render();
        scheduleNext();
      }

      if (!carousel.getAttribute('data-rev-bound')) {
        carousel.setAttribute('data-rev-bound', '1');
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
        var touchStartX = 0;
        track.addEventListener('touchstart', function (e) { touchStartX = e.changedTouches[0].clientX; }, { passive: true });
        track.addEventListener('touchend', function (e) {
          var dx = e.changedTouches[0].clientX - touchStartX;
          if (Math.abs(dx) > 42) goTo(dx < 0 ? current + 1 : current - 1);
        }, { passive: true });
      }

      render();
      scheduleNext();
    });
  }
  initReviewCarousels();

  // Qtec-Matched Bottom-Center "Discuss Your Project | WhatsApp" Floating Bar + Flag Popup
  var fChat = document.querySelector('.q-float-chat');
  var fDock = null;
  var fPop = null;
  if (fChat) {
    var briefHref = fChat.getAttribute('href') || './start-project/';
    var avatarEl = fChat.querySelector('.q-float-avatar');
    var avatarSrc = avatarEl ? avatarEl.getAttribute('src') : './assets/images/sheikh-riyad.jpg';

    fDock = document.createElement('div');
    fDock.className = 'q-float-dock';

    fPop = document.createElement('div');
    fPop.className = 'q-dp-pop';
    fPop.id = 'qDpPop';
    fPop.setAttribute('hidden', '');
    fPop.setAttribute('role', 'dialog');
    fPop.setAttribute('aria-label', 'Chat with Digoer on WhatsApp');
    fPop.innerHTML =
      '<a class="q-dp-row" data-wa-bd href="https://wa.me/8801613101162?text=Hi%20Sheikh%20Riyad%2C%20I%20would%20like%20to%20discuss%20a%20project%20with%20Digoer." target="_blank" rel="noopener noreferrer">' +
        '<svg class="q-dp-flag" viewBox="0 0 26 18" aria-hidden="true"><rect width="26" height="18" fill="#006a4e"/><circle cx="11.5" cy="9" r="5" fill="#f42a41"/></svg>' +
        '<span>+880 1613 101 162</span>' +
      '</a>' +
      '<div class="q-dp-sep" aria-hidden="true"></div>' +
      '<a class="q-dp-row" data-wa-lt href="https://wa.me/37060035026?text=Hi%20Digoer%20team%2C%20I%20would%20like%20to%20discuss%20a%20project." target="_blank" rel="noopener noreferrer">' +
        '<svg class="q-dp-flag" viewBox="0 0 26 18" aria-hidden="true"><rect width="26" height="6" fill="#fdb913"/><rect y="6" width="26" height="6" fill="#006a44"/><rect y="12" width="26" height="6" fill="#c1272d"/></svg>' +
        '<span>+370 600 35026</span>' +
      '</a>';

    var dpBar = document.createElement('div');
    dpBar.className = 'q-dp-bar';
    dpBar.innerHTML =
      '<a href="' + briefHref + '" class="q-dp-link" aria-label="Discuss Your Project with Sheikh Riyad">' +
        '<span class="q-float-avatar-wrap"><img src="' + avatarSrc + '" alt="Sheikh Riyad" class="q-float-avatar" /><span class="q-float-dot" aria-hidden="true"></span></span>' +
        '<span>Discuss Your Project</span>' +
      '</a>' +
      '<span class="q-dp-line" aria-hidden="true"></span>' +
      '<button type="button" class="q-dp-wa" aria-expanded="false" aria-controls="qDpPop" aria-label="Chat with us on WhatsApp">' +
        '<svg class="q-dp-wa-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2zm5.8 14.07c-.24.68-1.42 1.3-1.97 1.38-.52.08-1.18.11-1.91-.12-.44-.14-1-.33-1.72-.64-3.03-1.31-5-4.37-5.15-4.57-.15-.2-1.23-1.64-1.23-3.13s.78-2.22 1.06-2.52c.28-.3.6-.38.8-.38h.58c.19 0 .44-.07.69.53.24.6.83 2.02.9 2.17.07.15.12.33.02.53-.1.2-.15.33-.3.5-.15.18-.32.4-.45.53-.15.15-.3.31-.13.61.18.3.78 1.29 1.68 2.09 1.15 1.03 2.13 1.35 2.43 1.5.3.15.48.13.66-.07.18-.2.75-.88.95-1.18.2-.3.4-.25.68-.15.28.1 1.76.83 2.06.98.3.15.5.22.58.35.07.12.07.72-.17 1.4z"/></svg>' +
        '<svg class="q-dp-chev" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5"/></svg>' +
      '</button>';

    fDock.appendChild(fPop);
    fDock.appendChild(dpBar);
    fChat.parentNode.replaceChild(fDock, fChat);

    var waBtn = dpBar.querySelector('.q-dp-wa');
    function setWaOpen(open) {
      if (open) fPop.removeAttribute('hidden');
      else fPop.setAttribute('hidden', '');
      waBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
    waBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      setWaOpen(fPop.hasAttribute('hidden'));
    });
    document.addEventListener('click', function (e) {
      if (!fDock.contains(e.target)) setWaOpen(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setWaOpen(false);
    });
  }

  // Scroll reveal & hide floating dock over footer (unless WhatsApp popup is open)
  var fFooter = document.querySelector('.q-footer');
  if (fDock && fFooter && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      var popOpen = fPop && !fPop.hasAttribute('hidden');
      var hide = entries[0].isIntersecting && !popOpen;
      fDock.style.opacity = hide ? '0' : '1';
      fDock.style.pointerEvents = hide ? 'none' : 'auto';
    }, { threshold: 0.12 }).observe(fFooter);
  }
  var obs = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) e.target.classList.add('is-in'); });
  }, { threshold: 0.08 });
  function refreshReveals() {
    document.querySelectorAll('.reveal').forEach(function (el) { obs.observe(el); });
  }
  refreshReveals();

  window.DigoerUI = {
    setCoreMap: function (nextMap) {
      if (nextMap && typeof nextMap === 'object') {
        Object.keys(nextMap).forEach(function (k) { coreMap[k] = nextMap[k]; });
      }
    },
    layoutCaseStudies: layoutCaseStudies,
    initReviewCarousels: initReviewCarousels,
    activateServiceTab: activateServiceTab,
    filterBlog: filterBlog,
    selectMapCountry: selectMapCountry,
    refreshReveals: refreshReveals
  };
})();
