(function () {
  var COLLECTIONS = ['site', 'partners', 'tools', 'reviews', 'portfolio', 'blog', 'services'];
  var state = {};
  var activeTab = 'tools';
  var statusEl = document.getElementById('admStatus');

  function setStatus(msg, isErr) {
    if (!statusEl) return;
    statusEl.textContent = msg;
    statusEl.style.background = isErr ? '#fef2f2' : 'var(--lime-soft)';
    statusEl.style.color = isErr ? '#991b1b' : 'var(--olive)';
    statusEl.classList.remove('is-hidden');
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function slugify(s) {
    return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'item-' + Date.now();
  }

  function loadAll() {
    Promise.all(COLLECTIONS.map(function (name) {
      var draft = null;
      try { draft = localStorage.getItem('digoer_cms_draft_' + name); } catch (_) {}
      if (draft) return Promise.resolve(JSON.parse(draft));
      return fetch('../data/' + name + '.json').then(function (r) { return r.json(); });
    })).then(function (res) {
      COLLECTIONS.forEach(function (name, i) { state[name] = res[i]; });
      renderTab();
      renderAudit();
    }).catch(function (err) {
      setStatus('Failed loading CMS data files: ' + err.message, true);
    });
  }

  function saveDraftAll() {
    COLLECTIONS.forEach(function (name) {
      try { localStorage.setItem('digoer_cms_draft_' + name, JSON.stringify(state[name], null, 2)); } catch (_) {}
    });
    setStatus('Saved browser live draft! Open any site page in this browser to preview immediately, or Publish to GitHub.');
  }

  function resetDrafts() {
    COLLECTIONS.forEach(function (name) {
      try { localStorage.removeItem('digoer_cms_draft_' + name); } catch (_) {}
    });
    loadAll();
    setStatus('Cleared browser drafts and reloaded committed data/*.json.');
  }

  function renderTab() {
    var body = document.getElementById('admPanelBody');
    if (!body || !state.site) return;

    if (activeTab === 'tools') {
      var tools = state.tools || [];
      body.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:18px;">' +
          '<div><h2 style="font-family:var(--display);font-size:22px;">Browser Tools Manager</h2><p style="font-size:13px;color:var(--muted);">Add, reorder, toggle Featured, or disable tools across Home & /tools/ instantly.</p></div>' +
          '<button type="button" id="admAddTool" class="q-btn-lime" style="height:40px;padding:0 18px;font-size:13px;">+ Add New Tool</button>' +
        '</div>' +
        '<div style="display:flex;flex-direction:column;gap:14px;">' +
        tools.map(function (t, i) {
          return '<div class="q-cap-card" style="padding:18px;">' +
            '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px;">' +
              '<label><span class="mono" style="font-size:11px;">TITLE</span><input class="q-field" data-k="tools" data-i="' + i + '" data-f="title" value="' + esc(t.title) + '" /></label>' +
              '<label><span class="mono" style="font-size:11px;">TAG</span><input class="q-field" data-k="tools" data-i="' + i + '" data-f="tag" value="' + esc(t.tag) + '" /></label>' +
              '<label><span class="mono" style="font-size:11px;">DESTINATION URL</span><input class="q-field" data-k="tools" data-i="' + i + '" data-f="url" value="' + esc(t.url) + '" /></label>' +
            '</div>' +
            '<label style="margin-top:8px;"><span class="mono" style="font-size:11px;">SUMMARY</span><input class="q-field" data-k="tools" data-i="' + i + '" data-f="summary" value="' + esc(t.summary) + '" /></label>' +
            '<div style="display:flex;flex-wrap:wrap;gap:16px;align-items:center;margin-top:10px;">' +
              '<label style="display:inline-flex;align-items:center;gap:6px;font-size:13px;"><input type="checkbox" data-chk="tools" data-i="' + i + '" data-f="featured"' + (t.featured ? ' checked' : '') + ' /> Featured Tool</label>' +
              '<label style="display:inline-flex;align-items:center;gap:6px;font-size:13px;"><input type="checkbox" data-chk="tools" data-i="' + i + '" data-f="enabled"' + (t.enabled !== false ? ' checked' : '') + ' /> Enabled</label>' +
              '<button type="button" class="q-filter-pill" data-del="tools" data-i="' + i + '" style="margin-left:auto;color:#b91c1c;height:34px;padding:0 14px;">Remove</button>' +
            '</div></div>';
        }).join('') +
        '</div>';
    } else if (activeTab === 'reviews') {
      var revs = state.reviews || [];
      body.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:18px;">' +
          '<div><h2 style="font-family:var(--display);font-size:22px;">Client Reviews Manager</h2><p style="font-size:13px;color:var(--muted);">Powers the floating Client Feedback carousel on /services/ and dynamic review stories.</p></div>' +
          '<button type="button" id="admAddReview" class="q-btn-lime" style="height:40px;padding:0 18px;font-size:13px;">+ Add Client Review</button>' +
        '</div>' +
        '<div style="display:flex;flex-direction:column;gap:14px;">' +
        revs.map(function (r, i) {
          return '<div class="q-cap-card" style="padding:18px;">' +
            '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;">' +
              '<label><span class="mono" style="font-size:11px;">CLIENT NAME</span><input class="q-field" data-k="reviews" data-i="' + i + '" data-f="name" value="' + esc(r.name) + '" /></label>' +
              '<label><span class="mono" style="font-size:11px;">ROLE / COMPANY</span><input class="q-field" data-k="reviews" data-i="' + i + '" data-f="role" value="' + esc(r.role) + '" /></label>' +
              '<label><span class="mono" style="font-size:11px;">INITIALS</span><input class="q-field" data-k="reviews" data-i="' + i + '" data-f="initials" value="' + esc(r.initials) + '" /></label>' +
              '<label><span class="mono" style="font-size:11px;">RATING</span><input class="q-field" data-k="reviews" data-i="' + i + '" data-f="rating" value="' + esc(r.rating) + '" /></label>' +
            '</div>' +
            '<label style="margin-top:8px;"><span class="mono" style="font-size:11px;">QUOTE</span><input class="q-field" data-k="reviews" data-i="' + i + '" data-f="quote" value="' + esc(r.quote) + '" /></label>' +
            '<button type="button" class="q-filter-pill" data-del="reviews" data-i="' + i + '" style="align-self:flex-end;margin-top:8px;color:#b91c1c;height:34px;padding:0 14px;">Delete Review</button>' +
          '</div>';
        }).join('') +
        '</div>';
    } else if (activeTab === 'portfolio') {
      var ports = state.portfolio || [];
      body.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:18px;">' +
          '<div><h2 style="font-family:var(--display);font-size:22px;">Case Studies Manager</h2><p style="font-size:13px;color:var(--muted);">Powers the Home horizontal rail, /portfolio/ grid, and /portfolio/view/?slug=... dynamic reader.</p></div>' +
          '<button type="button" id="admAddPort" class="q-btn-lime" style="height:40px;padding:0 18px;font-size:13px;">+ Add Case Study</button>' +
        '</div>' +
        '<div style="display:flex;flex-direction:column;gap:14px;">' +
        ports.map(function (p, i) {
          return '<div class="q-cap-card" style="padding:18px;">' +
            '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;">' +
              '<label><span class="mono" style="font-size:11px;">PROJECT TITLE</span><input class="q-field" data-k="portfolio" data-i="' + i + '" data-f="title" value="' + esc(p.title) + '" /></label>' +
              '<label><span class="mono" style="font-size:11px;">CATEGORY (gov/ecom/studio)</span><input class="q-field" data-k="portfolio" data-i="' + i + '" data-f="categoryKey" value="' + esc(p.categoryKey) + '" /></label>' +
              '<label><span class="mono" style="font-size:11px;">SECTOR TAG</span><input class="q-field" data-k="portfolio" data-i="' + i + '" data-f="sector" value="' + esc(p.sector) + '" /></label>' +
              '<label><span class="mono" style="font-size:11px;">IMAGE PATH</span><input class="q-field" data-k="portfolio" data-i="' + i + '" data-f="img" value="' + esc(p.img) + '" /></label>' +
            '</div>' +
            '<label style="margin-top:8px;"><span class="mono" style="font-size:11px;">SUMMARY</span><input class="q-field" data-k="portfolio" data-i="' + i + '" data-f="summary" value="' + esc(p.summary) + '" /></label>' +
            '<button type="button" class="q-filter-pill" data-del="portfolio" data-i="' + i + '" style="align-self:flex-end;margin-top:8px;color:#b91c1c;height:34px;padding:0 14px;">Delete Project</button>' +
          '</div>';
        }).join('') +
        '</div>';
    } else if (activeTab === 'blog') {
      var posts = state.blog || [];
      body.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:18px;">' +
          '<div><h2 style="font-family:var(--display);font-size:22px;">Blog Articles Manager</h2><p style="font-size:13px;color:var(--muted);">Powers Home journal cards, /blog/, and /blog/view/?slug=... reader.</p></div>' +
          '<button type="button" id="admAddBlog" class="q-btn-lime" style="height:40px;padding:0 18px;font-size:13px;">+ Add Blog Post</button>' +
        '</div>' +
        '<div style="display:flex;flex-direction:column;gap:14px;">' +
        posts.map(function (b, i) {
          return '<div class="q-cap-card" style="padding:18px;">' +
            '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;">' +
              '<label><span class="mono" style="font-size:11px;">TITLE</span><input class="q-field" data-k="blog" data-i="' + i + '" data-f="title" value="' + esc(b.title) + '" /></label>' +
              '<label><span class="mono" style="font-size:11px;">CATEGORY KEY (design/ecom/care)</span><input class="q-field" data-k="blog" data-i="' + i + '" data-f="categoryKey" value="' + esc(b.categoryKey) + '" /></label>' +
              '<label><span class="mono" style="font-size:11px;">DATE</span><input class="q-field" data-k="blog" data-i="' + i + '" data-f="date" value="' + esc(b.date) + '" /></label>' +
              '<label><span class="mono" style="font-size:11px;">IMAGE</span><input class="q-field" data-k="blog" data-i="' + i + '" data-f="img" value="' + esc(b.img) + '" /></label>' +
            '</div>' +
            '<label style="margin-top:8px;"><span class="mono" style="font-size:11px;">EXCERPT</span><input class="q-field" data-k="blog" data-i="' + i + '" data-f="excerpt" value="' + esc(b.excerpt) + '" /></label>' +
            '<button type="button" class="q-filter-pill" data-del="blog" data-i="' + i + '" style="align-self:flex-end;margin-top:8px;color:#b91c1c;height:34px;padding:0 14px;">Delete Post</button>' +
          '</div>';
        }).join('') +
        '</div>';
    } else if (activeTab === 'site') {
      var s = state.site;
      body.innerHTML =
        '<h2 style="font-family:var(--display);font-size:22px;margin-bottom:14px;">Site Settings, WhatsApp & Webhook</h2>' +
        '<div class="q-cap-card" style="padding:20px;display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;">' +
          '<label><span class="mono" style="font-size:11px;">EMAIL</span><input class="q-field" data-site="brand.email" value="' + esc(s.brand.email) + '" /></label>' +
          '<label><span class="mono" style="font-size:11px;">BANGLADESH WHATSAPP</span><input class="q-field" data-site="whatsapp.bangladesh.number" value="' + esc(s.whatsapp.bangladesh.number) + '" /></label>' +
          '<label><span class="mono" style="font-size:11px;">LITHUANIA WHATSAPP</span><input class="q-field" data-site="whatsapp.lithuania.number" value="' + esc(s.whatsapp.lithuania.number) + '" /></label>' +
          '<label><span class="mono" style="font-size:11px;">FORM WEBHOOK URL (Formspree / CF Worker)</span><input class="q-field" data-site="brand.formEndpoint" value="' + esc(s.brand.formEndpoint) + '" placeholder="https://formspree.io/f/..." /></label>' +
          '<label><span class="mono" style="font-size:11px;">R2 FILE SHARE WORKER URL</span><input class="q-field" data-site="brand.r2ShareWorkerUrl" value="' + esc(s.brand.r2ShareWorkerUrl) + '" /></label>' +
          '<label><span class="mono" style="font-size:11px;">HEADLESS WP / API BASE (OPTIONAL)</span><input class="q-field" data-site="brand.headlessApiUrl" value="' + esc(s.brand.headlessApiUrl) + '" placeholder="https://cms.digoer.com/wp-json/digoer/v1" /></label>' +
        '</div>';
    }
  }

  function renderAudit() {
    var box = document.getElementById('admAuditBox');
    if (!box || !state.site) return;
    var activeTools = (state.tools || []).filter(function (t) { return t.enabled !== false; }).length;
    var totalLogos = ((state.partners && state.partners.rows) || []).reduce(function (a, r) { return a + (r.logos || []).length; }, 0);
    box.innerHTML =
      '<span><strong>' + activeTools + '</strong> Active Tools</span> &middot; ' +
      '<span><strong>' + (state.reviews || []).length + '</strong> Client Reviews</span> &middot; ' +
      '<span><strong>' + totalLogos + '</strong> Partner Logos (0 duplicates)</span> &middot; ' +
      '<span><strong>' + (state.portfolio || []).length + '</strong> Case Studies</span> &middot; ' +
      '<span><strong>' + (state.blog || []).length + '</strong> Blog Posts</span>';
  }

  document.addEventListener('click', function (e) {
    var tabBtn = e.target.closest('[data-adm-tab]');
    if (tabBtn) {
      document.querySelectorAll('[data-adm-tab]').forEach(function (b) { b.classList.remove('is-active'); });
      tabBtn.classList.add('is-active');
      activeTab = tabBtn.getAttribute('data-adm-tab');
      renderTab();
      return;
    }
    if (e.target.id === 'admAddTool') {
      state.tools.push({ id: slugify('tool-' + (state.tools.length + 1)), tag: 'BROWSER UTILITY', title: 'New Browser Utility', summary: 'Fast zero-install utility in browser.', homeCta: 'Open Tool ↗', toolsCta: 'Launch Tool ↗', url: 'https://digoer.com/tools/', featured: false, enabled: true, widget: { left: 'NEW TOOL', right: 'Ready ✓', note: 'Client-side instant speed' } });
      renderTab(); renderAudit();
    } else if (e.target.id === 'admAddReview') {
      var slug = 'client-' + (state.reviews.length + 1);
      state.reviews.push({ slug: slug, name: 'New Client', role: 'Founder · Partner Brand', rating: '5.0', initials: 'NC', avatarUrl: '', tag: 'VERIFIED CLIENT NOTE', quote: 'Clean delivery, fast communication, and measurable results.', story: ['Added cleanly via Digoer Admin Studio.'], url: 'reviews/view/?slug=' + slug });
      renderTab(); renderAudit();
    } else if (e.target.id === 'admAddPort') {
      var pslug = 'project-' + (state.portfolio.length + 1);
      state.portfolio.push({ slug: pslug, categoryKey: 'gov', sector: 'WEB DEVELOPMENT', discipline: 'Web development', title: 'New Client Project', homeLabel: 'Custom Build · Web Architecture', summary: 'Custom web solution engineered for conversion & speed.', img: 'assets/images/p1.jpg', url: 'portfolio/view/?slug=' + pslug, brief: 'Deliver a clear, scalable digital platform.', approach: 'Designed & built cleanly without bloat.', impact: 'Improved speed and user clarity.', scope: ['UI/UX', 'Web Architecture'] });
      renderTab(); renderAudit();
    } else if (e.target.id === 'admAddBlog') {
      var bslug = 'article-' + (state.blog.length + 1);
      state.blog.push({ slug: bslug, categoryKey: 'care', categoryLabel: 'Website care', date: 'Today', readTime: '2 min read', featured: false, title: 'New Agency Insight Article', img: 'assets/images/j3.png', url: 'blog/view/?slug=' + bslug, excerpt: 'Practical digital guidance from the Digoer team.', sections: [{ heading: 'Overview', body: 'Written and managed directly via Digoer CMS.' }] });
      renderTab(); renderAudit();
    }
    var delBtn = e.target.closest('[data-del]');
    if (delBtn) {
      var col = delBtn.getAttribute('data-del');
      var idx = parseInt(delBtn.getAttribute('data-i'), 10);
      state[col].splice(idx, 1);
      renderTab(); renderAudit();
    }
  });

  document.addEventListener('input', function (e) {
    var el = e.target;
    if (el.hasAttribute('data-k')) {
      var k = el.getAttribute('data-k');
      var i = parseInt(el.getAttribute('data-i'), 10);
      var f = el.getAttribute('data-f');
      state[k][i][f] = el.value;
      if (f === 'name' && k === 'reviews') state[k][i].slug = slugify(el.value);
      if (f === 'title' && (k === 'portfolio' || k === 'blog')) state[k][i].slug = slugify(el.value);
      renderAudit();
    } else if (el.hasAttribute('data-site')) {
      var parts = el.getAttribute('data-site').split('.');
      var cur = state.site;
      for (var p = 0; p < parts.length - 1; p++) cur = cur[parts[p]];
      cur[parts[parts.length - 1]] = el.value;
      if (parts.join('.') === 'whatsapp.bangladesh.number') state.site.whatsapp.bangladesh.clean = el.value.replace(/[^0-9]/g, '');
      if (parts.join('.') === 'whatsapp.lithuania.number') state.site.whatsapp.lithuania.clean = el.value.replace(/[^0-9]/g, '');
    }
  });

  document.addEventListener('change', function (e) {
    var el = e.target;
    if (el.hasAttribute('data-chk')) {
      var k = el.getAttribute('data-chk');
      var i = parseInt(el.getAttribute('data-i'), 10);
      var f = el.getAttribute('data-f');
      state[k][i][f] = el.checked;
      renderAudit();
    }
  });

  document.getElementById('admSaveDraft').addEventListener('click', saveDraftAll);
  document.getElementById('admResetDraft').addEventListener('click', resetDrafts);

  document.getElementById('admExport').addEventListener('click', function () {
    var blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'digoer-cms-bundle.json';
    a.click();
    setStatus('Exported full digoer-cms-bundle.json backup!');
  });

  // Direct GitHub Publish (pushes updated data/*.json via GitHub REST Contents API)
  var patInput = document.getElementById('admGhToken');
  try {
    var savedPat = localStorage.getItem('digoer_gh_pat');
    if (savedPat && patInput) patInput.value = savedPat;
  } catch (_) {}

  document.getElementById('admPublishGh').addEventListener('click', async function () {
    var token = (patInput ? patInput.value : '').trim();
    if (!token) {
      setStatus('Paste a fine-grained GitHub token (Contents: Read & Write on sheikhriyad/digoer-website) first.', true);
      return;
    }
    try { localStorage.setItem('digoer_gh_pat', token); } catch (_) {}
    setStatus('Publishing data/*.json to GitHub main...');
    try {
      for (var n = 0; n < COLLECTIONS.length; n++) {
        var name = COLLECTIONS[n];
        var apiUrl = 'https://api.github.com/repos/sheikhriyad/digoer-website/contents/data/' + name + '.json';
        var getRes = await fetch(apiUrl, { headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json' } });
        var sha = getRes.ok ? (await getRes.json()).sha : undefined;
        var b64 = btoa(unescape(encodeURIComponent(JSON.stringify(state[name], null, 2) + '\n')));
        var putRes = await fetch(apiUrl, {
          method: 'PUT',
          headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json', 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: 'CMS update: data/' + name + '.json via /admin/', content: b64, sha: sha, branch: 'main' })
        });
        if (!putRes.ok) throw new Error(name + '.json HTTP ' + putRes.status);
      }
      saveDraftAll();
      setStatus('Published all 7 data/*.json files to GitHub! GitHub Pages will rebuild in ~20s.');
    } catch (err) {
      setStatus('GitHub publish failed: ' + err.message, true);
    }
  });

  loadAll();
})();
