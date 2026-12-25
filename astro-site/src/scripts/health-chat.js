// Instant health quote chat (markup and texts: components/HealthChat.astro).
//
// Steps: date of birth, contact details, prices. Nothing is sent before the
// contact details are complete; /api/health-chat (worker/index.js) then saves
// the lead through the same n8n workflow as the instant quote form and
// returns the prices. Once sent, answers can't be changed any more: each send
// is a new lead and a new email. "Start again" begins a new request.
import { ageOn } from './instant-quote-submit.js';

const ENDPOINT = '/api/health-chat';
const TIMEOUT_MS = 40000;
// Same limits as the n8n workflow: others get no automatic estimate.
const MIN_AGE = 18;
const MAX_AGE = 64;
const PLANS = [['acs', 'ACS Platinum'], ['april', 'APRIL Basic'], ['luma', 'LUMA Hospital']];

function el(tag, props, ...children) {
  const node = document.createElement(tag);
  Object.entries(props || {}).forEach(function ([key, value]) {
    if (key.includes('-') || key === 'for') node.setAttribute(key, value);
    else node[key] = value;
  });
  node.append(...children);
  return node;
}

function isRealDate(dob) {
  if (!dob.d || !dob.m || !dob.y) return false;
  const date = new Date(dob.y, dob.m - 1, dob.d);
  return date.getMonth() === dob.m - 1 && date <= new Date();
}

function numbers(from, to) {
  const step = from < to ? 1 : -1;
  return Array.from({ length: Math.abs(to - from) + 1 }, function (_, i) { return from + i * step; });
}

function track(event, details) {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push(Object.assign({ event: event }, details));
}

