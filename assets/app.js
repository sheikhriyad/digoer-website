(function () {
  // 1. Live Multi-Palette Theme Switcher (persisted in localStorage)
  var rootEl = document.documentElement;
  var savedPalette = 'gold';
  try { savedPalette = localStorage.getItem('digoer-palette') || 'gold'; } catch (_) {}
  function setPalette(p) {
    rootEl.setAttribute('data-palette', p);
    try { localStorage.setItem('digoer-palette', p); } catch (_) {}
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
    var target = e.target.closest('button, .q-btn-lime, .q-btn-darkpill, .q-btn-outline, .q-cap-card, .q-case-card, .q-tech-card, .q-flag-pill, .q-pin, .q-icon-btn, .q-tl-step, .q-tl-btn');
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

  // 6b. Interactive Step-by-Step ROI Timeline Flow (01 -> 02 -> 03 -> 04)
  var tlShell = document.getElementById('qTimeline');
  if (tlShell) {
    var tlSteps = Array.prototype.slice.call(tlShell.querySelectorAll('.q-tl-step'));
    var tlProg = document.getElementById('qTlProgress');
    var tlStageTag = document.getElementById('qTlStageTag');
    var tlNextNote = document.getElementById('qTlNextNote');
    var tlNextBtn = document.getElementById('qTlNextBtn');
    var tlLabels = ['01 Problem Analysis', '02 Find Solutions', '03 Build & Develop', '04 Launch & Improve'];
    var tlIdx = 0;
    var tlTimer = null;

    function renderTimeline(idx) {
      tlIdx = idx % tlSteps.length;
      tlSteps.forEach(function (btn, i) {
        btn.classList.toggle('is-active', i === tlIdx);
        btn.classList.toggle('is-done', i < tlIdx);
      });
      if (tlProg) tlProg.style.width = ((tlIdx / (tlSteps.length - 1)) * 100) + '%';
      if (tlStageTag) tlStageTag.textContent = 'Step ' + tlLabels[tlIdx];
      if (tlNextNote) {
        var nextI = (tlIdx + 1) % tlSteps.length;
        tlNextNote.textContent = (tlIdx === tlSteps.length - 1)
          ? 'Cycle repeats -> ' + tlLabels[0]
          : 'Flows next -> ' + tlLabels[nextI];
      }
    }

    function startTlAuto() {
      clearInterval(tlTimer);
      tlTimer = setInterval(function () { renderTimeline(tlIdx + 1); }, 3200);
    }

    tlSteps.forEach(function (btn, i) {
      btn.addEventListener('click', function () {
        renderTimeline(i);
        clearInterval(tlTimer);
      });
    });
    if (tlNextBtn) {
      tlNextBtn.addEventListener('click', function () {
        renderTimeline(tlIdx + 1);
        clearInterval(tlTimer);
      });
    }
    tlShell.addEventListener('mouseenter', function () { clearInterval(tlTimer); });
    tlShell.addEventListener('mouseleave', startTlAuto);
    renderTimeline(0);
    startTlAuto();
  }

  // 7. Interactive World Map Moving Flag Pins + Keyframe Strip Sync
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

  // Portfolio Filter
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

  // Scroll reveal & hide floating chat pill over footer
  var fChat = document.querySelector('.q-float-chat');
  var fFooter = document.querySelector('.q-footer');
  if (fChat && fFooter && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      fChat.style.opacity = entries[0].isIntersecting ? '0' : '1';
      fChat.style.pointerEvents = entries[0].isIntersecting ? 'none' : 'auto';
    }, { threshold: 0.12 }).observe(fFooter);
  }
  var obs = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) e.target.classList.add('is-in'); });
  }, { threshold: 0.08 });
  document.querySelectorAll('.reveal').forEach(function (el) { obs.observe(el); });
})();
