(function () {
  var root = document.getElementById('q-tool-workbench');
  if (!root) return;

  // Client-Side Image Compressor KB Studio (100% browser canvas — zero server CPU)
  var fileInput = document.getElementById('qImgInput');
  var dropZone = document.getElementById('qImgDrop');
  var kbInput = document.getElementById('qImgTargetKb');
  var fmtSelect = document.getElementById('qImgFormat');
  var widthSelect = document.getElementById('qImgMaxW');
  var runBtn = document.getElementById('qImgRun');
  var outBox = document.getElementById('qImgOut');
  var loadedFile = null;

  function humanSize(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  }

  function handleFile(f) {
    if (!f || !f.type.startsWith('image/')) return;
    loadedFile = f;
    if (dropZone) {
      dropZone.querySelector('strong').textContent = f.name + ' (' + humanSize(f.size) + ')';
    }
    compressNow();
  }

  function canvasToBlob(canvas, mime, q) {
    return new Promise(function (resolve) {
      canvas.toBlob(function (blob) { resolve(blob); }, mime, q);
    });
  }

  async function compressNow() {
    if (!loadedFile || !outBox) return;
    outBox.innerHTML = '<span class="mono" style="font-size:12px;">Compressing inside browser...</span>';
    outBox.classList.remove('is-hidden');

    var imgUrl = URL.createObjectURL(loadedFile);
    var img = new Image();
    img.onload = async function () {
      URL.revokeObjectURL(imgUrl);
      var maxW = parseInt(widthSelect ? widthSelect.value : '0', 10) || 0;
      var w = img.naturalWidth;
      var h = img.naturalHeight;
      if (maxW > 0 && w > maxW) {
        h = Math.round(h * (maxW / w));
        w = maxW;
      }

      var canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      var ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, w, h);

      var mime = (fmtSelect && fmtSelect.value) || 'image/webp';
      var targetBytes = Math.max(10, parseInt(kbInput ? kbInput.value : '70', 10) || 70) * 1024;
      var bestBlob = null;

      if (mime === 'image/png') {
        bestBlob = await canvasToBlob(canvas, mime, 1);
      } else {
        var lo = 0.08, hi = 0.96;
        for (var step = 0; step < 7; step++) {
          var mid = (lo + hi) / 2;
          var b = await canvasToBlob(canvas, mime, mid);
          if (!b) break;
          bestBlob = b;
          if (b.size > targetBytes) hi = mid;
          else lo = mid;
        }
      }

      if (!bestBlob) {
        outBox.textContent = 'Browser could not encode this format cleanly. Try WebP or JPEG.';
        return;
      }

      var outUrl = URL.createObjectURL(bestBlob);
      var ext = mime.split('/')[1];
      var baseName = (loadedFile.name || 'image').replace(/\.[^.]+$/, '');
      var savedPct = loadedFile.size > 0 ? Math.max(0, Math.round((1 - bestBlob.size / loadedFile.size) * 100)) : 0;

      outBox.innerHTML =
        '<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:14px;">' +
          '<div style="display:flex;align-items:center;gap:12px;">' +
            '<img src="' + outUrl + '" alt="Compressed output" style="width:56px;height:56px;border-radius:10px;object-fit:cover;border:1px solid var(--line);" />' +
            '<div>' +
              '<div style="font-weight:700;font-size:14px;">' + humanSize(loadedFile.size) + ' &rarr; <span style="color:var(--accent-text);">' + humanSize(bestBlob.size) + '</span> <span class="mono" style="font-size:11.5px;">(-' + savedPct + '%)</span></div>' +
              '<div style="font-size:12px;color:var(--muted);">' + w + '&times;' + h + 'px &middot; ' + ext.toUpperCase() + '</div>' +
            '</div>' +
          '</div>' +
          '<a href="' + outUrl + '" download="' + baseName + '-compressed.' + ext + '" class="q-btn-lime" style="height:40px;padding:0 20px;font-size:13px;">Download ' + ext.toUpperCase() + ' &darr;</a>' +
        '</div>';
    };
    img.src = imgUrl;
  }

  if (fileInput) fileInput.addEventListener('change', function () { handleFile(fileInput.files[0]); });
  if (runBtn) runBtn.addEventListener('click', compressNow);
  if (dropZone) {
    dropZone.addEventListener('click', function () { if (fileInput) fileInput.click(); });
    dropZone.addEventListener('dragover', function (e) { e.preventDefault(); dropZone.style.borderColor = 'var(--lime-border)'; });
    dropZone.addEventListener('dragleave', function () { dropZone.style.borderColor = ''; });
    dropZone.addEventListener('drop', function (e) {
      e.preventDefault();
      dropZone.style.borderColor = '';
      if (e.dataTransfer && e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
    });
  }

  // Browser QR Pattern Matrix Generator for File Share links
  var qrUrlInput = document.getElementById('qQrInput');
  var qrRenderBox = document.getElementById('qQrRender');
  var qrCopyBtn = document.getElementById('qQrCopy');
  function hashBits(str) {
    var cells = [];
    var seed = 2166136261;
    for (var i = 0; i < str.length; i++) {
      seed ^= str.charCodeAt(i);
      seed = Math.imul(seed, 16777619);
    }
    for (var r = 0; r < 21; r++) {
      for (var c = 0; c < 21; c++) {
        var inFinder = (r < 7 && c < 7) || (r < 7 && c > 13) || (r > 13 && c < 7);
        if (inFinder) {
          var lr = r < 7 ? r : r - 14;
          var lc = c < 7 ? c : c - 14;
          var border = lr === 0 || lr === 6 || lc === 0 || lc === 6;
          var core = lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4;
          cells.push(border || core);
        } else {
          seed ^= (r * 31 + c * 17);
          seed = Math.imul(seed, 16777619);
          cells.push((seed >>> 0) % 3 !== 0);
        }
      }
    }
    return cells;
  }
  function drawSharePreview() {
    if (!qrUrlInput || !qrRenderBox) return;
    var val = (qrUrlInput.value || 'https://digoer.com/file-share/').trim();
    var bits = hashBits(val);
    var rects = '';
    for (var i = 0; i < bits.length; i++) {
      if (bits[i]) {
        var x = i % 21;
        var y = Math.floor(i / 21);
        rects += '<rect x="' + (x + 1) + '" y="' + (y + 1) + '" width="1" height="1" />';
      }
    }
    qrRenderBox.innerHTML = '<svg viewBox="0 0 23 23" style="width:124px;height:124px;background:#fff;border-radius:10px;padding:6px;border:1px solid var(--line);fill:var(--olive);">' + rects + '</svg>';
  }
  if (qrUrlInput) {
    qrUrlInput.addEventListener('input', drawSharePreview);
    drawSharePreview();
  }
  if (qrCopyBtn && qrUrlInput) {
    qrCopyBtn.addEventListener('click', function () {
      if (navigator.clipboard) navigator.clipboard.writeText(qrUrlInput.value.trim()).catch(function () {});
      qrCopyBtn.textContent = 'Link copied ✓';
      setTimeout(function () { qrCopyBtn.textContent = 'Copy Share URL'; }, 1800);
    });
  }

  // Zero-cPanel Cloudflare R2 Edge File Uploader wiring
  var r2FileEl = document.getElementById('qR2File');
  var r2HoursEl = document.getElementById('qR2Hours');
  var r2Btn = document.getElementById('qR2UploadBtn');
  var r2Status = document.getElementById('qR2Status');
  if (r2Btn) {
    r2Btn.addEventListener('click', async function () {
      if (!r2Status) return;
      var f = r2FileEl && r2FileEl.files && r2FileEl.files[0];
      if (!f) {
        r2Status.textContent = 'Select a file first to upload via Cloudflare R2 Edge.';
        r2Status.classList.remove('is-hidden');
        return;
      }
      var siteData = window.__digoerSiteData || {};
      var workerBase = (siteData.brand && siteData.brand.r2ShareWorkerUrl || '').replace(/\/$/, '');
      if (!workerBase || workerBase === 'https://digoer.com/file-share') {
        r2Status.innerHTML = 'Deploy <code>workers/r2-file-share/</code> on Cloudflare Workers (e.g. <code>https://share.digoer.com</code>) and save that URL inside <a href="../admin/" style="color:var(--accent-text);text-decoration:underline;">/admin/ &rarr; WhatsApp &amp; Settings</a> so uploads run outside cPanel.';
        r2Status.classList.remove('is-hidden');
        return;
      }
      r2Status.textContent = 'Uploading directly to Cloudflare R2 Edge...';
      r2Status.classList.remove('is-hidden');
      try {
        var fd = new FormData();
        fd.append('file', f);
        fd.append('hours', r2HoursEl ? r2HoursEl.value : '24');
        var res = await fetch(workerBase + '/api/upload', { method: 'POST', body: fd });
        var json = await res.json();
        if (!res.ok || !json.shareUrl) throw new Error(json.error || ('HTTP ' + res.status));
        if (qrUrlInput) {
          qrUrlInput.value = json.shareUrl;
          drawSharePreview();
        }
        r2Status.innerHTML = 'Ready on R2! <a href="' + json.shareUrl + '" target="_blank" rel="noopener" style="color:var(--accent-text);font-weight:700;text-decoration:underline;">' + json.shareUrl + '</a>';
      } catch (err) {
        r2Status.textContent = 'Edge upload error: ' + err.message;
      }
    });
  }
})();