export function initHealthChat() {
  const root = document.getElementById('health-chat');
  if (!root) return;

  const t = JSON.parse(root.dataset.t);
  const lang = root.dataset.lang;
  const panel = root.querySelector('.hc-panel');
  const log = root.querySelector('.hc-log');
  const ask = root.querySelector('.hc-ask');
  const bubble = root.querySelector('.hc-bubble');
  const teaser = root.querySelector('.hc-teaser');

  function fresh() {
    return { step: 'dob', dob: { d: '', m: '', y: '' }, contact: {}, prices: null, advisor: false, error: '' };
  }
  let state = fresh();
  let opener = bubble;

  const named = function (text) { return text.replace('{name}', function () { return state.contact.firstName; }); };
  const money = function (n) {
    return lang === 'fr' ? n.toLocaleString('fr-FR') + '\u00a0$' : '$' + n.toLocaleString('en-US');
  };

  function bot(text) {
    const p = el('p', { className: 'hc-bot', textContent: text });
    log.append(p);
    return p;
  }

  function user(text, step) {
    const row = el('div', { className: 'hc-me' });
    if (step) {
      row.append(el('button', {
        type: 'button', textContent: t.change, 'aria-label': t.change + ' ' + text,
        onclick: function () { state.step = step; state.error = ''; render(); },
      }));
    }
    row.append(el('p', { className: 'hc-user', textContent: text }));
    log.append(row);
    return row;
  }

  function showErrors(message, ids) {
    ask.querySelector('.hc-error').textContent = message;
    ids.forEach(function (id) { document.getElementById(id).setAttribute('aria-invalid', 'true'); });
    if (ids.length) document.getElementById(ids[0]).focus();
  }

  const errorLine = function () { return el('p', { className: 'hc-error', role: 'alert', textContent: state.error }); };
  const submitButton = function (text) { return el('button', { type: 'submit', className: 'hc-btn hc-btn-main', textContent: text }); };

  function askDob() {
    const select = function (key, label, options) {
      const field = el('select', { id: 'hc-' + key, autocomplete: { d: 'bday-day', m: 'bday-month', y: 'bday-year' }[key] },
        el('option', { value: '', textContent: '' }),
        ...options.map(function ([value, text]) { return el('option', { value: value, textContent: text }); }));
      field.value = state.dob[key];
      field.addEventListener('change', function () {
        state.dob[key] = Number(field.value) || '';
        // The date is wrong or right as a whole.
        ask.querySelectorAll('select').forEach(function (other) { other.removeAttribute('aria-invalid'); });
        ask.querySelector('.hc-error').textContent = '';
      });
      return el('label', {}, label, field);
    };
    const same = function (n) { return [n, n]; };
    ask.append(
      el('div', { className: 'hc-row hc-row-dob' },
        select('d', t.day, numbers(1, 31).map(same)),
        select('m', t.month, t.months.map(function (name, i) { return [i + 1, name]; })),
        select('y', t.year, numbers(new Date().getFullYear(), 1920).map(same))),
      errorLine(),
      submitButton(t.next));
    ask.onsubmit = function (event) {
      event.preventDefault();
      if (!isRealDate(state.dob)) return showErrors(t.badDob, ['hc-d', 'hc-m', 'hc-y']);
      state.step = 'contact';
      render();
    };
  }

  function askContact() {
    const input = function (key, type, autocomplete) {
      const field = el('input', { id: 'hc-' + key, type: type, autocomplete: autocomplete, value: state.contact[key] || '' });
      field.addEventListener('input', function () {
        state.contact[key] = field.value;
        field.removeAttribute('aria-invalid');
      });
      return el('label', {}, t[key], field);
    };
    ask.append(
      el('div', { className: 'hc-row' }, input('firstName', 'text', 'given-name'), input('lastName', 'text', 'family-name')),
      el('div', { className: 'hc-row' }, input('email', 'email', 'email'), input('phone', 'tel', 'tel')),
      errorLine(),
      submitButton(t.show),
      el('p', { className: 'hc-note', textContent: t.privacy }));
    ask.onsubmit = function (event) {
      event.preventDefault();
      const c = state.contact;
      ['firstName', 'lastName', 'email', 'phone'].forEach(function (key) {
        c[key] = document.getElementById('hc-' + key).value.trim();
      });
      const bad = [];
      if (!c.firstName) bad.push('hc-firstName');
      if (!/^\S+@\S+\.\S+$/.test(c.email)) bad.push('hc-email');
      if (c.phone.replace(/\D/g, '').length < 6) bad.push('hc-phone');
      if (bad.length) return showErrors(t.badContact, bad);
      send();
    };
  }

  function send() {
    const request = state;
    const page = window.location.origin + window.location.pathname;
    request.step = 'sending';
    request.error = '';
    render();
    fetch(ENDPOINT, {
      method: 'POST',
      keepalive: true,
      signal: AbortSignal.timeout(TIMEOUT_MS),
      body: new URLSearchParams({
        firstName: request.contact.firstName,
        lastName: request.contact.lastName,
        email: request.contact.email,
        phone: request.contact.phone,
        dob: request.dob.m + '/' + request.dob.d + '/' + request.dob.y,
        age: String(ageOn(request.dob, new Date())),
        // Tells chat leads apart from form leads in the sheet's "from" column.
        from: 'Health chat, ' + page,
        page: page,
        language: lang === 'fr' ? 'FR' : 'EN',
      }),
    }).then(function (res) {
      if (!res.ok) throw new Error('Request failed: ' + res.status);
      return res.json();
    }).then(function (data) {
      request.prices = data.prices;
      request.step = 'done';
      // Same conversion events as the instant quote form's thank-you page.
      track('form_confirmed', { form_origin: 'instant-health-chat', language: lang });
      track('instant_health_quote_submit', { language: lang });
    }).catch(function () {
      request.step = 'contact';
      request.error = t.failed;
    }).then(function () {
      if (state === request) render();
    });
  }

  // Returns the message to scroll to.
  function showResult() {
    const age = ageOn(state.dob, new Date());
    let first;
    if (age < MIN_AGE || age > MAX_AGE) {
      first = bot(named(t.review));
    } else if (!state.prices) {
      first = bot(named(t.byEmail));
    } else {
      first = bot(named(t.result));
      PLANS.forEach(function ([key, name]) {
        log.append(el('div', { className: 'hc-plan' },
          el('p', { className: 'hc-plan-name', textContent: name }),
          el('p', { className: 'hc-plan-price' }, money(state.prices[key]), el('small', { textContent: t.perYear }))));
      });
      bot(t.indicative);
    }
    bot(t.what);
    if (state.advisor) {
      first = user(t.advisor);
      bot(t.advisorText);
    }

    // The full questionnaire also covers partners and children.
    const params = new URLSearchParams();
    ['firstName', 'lastName', 'email', 'phone'].forEach(function (key) {
      if (state.contact[key]) params.set(key, state.contact[key]);
    });
    const href = root.dataset.formHref + '?' + params;
    const options = el('div', { className: 'hc-options' },
      el('a', { className: 'hc-btn hc-btn-main', href: href, textContent: t.full }));
    if (state.advisor) {
      options.append(el('a', { className: 'hc-btn', href: 'https://t.me/AGCambodia', target: '_blank', rel: 'noopener', textContent: t.telegram }));
    } else {
      options.append(el('button', {
        type: 'button', className: 'hc-btn', textContent: t.advisor,
        onclick: function () { state.advisor = true; render(); },
      }));
    }
    options.append(el('a', { className: 'hc-btn', href: href, textContent: t.family }));
    ask.append(options);
    return first;
  }

  function render() {
    const answered = state.step !== 'dob';
    const sent = state.step === 'sending' || state.step === 'done';
    let target = null;
    log.replaceChildren();
    ask.replaceChildren();
    ask.onsubmit = function (event) { event.preventDefault(); };
    root.querySelector('.hc-restart').hidden = state.step === 'sending';

    bot(t.hello);
    bot(t.askDob);
    if (answered) {
      user(state.dob.d + ' ' + t.months[state.dob.m - 1] + ' ' + state.dob.y, sent ? '' : 'dob');
      bot(t.askContact);
    }
    if (sent) {
      const c = state.contact;
      user([(c.firstName + ' ' + c.lastName).trim(), c.email, c.phone].join(', '));
    }
    if (state.step === 'dob') askDob();
    else if (state.step === 'contact') askContact();
    else if (state.step === 'sending') bot(t.waiting);
    else target = showResult();

    if (panel.hidden) return;
    log.scrollTop = target ? target.offsetTop - log.offsetTop - 12 : log.scrollHeight;
    const field = sent ? log : ask.querySelector('select, input');
    field.focus({ preventScroll: true });
  }

  function toggle(open) {
    panel.hidden = !open;
    teaser.hidden = open;
    root.classList.toggle('is-open', open);
    document.documentElement.classList.toggle('hc-lock', open);
    bubble.setAttribute('aria-expanded', String(open));
    bubble.setAttribute('aria-label', open ? bubble.dataset.close : bubble.dataset.open);
    if (open) {
      render();
      track('health_chat_open', { language: lang });
    } else {
      (opener.hidden ? bubble : opener).focus({ preventScroll: true });
    }
  }

  bubble.addEventListener('click', function () { opener = bubble; toggle(panel.hidden); });
  teaser.addEventListener('click', function () { opener = teaser; toggle(true); });
  root.querySelector('.hc-close').addEventListener('click', function () { toggle(false); });
  root.querySelector('.hc-restart').addEventListener('click', function () { state = fresh(); render(); });
  panel.addEventListener('keydown', function (event) { if (event.key === 'Escape') toggle(false); });
  root.hidden = false;
}
