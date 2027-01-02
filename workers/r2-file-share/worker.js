/**
 * Digoer Zero-cPanel Edge Worker:
 * 1. Direct Cloudflare R2 File Upload & Auto-Expiring Share Links (POST /api/upload, GET /d/:id)
 * 2. Contact / Brief Relay Webhook (POST /api/enquiry)
 * Runs completely on Cloudflare Edge + R2 so cPanel CPU, RAM, disk, and bandwidth are untouched.
 */

const ALLOWED_ORIGINS = new Set([
  'https://digoer.com',
  'https://www.digoer.com',
  'https://sheikhriyad.github.io'
]);

function corsHeaders(request) {
  const origin = request.headers.get('Origin') || '';
  const allowOrigin = ALLOWED_ORIGINS.has(origin) ? origin : 'https://digoer.com';
  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Vary': 'Origin'
  };
}

function makeId(len = 8) {
  const chars = 'abcdefghijkmnpqrstuvwxyz23456789';
  const bytes = crypto.getRandomValues(new Uint8Array(len));
  return Array.from(bytes, (b) => chars[b % chars.length]).join('');
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const cors = corsHeaders(request);

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: cors });
    }

    // 1. Direct Browser Upload -> Cloudflare R2
    if (url.pathname === '/api/upload' && request.method === 'POST') {
      if (!env.DIGOER_R2) {
        return Response.json({ error: 'R2 binding DIGOER_R2 not configured.' }, { status: 500, headers: cors });
      }
      const form = await request.formData();
      const file = form.get('file');
      if (!file || typeof file === 'string') {
        return Response.json({ error: 'No file selected.' }, { status: 400, headers: cors });
      }

      const maxBytes = 100 * 1024 * 1024; // 100 MB safety cap
      if (file.size > maxBytes) {
        return Response.json({ error: 'File exceeds 100 MB limit.' }, { status: 413, headers: cors });
      }

      const hours = Math.min(168, Math.max(1, parseInt(form.get('hours') || '24', 10) || 24));
      const expiresAt = Date.now() + hours * 3600 * 1000;
      const shareId = makeId(8);
      const safeName = (file.name || 'shared-file').replace(/[^a-zA-Z0-9._-]/g, '_');
      const key = `shares/${shareId}/${safeName}`;

      await env.DIGOER_R2.put(key, file.stream(), {
        httpMetadata: {
          contentType: file.type || 'application/octet-stream',
          contentDisposition: `attachment; filename="${safeName}"`
        },
        customMetadata: {
          originalName: safeName,
          expiresAt: String(expiresAt)
        }
      });

      return Response.json({
        ok: true,
        shareId,
        fileName: safeName,
        size: file.size,
        expiresAt,
        shareUrl: `${url.origin}/d/${shareId}`
      }, { headers: cors });
    }

    // 2. Direct Cloudflare R2 Download + Expiry Enforcement
    if (url.pathname.startsWith('/d/') && request.method === 'GET') {
      const shareId = url.pathname.replace(/^\/d\//, '').split('/')[0].replace(/[^a-z0-9]/gi, '');
      if (!shareId || !env.DIGOER_R2) {
        return new Response('Share link not found.', { status: 404 });
      }

      const listed = await env.DIGOER_R2.list({ prefix: `shares/${shareId}/`, limit: 1 });
      if (!listed.objects.length) {
        return new Response('This link does not exist or has expired.', { status: 404 });
      }

      const objKey = listed.objects[0].key;
      const obj = await env.DIGOER_R2.get(objKey);
      if (!obj) {
        return new Response('File not found.', { status: 404 });
      }

      const exp = Number(obj.customMetadata?.expiresAt || 0);
      if (exp && Date.now() > exp) {
        await env.DIGOER_R2.delete(objKey);
        return new Response('This temporary share link has expired and was deleted.', { status: 410 });
      }

      const headers = new Headers();
      obj.writeHttpMetadata(headers);
      headers.set('etag', obj.httpEtag);
      headers.set('Cache-Control', 'private, no-store');
      return new Response(obj.body, { headers });
    }

    // 3. Zero-cPanel Project Enquiry Webhook Relay (forwards to optional WEBHOOK_URL env var)
    if (url.pathname === '/api/enquiry' && request.method === 'POST') {
      const data = await request.json().catch(() => ({}));
      if (env.FORWARD_WEBHOOK_URL) {
        await fetch(env.FORWARD_WEBHOOK_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ source: 'digoer.com', submittedAt: new Date().toISOString(), ...data })
        });
      }
      return Response.json({ ok: true, message: 'Enquiry received cleanly on Cloudflare Edge.' }, { headers: cors });
    }

    return Response.json({ service: 'Digoer Cloudflare Edge Utility', status: 'ready' }, { headers: cors });
  }
};
