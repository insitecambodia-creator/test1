// Passes form submissions on to n8n, so visitors' browsers only ever talk to
// this site. Some connections reach n8n's server slowly or not at all, and
// requests sent straight from the browser were lost that way.
//
// Everything outside /api/ is served as a static file without running this
// code (see run_worker_first in wrangler.toml).
const N8N_WEBHOOKS = 'https://n8n.srv873866.hstgr.cloud/webhook/';

const FORMS = {
  '/api/forms/quote': 'quote-request',
  '/api/forms/vehicle': 'agc-vehicle-quote',
  '/api/forms/instant-health-quote': 'agc-instant-health-quote',
  '/api/forms/health-questionnaire': 'bbf6bb42-9b7e-4bed-b537-a66d77798666',
};

// One n8n workflow that emails a copy of every request to the backup inbox,
// so a lead survives even if its own workflow is off or fails.
const BACKUP_WEBHOOK = 'agc-form-backup';

const MAX_BODY_BYTES = 100000;
const TIMEOUT_MS = 25000;

function reply(status, ok) {
  return Response.json({ ok }, { status, headers: { 'Cache-Control': 'no-store' } });
}

async function forward(url, contentType, body) {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': contentType },
        body,
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (res.ok) return true;
      console.error('n8n refused a form', url, res.status);
      return false;
    } catch (err) {
      // Not retried after a timeout: n8n may have the request already, and a
      // second one would create a duplicate lead.
      console.error('n8n unreachable', url, err.name, 'attempt', attempt);
      if (err.name === 'TimeoutError' || attempt === 2) return false;
    }
  }
}

export default {
  async fetch(request, env, ctx) {
    const { pathname } = new URL(request.url);
    const webhook = FORMS[pathname];
    if (!webhook) return env.ASSETS.fetch(request);
    if (request.method !== 'POST') return reply(405, false);

    const body = await request.arrayBuffer();
    if (body.byteLength === 0) return reply(400, false);
    if (body.byteLength > MAX_BODY_BYTES) return reply(413, false);

    const contentType = request.headers.get('Content-Type') || 'application/x-www-form-urlencoded';
    const base = env.N8N_WEBHOOKS || N8N_WEBHOOKS;
    const delivered = await forward(base + webhook, contentType, body);

    // Runs after the visitor has their answer, which it never affects.
    const query = new URLSearchParams({
      form: pathname.split('/').pop(),
      delivered: delivered ? 'yes' : 'no',
    });
    ctx.waitUntil(forward(base + BACKUP_WEBHOOK + '?' + query, contentType, body));

    return delivered ? reply(200, true) : reply(502, false);
  },
};
