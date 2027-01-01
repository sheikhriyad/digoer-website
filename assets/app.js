(function () {
  // Sticky header transition on scroll
  var hdr = document.getElementById('qHeader');
  function syncHeader() {
    if (!hdr) return;
    hdr.classList.toggle('is-scrolled', window.scrollY > 36);
  }
  window.addEventListener('scroll', syncHeader, { passive: true });
  syncHeader();

  // Scroll progress rail
  var fill = document.getElementById('scrollFill');
  function syncProgress() {
    if (!fill) return;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    fill.style.width = (max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0).toFixed(1) + '%';
  }
  window.addEventListener('scroll', function () { requestAnimationFrame(syncProgress); }, { passive: true });
  syncProgress();

  // Mobile Menu Drawer
  var mBtn = document.getElementById('qMenuToggle');
  var mDrawer = document.getElementById('qMobileDrawer');
  if (mBtn && mDrawer) {
    mBtn.addEventListener('click', function () {
      var open = mDrawer.classList.toggle('is-open');
      mBtn.textContent = open ? '✕' : '☰';
    });
  }

  // Qtec Interactive Services Split Accordion (01-06)
  var srvItems = document.querySelectorAll('.q-srv-item');
  var coreTitle = document.getElementById('qCoreTitle');
  var coreBullets = document.getElementById('qCoreBullets');
  var coreImg = document.getElementById('qCoreImg');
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
      }
    });
  });

  // Qtec Tech & Tools Interactive Tabs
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

  // Qtec FAQ Accordion
  document.querySelectorAll('.q-faq-q').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = btn.closest('.q-faq-item');
      var open = item.classList.toggle('is-open');
      var ic = btn.querySelector('.q-faq-plus');
      if (ic) ic.textContent = open ? '–' : '+';
    });
  });

  // Portfolio Filter (/portfolio/)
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

  // Form Chips & Static Preview Submit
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

  // Scroll reveal & hide floating chat pill when footer is reached
  var fChat = document.querySelector('.q-float-chat');
  var fFooter = document.querySelector('.q-footer');
  if (fChat && fFooter && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      fChat.style.opacity = entries[0].isIntersecting ? '0' : '1';
      fChat.style.pointerEvents = entries[0].isIntersecting ? 'none' : 'auto';
    }, { threshold: 0.15 }).observe(fFooter);
  }
  var obs = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) e.target.classList.add('is-in'); });
  }, { threshold: 0.08 });
  document.querySelectorAll('.reveal').forEach(function (el) { obs.observe(el); });
})();
