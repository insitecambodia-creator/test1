// Sends the short "instant health quote" form (EN + FR) to n8n, which
// appends a row to the "Front Form - 2" tab of the "Health Insurance Web
// Requests" sheet, the same tab the WordPress form (WPForms 5400) fills.
// The existing estimate email runs from that tab, so the new rows must look
// like the WordPress ones: DoB as M/D/YYYY, age in whole years, and "from"
// holding the referrer. Workflow to import: project files
// n8n/AGC-instant-health-quote-to-sheet.json.
//
// Sent urlencoded with mode "no-cors" (no CORS preflight); n8n parses it
// into $json.body.
export const INSTANT_QUOTE_WEBHOOK_URL =
  'https://n8n.srv873866.hstgr.cloud/webhook/agc-instant-health-quote';

function val(form, name) {
  const el = form.elements.namedItem(name);
  return el && 'value' in el ? String(el.value).trim() : '';
}

// Returns {d, m, y}, '' if incomplete, or null if the date doesn't exist
// (e.g. 31 February) or is in the future.
function dateOfBirth(form) {
  const d = Number(val(form, 'dobDay'));
  const m = Number(val(form, 'dobMonth'));
  const y = Number(val(form, 'dobYear'));
  if (!d || !m || !y) return '';
  const date = new Date(Date.UTC(y, m - 1, d));
  if (date.getUTCMonth() !== m - 1 || date > new Date()) return null;
  return { d: d, m: m, y: y };
}

function ageOn(dob, today) {
  let age = today.getFullYear() - dob.y;
  const beforeBirthday =
    today.getMonth() + 1 < dob.m ||
    (today.getMonth() + 1 === dob.m && today.getDate() < dob.d);
  return beforeBirthday ? age - 1 : age;
}

export function buildInstantQuotePayload(form, lang) {
  const dob = dateOfBirth(form);
  return {
    firstName: val(form, 'firstName'),
    lastName: val(form, 'lastName'),
    email: val(form, 'email'),
    phone: val(form, 'phone'),
    dob: dob ? dob.m + '/' + dob.d + '/' + dob.y : '',
    age: dob ? String(ageOn(dob, new Date())) : '',
    // Like WordPress's {url_referer}: where the visitor came from.
    from: document.referrer || '',
    page: window.location.origin + window.location.pathname,
    language: lang === 'fr' ? 'FR' : 'EN',
  };
}

// Fire and forget: the thank-you shows at once instead of waiting for n8n
// to answer (it can take many seconds). sendBeacon queues the request in the
// browser, which delivers it even if the visitor leaves the page; a
// urlencoded body needs no CORS preflight. Older browsers fall back to a
// keepalive fetch that is not awaited. With no-cors the response was opaque
// anyway, so nothing is lost by not waiting: check n8n's Executions list.
function send(payload) {
  const body = new URLSearchParams(payload);
  try {
    if (navigator.sendBeacon && navigator.sendBeacon(INSTANT_QUOTE_WEBHOOK_URL, body)) return;
  } catch (e) { /* fall through */ }
  fetch(INSTANT_QUOTE_WEBHOOK_URL, {
    method: 'POST',
    mode: 'no-cors',
    keepalive: true,
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body,
  }).catch(function () {});
}

function setStatus(el, text, kind) {
  el.textContent = text;
  el.className = 'form-status' + (kind ? ' ' + kind : '');
}

function wire(form) {
  const card = form.closest('.instant-quote-card');
  const thanks = card.querySelector('.instant-quote-thanks');
  const status = form.querySelector('.form-status');
  const button = form.querySelector('button[type="submit"]');
  const lang = form.dataset.lang === 'fr' ? 'fr' : 'en';

  form.addEventListener('submit', function (event) {
    event.preventDefault();

    let firstInvalid = null;
    form.querySelectorAll('[required]').forEach(function (el) {
      const bad = !el.checkValidity();
      el.setAttribute('aria-invalid', bad ? 'true' : 'false');
      if (bad && !firstInvalid) firstInvalid = el;
    });
    if (firstInvalid) {
      setStatus(status, form.dataset.msgRequired, 'error');
      firstInvalid.focus();
      return;
    }
    if (dateOfBirth(form) === null) {
      setStatus(status, form.dataset.msgInvalidDate, 'error');
      form.querySelector('[name="dobDay"]').focus();
      return;
    }

    button.disabled = true;
    button.textContent = form.dataset.msgSending;
    setStatus(status, '', '');

    send(buildInstantQuotePayload(form, lang));
    if (window.dataLayer) {
      window.dataLayer.push({ event: 'instant_health_quote_submit', language: lang });
    }

    const first = val(form, 'firstName');
    thanks.querySelector('.iq-thanks-title').textContent =
      form.dataset.thanksTitle.replace('{name}', first ? ', ' + first : '');
    // Pre-fill the family questionnaire with the contact details.
    const link = thanks.querySelector('.iq-family-link');
    const params = new URLSearchParams();
    ['firstName', 'lastName', 'email', 'phone'].forEach(function (k) {
      const v = val(form, k);
      if (v) params.set(k, v);
    });
    link.href = link.dataset.baseHref + (params.toString() ? '?' + params : '');
    form.hidden = true;
    thanks.hidden = false;
    thanks.focus();
  });
}

export function initInstantQuoteForms() {
  document.querySelectorAll('form.instant-quote-form').forEach(wire);
}
