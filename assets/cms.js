(function () {
  var base = document.body.getAttribute('data-base') || './';
  var isHome = base === './';
  var rel = function (p) {
    if (!p) return '';
    if (p.indexOf('http') === 0 || p.indexOf('#') === 0 || p.indexOf('mailto:') === 0 || p.indexOf('tel:') === 0) return p;
    return base + p.replace(/^\.?\//, '');
  };
  var esc = function (s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  };

  function readDraft(name) {
    try {
      var raw = localStorage.getItem('digoer_cms_draft_' + name);
      return raw ? JSON.parse(raw) : null;
    } catch (_) { return null; }
  }

  function loadJson(name, apiBase) {
    var draft = readDraft(name);
    if (draft) return Promise.resolve(draft);
    var url = apiBase
      ? apiBase.replace(/\/$/, '') + '/' + name
      : base + 'data/' + name + '.json';
    return fetch(url).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    });
  }

  // Flag SVG helpers for Map Pins
  var flagSvgs = {
    USA: '<svg class="q-flag-svg" viewBox="0 0 20 20" aria-hidden="true"><rect width="20" height="20" fill="#fff"/><path d="M0 0h20v2.8H0zm0 5.6h20v2.8H0zm0 5.6h20v2.8H0zm0 5.8h20V20H0z" fill="#b22234"/><rect width="10" height="11.2" fill="#3c3b6e"/></svg>',
    UK: '<svg class="q-flag-svg" viewBox="0 0 20 20" aria-hidden="true"><rect width="20" height="20" fill="#012169"/><path d="M0 0l20 20M20 0L0 20" stroke="#fff" stroke-width="3.6"/><path d="M0 0l20 20M20 0L0 20" stroke="#c8102e" stroke-width="1.6"/><path d="M10 0v20M0 10h20" stroke="#fff" stroke-width="5.2"/><path d="M10 0v20M0 10h20" stroke="#c8102e" stroke-width="3"/></svg>',
    Lithuania: '<svg class="q-flag-svg" viewBox="0 0 20 20" aria-hidden="true"><rect width="20" height="6.7" fill="#fdb913"/><rect y="6.7" width="20" height="6.7" fill="#006a44"/><rect y="13.4" width="20" height="6.6" fill="#c1272d"/></svg>',
    Austria: '<svg class="q-flag-svg" viewBox="0 0 20 20" aria-hidden="true"><rect width="20" height="6.7" fill="#ed2939"/><rect y="6.7" width="20" height="6.7" fill="#fff"/><rect y="13.4" width="20" height="6.6" fill="#ed2939"/></svg>',
    Albania: '<svg class="q-flag-svg" viewBox="0 0 20 20" aria-hidden="true"><rect width="20" height="20" fill="#e41e20"/><path d="M10 4.5 12 7h2.5l-1.8 2 1.2 2.5-2.4-.8L10 15l-1.5-4.3-2.4.8L7.3 9 5.5 7H8z" fill="#111"/></svg>',
    Bangladesh: '<svg class="q-flag-svg" viewBox="0 0 20 20" aria-hidden="true"><rect width="20" height="20" fill="#006a4e"/><circle cx="9" cy="10" r="5" fill="#f42a41"/></svg>',
    'South Africa': '<svg class="q-flag-svg" viewBox="0 0 20 20" aria-hidden="true"><rect width="20" height="10" fill="#e03c31"/><rect y="10" width="20" height="10" fill="#001489"/><path d="M0 0l9 10-9 10h3l9-9h8V9h-8L3 0z" fill="#fff"/><path d="M0 1.4l8.4 8.6L0 18.6v-1.2L6.8 10 0 2.6z" fill="#ffb81c"/><path d="M0 0l8 8.4h12v3.2H8L0 20v-2.6L6.6 10 0 2.6z" fill="#007749"/><path d="M0 2.6L6.8 10 0 17.4z" fill="#000"/></svg>',
    Thailand: '<svg class="q-flag-svg" viewBox="0 0 20 20" aria-hidden="true"><rect width="20" height="20" fill="#a51931"/><rect y="3.3" width="20" height="13.4" fill="#f4f5f8"/><rect y="6.6" width="20" height="6.8" fill="#2d2a4a"/></svg>'
  };

  function hydrateSite(site) {
    if (!site) return;
    window.__digoerSiteData = site;

    // Default Theme if user hasn't picked one manually
    try {
      if (!localStorage.getItem('digoer-theme') && site.brand && site.brand.defaultPalette) {
        document.documentElement.setAttribute('data-palette', site.brand.defaultPalette);
      }
    } catch (_) {}

    // Floating Dock WhatsApp & Portrait
    var waBd = site.whatsapp && site.whatsapp.bangladesh;
    var waLt = site.whatsapp && site.whatsapp.lithuania;
    if (site.brand && site.brand.portrait) {
      document.querySelectorAll('.q-float-avatar').forEach(function (img) {
        img.src = rel(site.brand.portrait);
      });
    }
    var bdPop = document.querySelector('[data-wa-bd]');
    if (bdPop && waBd) {
      bdPop.href = 'https://wa.me/' + waBd.clean + '?text=' + encodeURIComponent(waBd.prefill || '');
      var bdSpan = bdPop.querySelector('span');
      if (bdSpan) bdSpan.textContent = waBd.number;
    }
    var ltPop = document.querySelector('[data-wa-lt]');
    if (ltPop && waLt) {
      ltPop.href = 'https://wa.me/' + waLt.clean + '?text=' + encodeURIComponent(waLt.prefill || '');
      var ltSpan = ltPop.querySelector('span');
      if (ltSpan) ltSpan.textContent = waLt.number;
    }

    // Footer Office Cards
    var cards = document.querySelectorAll('.q-office-card');
    if (cards.length >= 2 && waBd && waLt) {
      var addr0 = cards[0].querySelector('.q-office-addr');
      var wa0 = cards[0].querySelector('.q-office-wa');
      if (addr0) addr0.innerHTML = esc(waBd.addressLine1) + '<br />' + esc(waBd.addressLine2);
      if (wa0) {
        wa0.href = 'https://wa.me/' + waBd.clean;
        var s0 = wa0.querySelector('span:last-child');
        if (s0) s0.textContent = waBd.number;
      }
      var addr1 = cards[1].querySelector('.q-office-addr');
      var wa1 = cards[1].querySelector('.q-office-wa');
      if (addr1) addr1.innerHTML = esc(waLt.addressLine1) + '<br />' + esc(waLt.addressLine2);
      if (wa1) {
        wa1.href = 'https://wa.me/' + waLt.clean;
        var s1 = wa1.querySelector('span:last-child');
        if (s1) s1.textContent = waLt.number;
      }
    }

    // Hero & Trust Chips (only when hero exists on homepage)
    if (isHome && site.hero) {
      var heroEy = document.querySelector('.q-eyebrow-top');
      var heroH1 = document.querySelector('.q-hero h1');
      var heroSub = document.querySelector('.q-hero .q-hero-sub');
      var trustRow = document.querySelector('.q-hero-trust-row');
      if (heroEy && site.hero.eyebrow) heroEy.textContent = site.hero.eyebrow;
      if (heroH1 && site.hero.title) heroH1.innerHTML = site.hero.title;
      if (heroSub && site.hero.subtitle) heroSub.textContent = site.hero.subtitle;
      if (trustRow && Array.isArray(site.hero.trustChips)) {
        trustRow.innerHTML = site.hero.trustChips.map(function (c) {
          return '<span class="q-trust-chip' + (c.lime ? ' is-lime' : '') + '">' + esc(c.text) + '</span>';
        }).join('');
      }
    }

    // Team Bubbles & About Photo Strip
    if (Array.isArray(site.team) && site.team.length) {
      document.querySelectorAll('.q-collage').forEach(function (col) {
        col.innerHTML = site.team.map(function (m) {
          var ring = m.photo
            ? '<div class="q-avatar-ring is-photo"><img src="' + rel(m.photo) + '" alt="' + esc(m.name) + ' — ' + esc(m.role) + '" /></div>'
            : '<div class="q-avatar-ring">' + esc(m.initials) + '</div>';
          return '<div class="q-member-bubble">' + ring + '<div class="q-name-card"><strong>' + esc(m.name) + '</strong><span>' + esc(m.role) + '</span></div></div>';
        }).join('');
      });
      var strip = document.querySelector('.q-photo-strip');
      if (strip) {
        strip.innerHTML = site.team.map(function (m) {
          var badge = m.photo
            ? '<img src="' + rel(m.photo) + '" alt="' + esc(m.name) + '" class="q-strip-avatar" />'
            : '<span class="q-strip-badge">' + esc(m.initials) + '</span>';
          return '<div class="q-strip-tile"><div class="q-strip-head"><span class="mono" style="font-size:11px;color:var(--lime);">' + esc(m.num) + '</span>' + badge + '</div><strong>' + esc(m.name) + '</strong><span>' + esc(m.aboutRole || m.role) + '</span></div>';
        }).join('');
      }
    }

    // Metrics Bar (/about/)
    var mBar = document.querySelector('.q-metrics-bar');
    if (mBar && Array.isArray(site.metrics)) {
      mBar.innerHTML = site.metrics.map(function (m) {
        return '<div><div class="q-metric-num">' + esc(m.value) + '</div><div class="q-metric-lbl">' + esc(m.label) + '</div></div>';
      }).join('');
    }

    // World Map Pins
    var mapCanvas = document.querySelector('.q-map-canvas-box');
    if (mapCanvas && Array.isArray(site.mapPins) && site.mapPins.length) {
      mapCanvas.innerHTML = site.mapPins.map(function (p) {
        var flag = flagSvgs[p.country] || '<svg class="q-flag-svg" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8" fill="#8ec11d"/></svg>';
        return '<button type="button" class="q-pin" style="left:' + esc(p.left) + ';top:' + esc(p.top) + ';" data-country="' + esc(p.country) + '" data-note="' + esc(p.note) + '">' + flag + '<span>' + esc(p.country) + '</span></button>';
      }).join('');
    }

    // FAQ Accordion Lists
    var faqList = document.querySelector('.q-faq-list');
    if (faqList && Array.isArray(site.faqs) && site.faqs.length) {
      faqList.innerHTML = site.faqs.map(function (f, idx) {
        var isOpen = f.open || idx === 0;
        return '<div class="q-faq-item' + (isOpen ? ' is-open' : '') + '">' +
          '<button class="q-faq-q" type="button">' + esc(f.q) + ' <span class="q-faq-plus">' + (isOpen ? '&ndash;' : '+') + '</span></button>' +
          '<div class="q-faq-a">' + esc(f.a) + '</div>' +
        '</div>';
      }).join('');
    }
  }

  function hydratePartners(partners) {
    var wall = document.querySelector('.q-logo-wall');
    if (!wall || !partners || !Array.isArray(partners.rows)) return;
    var rowClasses = ['q-logo-track--left', 'q-logo-track--right', 'q-logo-track--left-fast'];
    wall.innerHTML = partners.rows.map(function (row, idx) {
      var cls = rowClasses[idx % rowClasses.length];
      var pills = (row.logos || []).map(function (logo) {
        return '<div class="q-logo-pill"><img src="' + rel(logo.src) + '" alt="' + esc(logo.alt || '') + '" /></div>';
      }).join('');
      return '<div class="q-logo-row"><div class="q-logo-track ' + cls + '">' + pills + '</div></div>';
    }).join('');
  }

  function buildBentoToolCard(tool, isStudioPage) {
    var w = tool.widget || {};
    var href = tool.url === '#q-tool-workbench'
      ? (isStudioPage ? '#q-tool-workbench' : rel('tools/#q-tool-workbench'))
      : (tool.url.indexOf('http') === 0 ? tool.url : rel(tool.url));
    var titleText = isStudioPage ? (tool.studioTitle || tool.title) : tool.title;
    var openText = isStudioPage ? (tool.toolsCta || 'Open Tool ↗') : (tool.homeCta || 'Open Tool →');

    if (tool.id === 'image-compressor' || w.before) {
      return '<a href="' + esc(href) + '" class="q-bento-card">' +
        '<div class="q-bento-card-info"><span class="q-bento-tag">' + esc(tool.tag) + '</span><h3>' + esc(titleText) + '</h3><p>' + esc(tool.summary) + '</p><span class="q-bento-open">' + esc(openText) + '</span></div>' +
        '<div class="q-bento-widget" aria-hidden="true">' +
          '<div class="q-bento-widget-row"><span style="color:var(--muted);text-decoration:line-through;">' + esc(w.before || '2.4 MB') + '</span><span>&rarr;</span><span class="q-size-pill">' + esc(w.after || '68 KB') + '</span></div>' +
          '<div style="font-size:11px;color:var(--accent-text);font-weight:700;">' + esc(w.note || '-97% Size · WebP / AVIF') + '</div>' +
        '</div></a>';
    }
    return '<a href="' + esc(href) + '" class="q-bento-card">' +
      '<div class="q-bento-card-info"><span class="q-bento-tag">' + esc(tool.tag) + '</span><h3>' + esc(titleText) + '</h3><p>' + esc(tool.summary) + '</p><span class="q-bento-open">' + esc(openText) + '</span></div>' +
      '<div class="q-bento-widget" aria-hidden="true">' +
        '<div class="q-bento-widget-row"><span>' + esc(w.left || 'UTILITY') + '</span><span style="color:var(--accent-text);">' + esc(w.right || 'Ready ✓') + '</span></div>' +
        '<div class="q-bento-mini-bar"><div class="q-bento-mini-fill"></div></div>' +
        '<div style="font-size:11px;color:var(--muted);">' + esc(w.note || 'Browser-native speed') + '</div>' +
      '</div></a>';
  }

  function hydrateTools(tools) {
    if (!Array.isArray(tools)) return;
    var active = tools.filter(function (t) { return t.enabled !== false; });
    if (!active.length) return;
    var bentoGrid = document.querySelector('.q-bento-grid');
    if (!bentoGrid) return;

    var isStudioPage = window.location.pathname.indexOf('/tools') !== -1 || !!document.getElementById('q-tool-workbench');
    var featured = active.find(function (t) { return t.featured; }) || active[0];
    var rest = active.filter(function (t) { return t !== featured; });
    var primaryStack = rest.slice(0, 2);
    var overflowTools = rest.slice(2);

    var fw = featured.widget || {};
    var fHref = isStudioPage
      ? (featured.url.indexOf('http') === 0 ? featured.url : rel(featured.url))
      : rel('tools/');
    var fCta = isStudioPage ? (featured.toolsCta || 'Open Live Tool ↗') : (featured.homeCta || 'Launch Tool ↗');

    bentoGrid.innerHTML =
      '<div class="q-bento-hero">' +
        '<div><span class="q-bento-badge">' + esc(featured.badge || 'FEATURED TOOL') + '</span><h3>' + esc(featured.title) + '</h3><p>' + esc(featured.summary) + '</p></div>' +
        '<div class="q-bento-demo" aria-hidden="true">' +
          '<div class="q-bento-demo-top"><span class="mono" style="font-size:12px;color:rgba(255,255,255,0.86);">' + esc(fw.fileName || 'bundle.zip') + '</span><span class="q-bento-status"><span class="q-bento-dot"></span>' + esc(fw.statusText || 'Share Link Ready') + '</span></div>' +
          '<div class="q-bento-progress"><div class="q-bento-fill"></div></div>' +
          '<div class="q-bento-qr-row">' +
            '<svg class="q-qr-box" viewBox="0 0 24 24" fill="currentColor"><path d="M3 3h8v8H3V3zm2 2v4h4V5H5zm8-2h8v8h-8V3zm2 2v4h4V5h-4zM3 13h8v8H3v-8zm2 2v4h4v-4H5zm10-2h2v2h-2v-2zm4 0h2v4h-2v-4zm-4 4h4v2h-4v-2zm2 2h4v2h-4v-2zm-2 2h2v2h-2v-2z"/></svg>' +
            '<div style="flex:1;min-width:0;"><div class="mono" style="font-size:12px;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + esc(fw.linkText || 'digoer.com/share/r2-7x8a') + '</div><div style="font-size:11.5px;color:rgba(255,255,255,0.62);margin-top:2px;">' + esc(fw.metaText || '24h Auto-Expiry · Encrypted R2') + '</div></div>' +
            '<span style="padding:5px 10px;border-radius:999px;background:rgba(255,255,255,0.12);font-size:11.5px;font-weight:700;color:var(--lime);white-space:nowrap;">' + esc(fw.badgeText || 'QR Ready') + '</span>' +
          '</div>' +
        '</div>' +
        '<a href="' + esc(fHref) + '" class="q-btn-lime" style="width:100%;justify-content:center;">' + esc(fCta) + '</a>' +
      '</div>' +
      '<div class="q-bento-stack">' + primaryStack.map(function (t) { return buildBentoToolCard(t, isStudioPage); }).join('') + '</div>';

    // Automatically render additional enabled tools if more than 3 are added in tools.json / Admin!
    var extraWrap = document.getElementById('qExtraToolsGrid');
    if (!extraWrap && overflowTools.length) {
      extraWrap = document.createElement('div');
      extraWrap.id = 'qExtraToolsGrid';
      extraWrap.className = 'q-port-2col';
      extraWrap.style.marginTop = '20px';
      bentoGrid.parentNode.insertBefore(extraWrap, bentoGrid.nextSibling);
    }
    if (extraWrap) {
      if (overflowTools.length) {
        extraWrap.innerHTML = overflowTools.map(function (t) { return buildBentoToolCard(t, isStudioPage); }).join('');
        extraWrap.style.display = '';
      } else {
        extraWrap.style.display = 'none';
      }
    }
  }

  function hydrateReviews(reviews) {
    if (!Array.isArray(reviews) || !reviews.length) return;
    window.DIGOER_REVIEWS = reviews;
    if (window.DigoerUI) window.DigoerUI.initReviewCarousels();
  }

  function hydrateServices(srv) {
    if (!srv) return;
    if (Array.isArray(srv.services) && window.DigoerUI) {
      var map = {};
      srv.services.forEach(function (s) {
        map[s.id] = { title: s.panelTitle || s.title, img: s.img, items: s.panelItems || [] };
      });
      window.DigoerUI.setCoreMap(map);
    }
  }

  function hydratePortfolio(items) {
    if (!Array.isArray(items) || !items.length) return;
    // Sticky rail on Home
    var csStack = document.getElementById('qCsStack');
    if (csStack) {
      csStack.innerHTML = items.map(function (p) {
        return '<a href="' + rel(p.url || ('portfolio/view/?slug=' + encodeURIComponent(p.slug))) + '" class="q-cs-card">' +
          '<div class="q-cs-thumb"><img src="' + rel(p.img) + '" alt="' + esc(p.title) + '" /></div>' +
          '<div class="q-cs-body"><h3 class="q-cs-title">' + esc(p.title) + '</h3><p class="q-cs-meta">' + esc(p.homeLabel || p.sector) + '</p></div>' +
        '</a>';
      }).join('');
      if (window.DigoerUI) window.DigoerUI.layoutCaseStudies();
    }
    // Portfolio archive grid
    var pGrid = document.getElementById('portGrid');
    if (pGrid) {
      pGrid.innerHTML = items.map(function (p) {
        return '<a href="' + rel(p.url || ('portfolio/view/?slug=' + encodeURIComponent(p.slug))) + '" data-pcat="' + esc(p.categoryKey) + '" class="q-case-card" style="border:1px solid var(--line);">' +
          '<div class="q-case-img"><img src="' + rel(p.img) + '" alt="' + esc(p.title) + '" /></div>' +
          '<div class="q-case-body"><span class="q-case-cat">' + esc(p.sector) + '</span><h3>' + esc(p.title) + ' &nearr;</h3><p>' + esc(p.summary) + '</p></div>' +
        '</a>';
      }).join('');
    }
  }

  function hydrateBlog(posts) {
    if (!Array.isArray(posts) || !posts.length) return;
    // Blog index featured card
    var feat = posts.find(function (p) { return p.featured; }) || posts[0];
    var featWrap = document.querySelector('.q-blog-featured');
    if (featWrap && feat) {
      var fHref = rel(feat.url || ('blog/view/?slug=' + encodeURIComponent(feat.slug)));
      featWrap.innerHTML =
        '<a href="' + fHref + '" class="q-blog-featured-img"><img src="' + rel(feat.img) + '" alt="' + esc(feat.title) + '" /></a>' +
        '<div style="padding:32px;display:flex;flex-direction:column;justify-content:space-between;gap:16px;">' +
          '<div><span class="mono" style="font-size:11.5px;color:var(--accent-text);font-weight:700;">FEATURED ARTICLE &middot; ' + esc((feat.categoryLabel || '').toUpperCase()) + ' &middot; ' + esc((feat.date || '').toUpperCase()) + '</span>' +
          '<h2 style="font-family:var(--display);font-size:clamp(22px,2.4vw,30px);margin-top:8px;line-height:1.2;"><a href="' + fHref + '">' + esc(feat.title) + '</a></h2>' +
          '<p style="margin-top:10px;color:var(--muted);">' + esc(feat.excerpt) + '</p></div>' +
          '<a href="' + fHref + '" class="q-btn-lime" style="align-self:flex-start;height:42px;font-size:13.5px;">Read featured article &nearr;</a>' +
        '</div>';
    }
    // Blog archive & homepage journal cards
    var bGrid = document.getElementById('blogGrid') || document.querySelector('.q-blog-grid');
    if (bGrid) {
      var list = document.getElementById('blogGrid') ? posts : posts.slice(0, 3);
      bGrid.innerHTML = list.map(function (a) {
        var href = rel(a.url || ('blog/view/?slug=' + encodeURIComponent(a.slug)));
        return '<article class="q-blog-card" data-bcat="' + esc(a.categoryKey) + '">' +
          '<a href="' + href + '" class="q-blog-thumb"><img src="' + rel(a.img) + '" alt="' + esc(a.title) + '" /></a>' +
          '<div class="q-blog-body">' +
            '<span class="mono" style="font-size:12px;color:var(--accent-text);font-weight:700;">' + esc(a.categoryLabel) + ' &middot; ' + esc(a.date) + ' &middot; ' + esc(a.readTime) + '</span>' +
            '<h3 style="font-family:var(--display);font-size:19px;"><a href="' + href + '">' + esc(a.title) + '</a></h3>' +
            '<p style="color:var(--muted);font-size:13.5px;flex:1;">' + esc(a.excerpt) + '</p>' +
            '<a href="' + href + '" style="font-size:13px;font-weight:700;color:var(--accent-text);">Read article &nearr;</a>' +
          '</div>' +
        '</article>';
      }).join('');
      if (window.DigoerUI) window.DigoerUI.filterBlog();
    }
  }

  // Dynamic Single Reader Views (for newly added reviews, case studies, or blog posts via ?slug=)
  function hydrateDynamicReaders(bundle) {
    var params = new URLSearchParams(window.location.search);
    var slug = params.get('slug');
    var rootNode = document.getElementById('qDynamicReader');
    if (!rootNode || !slug) return;
    var kind = rootNode.getAttribute('data-reader');
    if (kind === 'review') {
      var rev = (bundle.reviews || []).find(function (r) { return r.slug === slug; }) || (bundle.reviews || [])[0];
      if (!rev) return;
      document.title = rev.name + ' - Digoer';
      rootNode.innerHTML =
        '<div class="q-hero-center" style="margin-bottom:28px;"><h1>A note from ' + esc(rev.name) + '.</h1></div>' +
        '<div class="q-cap-card" style="padding:36px;">' +
          '<span class="mono" style="font-size:12px;color:var(--accent-text);font-weight:700;">' + esc(rev.rating || '5.0') + ' / 5.0 &middot; VERIFIED REVIEW</span>' +
          '<blockquote style="font-family:var(--display);font-size:26px;font-weight:700;margin:16px 0;color:var(--ink);">&ldquo;' + esc(rev.quote) + '&rdquo;</blockquote>' +
          (rev.story || []).map(function (p) { return '<p style="margin-top:12px;color:var(--muted);">' + esc(p) + '</p>'; }).join('') +
          '<p style="margin-top:18px;font-weight:700;color:var(--accent-text);">' + esc(rev.name) + ' &middot; ' + esc(rev.role) + '</p>' +
        '</div>';
    } else if (kind === 'portfolio') {
      var item = (bundle.portfolio || []).find(function (p) { return p.slug === slug; }) || (bundle.portfolio || [])[0];
      if (!item) return;
      document.title = item.title + ' | Case Study | Digoer';
      rootNode.innerHTML =
        '<h1 style="font-family:var(--display);font-size:clamp(30px,4vw,46px);">' + esc(item.title) + '</h1>' +
        '<p class="mono" style="font-size:12px;color:var(--accent-text);font-weight:700;margin-top:8px;">' + esc(item.sector) + ' &middot; ' + esc(item.discipline) + '</p>' +
        '<div class="q-overlap-media" style="margin-top:24px;"><img src="' + rel(item.img) + '" alt="' + esc(item.title) + '" /></div>' +
        '<div class="q-prose" style="margin-top:32px;"><h2>The brief</h2><p>' + esc(item.brief || item.summary) + '</p><h2>Our approach</h2><p>' + esc(item.approach || item.summary) + '</p><h2>Outcome</h2><p>' + esc(item.impact || '') + '</p></div>';
    } else if (kind === 'blog') {
      var post = (bundle.blog || []).find(function (b) { return b.slug === slug; }) || (bundle.blog || [])[0];
      if (!post) return;
      document.title = post.title + ' | Digoer Blog';
      rootNode.innerHTML =
        '<span class="mono" style="font-size:12px;color:var(--accent-text);font-weight:700;">' + esc(post.categoryLabel) + ' &middot; ' + esc(post.date) + ' &middot; ' + esc(post.readTime) + '</span>' +
        '<h1 style="font-family:var(--display);font-size:clamp(28px,4vw,44px);margin-top:10px;">' + esc(post.title) + '</h1>' +
        '<div class="q-overlap-media" style="margin-top:24px;"><img src="' + rel(post.img) + '" alt="' + esc(post.title) + '" /></div>' +
        '<div class="q-prose" style="margin-top:32px;"><p>' + esc(post.excerpt) + '</p>' +
        (post.sections || []).map(function (s) { return '<h2>' + esc(s.heading) + '</h2><p>' + esc(s.body) + '</p>'; }).join('') +
        '</div>';
    }
  }

  // Boot CMS Hydration gracefully without blocking initial render
  loadJson('site', '').then(function (site) {
    var apiBase = (site && site.brand && site.brand.headlessApiUrl) || '';
    hydrateSite(site);
    return Promise.all([
      loadJson('partners', apiBase).catch(function () { return null; }),
      loadJson('tools', apiBase).catch(function () { return null; }),
      loadJson('reviews', apiBase).catch(function () { return null; }),
      loadJson('services', apiBase).catch(function () { return null; }),
      loadJson('portfolio', apiBase).catch(function () { return null; }),
      loadJson('blog', apiBase).catch(function () { return null; })
    ]).then(function (res) {
      var bundle = {
        site: site,
        partners: res[0],
        tools: res[1],
        reviews: res[2],
        services: res[3],
        portfolio: res[4],
        blog: res[5]
      };
      hydratePartners(bundle.partners);
      hydrateTools(bundle.tools);
      hydrateReviews(bundle.reviews);
      hydrateServices(bundle.services);
      hydratePortfolio(bundle.portfolio);
      hydrateBlog(bundle.blog);
      hydrateDynamicReaders(bundle);
      if (window.DigoerUI) window.DigoerUI.refreshReveals();
      window.DIGOER_CMS = bundle;
      window.dispatchEvent(new CustomEvent('digoer:cms-ready', { detail: bundle }));
    });
  }).catch(function () {});
})();
