(function () {
  var assets = window.DIGOER_ASSETS || {};
  document.querySelectorAll('[data-img]').forEach(function (el) {
    var key = el.getAttribute('data-img');
    if (assets[key]) el.src = assets[key];
  });

  // Partner Logos Carousel (01 / 09)
  var pTrack = document.getElementById('partnerTrack');
  var pCounter = document.getElementById('brandCounter');
  var brands = assets.brands || [];
  if (pTrack && brands.length) {
    var bIdx = 0, bAuto = true, bHover = false;
    pTrack.innerHTML = brands.map(function (b) {
      return '<div class="kn-card"><div class="kn-avatar"><img src="' + b.img + '" alt="' + b.name + '" /></div><span>' + b.name + '</span></div>';
    }).join('');
    function syncBrands() {
      var vis = window.innerWidth < 640 ? 2 : 5;
      var max = Math.max(0, brands.length - vis);
      bIdx = bIdx > max ? 0 : (bIdx < 0 ? max : bIdx);
      pTrack.style.transform = 'translateX(-' + (bIdx * 188) + 'px)';
      if (pCounter) pCounter.textContent = String(bIdx + 1).padStart(2, '0') + ' / ' + String(brands.length).padStart(2, '0');
    }
    var prev = document.getElementById('brandPrev');
    var next = document.getElementById('brandNext');
    var autoBtn = document.getElementById('brandAutoBtn');
    var vp = document.getElementById('partnerViewport');
    if (prev) prev.addEventListener('click', function () { bIdx--; syncBrands(); });
    if (next) next.addEventListener('click', function () { bIdx++; syncBrands(); });
    if (autoBtn) autoBtn.addEventListener('click', function () { bAuto = !bAuto; autoBtn.innerHTML = bAuto ? '&#10074;&#10074; Auto' : '&#9654; Play'; });
    if (vp) {
      vp.addEventListener('mouseenter', function () { bHover = true; });
      vp.addEventListener('mouseleave', function () { bHover = false; });
    }
    setInterval(function () { if (bAuto && !bHover) { bIdx++; syncBrands(); } }, 2600);
    window.addEventListener('resize', syncBrands);
    syncBrands();
  }

  // Hero 3D Tilt
  var hStage = document.getElementById('heroStage');
  var hTilt = document.getElementById('heroTilt');
  if (hStage && hTilt) {
    hStage.addEventListener('mousemove', function (e) {
      var r = hStage.getBoundingClientRect();
      var dx = ((e.clientX - r.left) / r.width - 0.5) * 14;
      var dy = ((e.clientY - r.top) / r.height - 0.5) * -14;
      hTilt.style.transform = 'rotateX(' + dy.toFixed(2) + 'deg) rotateY(' + dx.toFixed(2) + 'deg)';
    });
    hStage.addEventListener('mouseleave', function () { hTilt.style.transform = 'rotateX(0deg) rotateY(0deg)'; });
  }

  // Working Process Active Highlighter
  var procGrid = document.getElementById('procGrid');
  if (procGrid) {
    var procCards = Array.from(procGrid.querySelectorAll('.clean-box'));
    var procStatus = document.getElementById('procStatus');
    var pStep = 0, procPaused = false;
    function setProc(idx) {
      pStep = idx % procCards.length;
      procCards.forEach(function (c, i) { c.classList.toggle('is-lit', i === pStep); });
      if (procStatus) procStatus.textContent = 'Active Stage: 0' + (pStep + 1) + ' / 0' + procCards.length;
    }
    procCards.forEach(function (c, i) {
      c.addEventListener('click', function () { procPaused = true; setProc(i); });
      c.addEventListener('mouseenter', function () { setProc(i); });
    });
    setInterval(function () { if (!procPaused) setProc(pStep + 1); }, 2800);
  }

  // Services Seg Filter
  document.querySelectorAll('#srvSeg button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.querySelectorAll('#srvSeg button').forEach(function (x) { x.classList.remove('is-active'); });
      btn.classList.add('is-active');
      var f = btn.getAttribute('data-sf');
      document.querySelectorAll('#srvList .lrow').forEach(function (row) {
        row.style.display = (f === 'all' || row.getAttribute('data-scat') === f) ? '' : 'none';
      });
    });
  });

  // Portfolio Filter (/portfolio/)
  document.querySelectorAll('#portSeg button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.querySelectorAll('#portSeg button').forEach(function (x) { x.classList.remove('is-active'); });
      btn.classList.add('is-active');
      var f = btn.getAttribute('data-pf');
      document.querySelectorAll('#portDoors .door').forEach(function (d) {
        d.style.display = (f === 'all' || d.getAttribute('data-pcat') === f) ? '' : 'none';
      });
    });
  });

  // Blog Category + Search Filter (/blog/)
  var bSearch = document.getElementById('blogSearch');
  var activeCat = 'all';
  function filterBlog() {
    var q = bSearch ? bSearch.value.trim().toLowerCase() : '';
    var cards = document.querySelectorAll('#blogArticles .tile');
    var shown = 0;
    cards.forEach(function (c) {
      var catOk = activeCat === 'all' || c.getAttribute('data-bcat') === activeCat;
      var txtOk = !q || c.textContent.toLowerCase().indexOf(q) !== -1;
      var show = catOk && txtOk;
      c.style.display = show ? '' : 'none';
      if (show) shown++;
    });
    var cnt = document.getElementById('blogCount');
    if (cnt) cnt.textContent = shown + (shown === 1 ? ' article' : ' articles');
  }
  if (bSearch) bSearch.addEventListener('input', filterBlog);
  document.querySelectorAll('#blogCats button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.querySelectorAll('#blogCats button').forEach(function (x) { x.classList.remove('is-active'); });
      btn.classList.add('is-active');
      activeCat = btn.getAttribute('data-bf');
      filterBlog();
    });
  });

  // FAQ Accordion (/services/)
  document.querySelectorAll('.faq-q').forEach(function (qBtn) {
    qBtn.addEventListener('click', function () {
      var item = qBtn.closest('.faq-item');
      var open = item.classList.toggle('is-open');
      var ic = qBtn.querySelector('.faq-icon');
      if (ic) ic.textContent = open ? '–' : '+';
    });
  });

  // Chip Selectors & Forms
  document.querySelectorAll('.chip-select').forEach(function (wrap) {
    wrap.querySelectorAll('.chip-opt').forEach(function (c) {
      c.addEventListener('click', function () {
        wrap.querySelectorAll('.chip-opt').forEach(function (x) { x.classList.remove('is-active'); });
        c.classList.add('is-active');
      });
    });
  });
  document.querySelectorAll('form[data-demo-form]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var fb = f.querySelector('.form-feedback');
      if (fb) {
        fb.textContent = fb.getAttribute('data-msg') || 'Enquiry captured! Routes to hello@digoer.com on live digoer.com.';
        fb.classList.remove('is-hidden');
      }
    });
  });

  // Scroll Fill + Staggered Reveal
  var fill = document.getElementById('scrollFill');
  function updateScroll() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (fill) fill.style.width = (max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0).toFixed(1) + '%';
  }
  window.addEventListener('scroll', function () { requestAnimationFrame(updateScroll); }, { passive: true });
  updateScroll();

  var obs = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) e.target.classList.add('is-in'); });
  }, { threshold: 0.08 });
  document.querySelectorAll('.reveal').forEach(function (el) { obs.observe(el); });
})();
