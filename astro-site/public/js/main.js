(function () {
  // Forms post to this site, and worker/index.js passes them on to n8n.
  var QUOTE_FORM_WEBHOOK_URL = '/api/forms/quote';
  // Vehicle-tab requests go to their own workflow, which adds a row to the
  // "Auto insurance" tab of the "Health Insurance Web Requests" sheet and
  // alerts the team.
  var VEHICLE_QUOTE_WEBHOOK_URL = '/api/forms/vehicle';

  // Footer year
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Mobile nav toggle
  var toggle = document.getElementById('nav-toggle');
  var nav = document.getElementById('main-nav');
  var dropdowns = document.querySelectorAll('.nav-dropdown');

  function closeDropdowns() {
    dropdowns.forEach(function (dropdown) {
      dropdown.classList.remove('is-open');
      var trigger = dropdown.querySelector('.nav-dropdown-trigger');
      if (trigger) trigger.setAttribute('aria-expanded', 'false');
    });
  }

  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var isOpen = nav.classList.toggle('is-open');
      toggle.classList.toggle('is-active', isOpen);
      toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      if (!isOpen) closeDropdowns();
    });
    nav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        nav.classList.remove('is-open');
        toggle.classList.remove('is-active');
        toggle.setAttribute('aria-expanded', 'false');
        closeDropdowns();
      });
    });
  }

  // Nav dropdowns (desktop hover + click, mobile tap-to-expand)
  dropdowns.forEach(function (dropdown) {
    var trigger = dropdown.querySelector('.nav-dropdown-trigger');
    if (!trigger) return;
    trigger.addEventListener('click', function (e) {
      e.stopPropagation();
      var isOpen = dropdown.classList.toggle('is-open');
      trigger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      dropdowns.forEach(function (other) {
        if (other !== dropdown) {
          other.classList.remove('is-open');
          var otherTrigger = other.querySelector('.nav-dropdown-trigger');
          if (otherTrigger) otherTrigger.setAttribute('aria-expanded', 'false');
        }
      });
    });
  });
  document.addEventListener('click', closeDropdowns);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeDropdowns();
  });

  var isFr = (document.documentElement.lang || 'en').toLowerCase().indexOf('fr') === 0;

  // Vehicle-specific quote fields. Injected here (rather than hand-added to
  // every page's form markup) and shown only while the Vehicle tab is active.
  // Vehicle is always the second tab, in both EN and FR. Option values are
  // English so submissions read the same whatever the page language.
  var VEHICLE_TAB_INDEX = 1;
  var vehicleBrands = ['Toyota', 'Lexus', 'Ford', 'Hyundai', 'Kia', 'Honda', 'Mazda', 'Mitsubishi',
    'Nissan', 'Isuzu', 'Suzuki', 'Mercedes-Benz', 'BMW', 'Audi', 'Volkswagen', 'Land Rover',
    'Porsche', 'Volvo', 'Chevrolet', 'BYD', 'Tesla'];
  // Same list and order as the live site's vehicle form.
  var vehicleLocations = [
    'Banteay Meanchey',
    'Battambang',
    'Kampong Cham',
    'Kampong Chhnang',
    'Kampong Speu',
    'Kampong Thom',
    'Kampot',
    'Kandal',
    'Kep',
    'Koh Kong',
    'Kratie',
    'Mondul Kiri',
    'Otdar Meanchey',
    'Pailin',
    'Phnom Penh',
    'Preah Sihanouk',
    'Preah Vihear',
    'Prey Veng',
    'Pursat',
    'Ratanak Kiri',
    'Siem Reap',
    'Stung Treng',
    'Svay Rieng',
    'Takeo'
  ].map(function (p) { return [p, p]; });
  var coverageTypes = [
    ['All risks', isFr ? 'Tous risques' : 'All risks'],
    ['Third Party', isFr ? 'Responsabilité civile (tiers)' : 'Third Party'],
    ['Premium Third Party', isFr ? 'Tiers étendu (premium)' : 'Premium Third Party']
  ];
  var vt = isFr ? {
    value: 'Valeur du véhicule (USD) *',
    location: 'Localisation du véhicule *',
    choose: 'Choisir…',
    coverage: 'Type de couverture *',
    brand: 'Marque *',
    otherBrand: 'Autre marque',
    model: 'Modèle *',
    year: 'Année *'
  } : {
    value: 'Vehicle value (USD) *',
    location: 'Vehicle location *',
    choose: 'Select…',
    coverage: 'Coverage type *',
    brand: 'Brand *',
    otherBrand: 'Other brand',
    model: 'Model *',
    year: 'Year model *'
  };

  function escapeHtml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function optionsHtml(pairs) {
    return '<option value="">' + vt.choose + '</option>' + pairs.map(function (p) {
      return '<option value="' + escapeHtml(p[0]) + '">' + escapeHtml(p[1]) + '</option>';
    }).join('');
  }

  var vehicleFields = null;
  var quoteFormEl = document.getElementById('quote-form');
  var quoteMessage = quoteFormEl ? quoteFormEl.querySelector('#message') : null;
  // Only forms with type tabs get vehicle fields; dedicated forms (e.g. the
  // Construction All Risks page) carry their own fields instead.
  var hasQuoteTabs = document.querySelectorAll('.quote-tab').length > 0;
  if (quoteFormEl && quoteMessage && hasQuoteTabs) {
    var thisYear = new Date().getFullYear();
    vehicleFields = document.createElement('div');
    vehicleFields.className = 'vehicle-fields';
    vehicleFields.hidden = true;
    vehicleFields.innerHTML =
      '<div class="form-row">' +
        '<div class="form-field"><label for="vehicleValue">' + vt.value + '</label>' +
          '<input id="vehicleValue" name="vehicleValue" type="number" inputmode="numeric" min="0" step="100" placeholder="25000" required /></div>' +
        '<div class="form-field"><label for="vehicleLocation">' + vt.location + '</label>' +
          '<select id="vehicleLocation" name="vehicleLocation" required>' + optionsHtml(vehicleLocations) + '</select></div>' +
      '</div>' +
      '<fieldset class="form-field form-choice">' +
        '<legend>' + vt.coverage + '</legend>' +
        '<div class="choice-row">' + coverageTypes.map(function (c, i) {
          return '<label class="choice"><input type="radio" name="coverageType" value="' + escapeHtml(c[0]) + '"' +
            (i === 0 ? ' required' : '') + ' /><span>' + escapeHtml(c[1]) + '</span></label>';
        }).join('') + '</div>' +
      '</fieldset>' +
      '<div class="form-row form-row-3">' +
        '<div class="form-field"><label for="vehicleBrand">' + vt.brand + '</label>' +
          '<select id="vehicleBrand" name="vehicleBrand" required>' +
            optionsHtml(vehicleBrands.map(function (b) { return [b, b]; }).concat([['Other', vt.otherBrand]])) +
          '</select></div>' +
        '<div class="form-field"><label for="vehicleModel">' + vt.model + '</label>' +
          '<input id="vehicleModel" name="vehicleModel" type="text" placeholder="' + (isFr ? 'ex. Land Cruiser' : 'e.g. Land Cruiser') + '" required /></div>' +
        '<div class="form-field"><label for="vehicleYear">' + vt.year + '</label>' +
          '<input id="vehicleYear" name="vehicleYear" type="number" inputmode="numeric" min="1980" max="' + (thisYear + 1) + '" placeholder="' + (thisYear - 3) + '" required /></div>' +
      '</div>';
    quoteMessage.closest('.form-field').before(vehicleFields);
  }

  // Hidden fields are disabled too, so the browser skips them when
  // validating a Health/Property/Other request.
  function setVehicleFieldsVisible(show) {
    if (!vehicleFields) return;
    vehicleFields.hidden = !show;
    vehicleFields.querySelectorAll('input, select').forEach(function (el) { el.disabled = !show; });
  }

  // Quote form tabs
  var tabs = document.querySelectorAll('.quote-tab');
  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () {
      tabs.forEach(function (t) {
        t.classList.remove('is-active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('is-active');
      tab.setAttribute('aria-selected', 'true');
      setVehicleFieldsVisible(i === VEHICLE_TAB_INDEX);
    });
  });
  setVehicleFieldsVisible(tabs[VEHICLE_TAB_INDEX] && tabs[VEHICLE_TAB_INDEX].classList.contains('is-active'));

  // Live phone formatting: strips anything but digits and a leading "+",
  // then groups digits with spaces as the person types (e.g. +855 12 345 678).
  // The +855 default for numbers typed without a "+" is applied once at
  // submit time (see formatPhoneForSubmit below) rather than live on every
  // keystroke, since re-deriving the country code on each keystroke breaks
  // as soon as the field already starts with "+" (which it does after the
  // very first character) — edits and corrections would then either wipe
  // the number or duplicate the "855" prefix.
  var phoneInput = document.getElementById('phone');
  if (phoneInput) {
    phoneInput.addEventListener('input', function () {
      var hasPlus = phoneInput.value.trim().charAt(0) === '+';
      var digits = phoneInput.value.replace(/\D/g, '');
      var groups = digits.match(/.{1,3}/g) || [];
      phoneInput.value = (hasPlus ? '+' : '') + groups.join(' ');
    });
  }

  // Applied once at submit time: guarantees the phone number that reaches
  // n8n/email/Sheets always has an international "+countrycode" prefix.
  // Numbers without an explicit "+" are treated as local Cambodian mobiles
  // (leading 0 dropped) and prefixed with +855; an explicit "+countrycode"
  // typed by the person (e.g. an expat's +33...) is preserved as-is.
  function formatPhoneForSubmit(raw) {
    var hasPlus = raw.trim().charAt(0) === '+';
    var digits = raw.replace(/\D/g, '');
    if (!hasPlus) {
      if (digits.length > 1 && digits.charAt(0) === '0') digits = digits.slice(1);
      digits = '855' + digits;
    }
    var groups = digits.match(/.{1,3}/g) || [];
    return digits ? '+' + groups.join(' ') : '';
  }

  // Which version of the thank-you page fits a request (see
  // src/data/thank-you.ts): the chosen tab decides, and "Other" or a dedicated
  // form without tabs goes by the page it was sent from.
  var ORIGIN_BY_PAGE = [
    ['/how-to-fill-an-insurance-claim', 'claim'],
    ['/construction-all-risks', 'construction'],
    ['/marine-and-cargo-insurance', 'marine'],
    ['/public-liability', 'liability'],
    ['/professional-indemnity', 'professional'],
    ['/travel-insurance', 'travel']
  ];
  function requestOrigin(tabIndex) {
    var path = window.location.pathname;
    if (tabIndex === VEHICLE_TAB_INDEX) return path.indexOf('/corporate-fleet') > -1 ? 'fleet' : 'vehicle';
    if (tabIndex === 2) return 'property';
    if (tabIndex === -1 && path.indexOf('/property-insurance') > -1) return 'property';
    var match = ORIGIN_BY_PAGE.filter(function (o) { return path.indexOf(o[0]) > -1; })[0];
    return match ? match[1] : 'general';
  }

  // Lines shown back to the visitor on the thank-you page, as they read in
  // the form (so in the page's language).
  function requestRecap(form, payload) {
    function shown(name) {
      var el = form.elements.namedItem(name);
      if (!el || !el.value) return '';
      return el.tagName === 'SELECT' ? el.options[el.selectedIndex].text : el.value.trim();
    }
    function usd(value) {
      return value && !isNaN(value) ? Number(value).toLocaleString(isFr ? 'fr-FR' : 'en-US') + ' USD' : '';
    }
    if (payload.vehicleModel) {
      var coverage = form.querySelector('input[name="coverageType"]:checked');
      return [
        ['vehicle', [payload.vehicleBrand === 'Other' ? '' : payload.vehicleBrand, payload.vehicleModel, payload.vehicleYear].join(' ').trim()],
        ['value', usd(payload.vehicleValueUsd)],
        ['location', payload.vehicleLocation],
        ['coverage', coverage ? coverage.closest('label').textContent.trim() : '']
      ];
    }
    if (payload.projectType) {
      return [
        ['project', shown('projectType')],
        ['location', payload.projectLocation],
        ['value', usd(payload.contractValueUsd)],
        ['start', payload.startDate]
      ];
    }
    return [];
  }

  // Quote form submit — posts to an n8n Webhook
  var form = document.getElementById('quote-form');
  var status = document.getElementById('form-status');
  if (form && status) {
    // Honeypot field: invisible to people, tempting to bots. Injected via JS
    // so it doesn't need to be hand-added to every page's form markup.
    var honeypot = document.createElement('input');
    honeypot.type = 'text';
    honeypot.name = 'company_website';
    honeypot.autocomplete = 'off';
    honeypot.tabIndex = -1;
    honeypot.setAttribute('aria-hidden', 'true');
    honeypot.style.cssText = 'position:absolute; left:-9999px; width:1px; height:1px; opacity:0;';
    form.appendChild(honeypot);

    var submitBtn = form.querySelector('button[type="submit"]');
    var submitLabel = submitBtn ? submitBtn.innerHTML : '';
    var successMessage = form.dataset.successMessage || 'Thanks! A broker will contact you within 24 hours.';

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      // Bot caught the honeypot — pretend success, submit nothing.
      if (honeypot.value) {
        status.textContent = successMessage;
        status.className = 'form-status success';
        form.reset();
        return;
      }

      var activeTab = document.querySelector('.quote-tab.is-active');

      var payload = {
        firstName: form.firstName.value,
        lastName: form.lastName.value,
        email: form.email.value,
        phone: formatPhoneForSubmit(form.phone.value),
        message: form.message.value,
        insuranceType: activeTab ? activeTab.textContent.trim() : (form.dataset.insuranceType || ''),
        pageUrl: window.location.href,
        language: document.documentElement.lang || 'en',
        submittedAt: new Date().toISOString()
      };

      if (vehicleFields && !vehicleFields.hidden) {
        var coverage = form.querySelector('input[name="coverageType"]:checked');
        payload.vehicleValueUsd = form.vehicleValue.value;
        payload.vehicleLocation = form.vehicleLocation.value;
        payload.coverageType = coverage ? coverage.value : '';
        payload.vehicleBrand = form.vehicleBrand.value;
        payload.vehicleModel = form.vehicleModel.value.trim();
        payload.vehicleYear = form.vehicleYear.value;
      }

      // Page-specific extra fields: each enabled [data-payload] element is sent
      // under that key (a checkbox only when ticked, and it wins over a field
      // that shares its key, e.g. "Not yet determined" for the contract value).
      form.querySelectorAll('[data-payload]').forEach(function (el) {
        if (el.disabled) return;
        var key = el.dataset.payload;
        if (el.type === 'checkbox') {
          if (el.checked) payload[key] = el.value;
        } else if (!(key in payload) || !payload[key]) {
          payload[key] = el.value.trim();
        }
      });

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = 'Sending&hellip;';
      }
      status.textContent = '';
      status.className = 'form-status';

      var isVehicleRequest = !!(vehicleFields && !vehicleFields.hidden);
      var isHealthRequest = activeTab === tabs[0];
      var settled = false;
      var thanked = false;
      // Read now: the form may be changed or reset before the answer is in.
      var origin = requestOrigin(Array.prototype.indexOf.call(tabs, activeTab));
      var details = { firstName: payload.firstName.trim(), recap: requestRecap(form, payload) };

      // Health Insurance is always the first tab (language-independent,
      // labels differ between EN/FR, position doesn't). For that lead,
      // forward straight into the detailed health questionnaire instead
      // of showing the inline "thanks" message, carrying the contact
      // details over via the URL so the person doesn't retype them.
      function showThanks() {
        if (thanked) return;
        thanked = true;
        if (isHealthRequest) {
          var params = new URLSearchParams({
            firstName: payload.firstName,
            lastName: payload.lastName,
            email: payload.email,
            phone: payload.phone
          });
          var formPrefix = (document.documentElement.lang || 'en').toLowerCase() === 'fr' ? '/fr' : '';
          window.location.href = formPrefix + '/health-insurance-cambodia/long-term-insurance-cambodia-for-expats/form/?' + params.toString();
          return;
        }
        status.textContent = successMessage;
        status.className = 'form-status success';
        if (submitBtn) submitBtn.innerHTML = submitLabel;
      }

      // n8n can take a long time to answer, so the visitor waits 4 seconds at
      // most. The button stays disabled until the answer is in, and a failure
      // after that point still replaces the thanks with the error.
      var timer = setTimeout(function () { if (!settled) showThanks(); }, 4000);

      // keepalive lets the request finish when the health tab moves on to the
      // questionnaire.
      fetch(isVehicleRequest ? VEHICLE_QUOTE_WEBHOOK_URL : QUOTE_FORM_WEBHOOK_URL, {
        method: 'POST',
        keepalive: true,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
        .then(function (res) {
          if (!res.ok) throw new Error('Request failed: ' + res.status);
          settled = true;
          showThanks();
          if (isHealthRequest) return;
          form.reset();
          // Only a delivered request reaches the thank-you page, so a visit
          // there is a real lead. Until then the thanks shows in the card.
          if (window.agcThankYou) window.agcThankYou(origin, details);
        })
        .catch(function () {
          settled = true;
          status.textContent = 'Something went wrong. Please call us or message us on Telegram instead.';
          status.className = 'form-status error';
        })
        .finally(function () {
          clearTimeout(timer);
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = submitLabel;
          }
        });
    });
  }
})();


/* Why choose us: staggered scroll-in reveal */
(function () {
  var sec = document.querySelector('.why-section');
  if (!sec || !('IntersectionObserver' in window)) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var heads = sec.querySelectorAll('.eyebrow, h2, .why-intro');
  var items = sec.querySelectorAll('.why-item');
  var i = 0;
  heads.forEach(function (el) { el.classList.add('why-reveal'); el.style.setProperty('--d', (i++ * 0.12) + 's'); });
  items.forEach(function (el, n) { el.classList.add('why-reveal'); el.style.setProperty('--d', (0.4 + n * 0.15) + 's'); });
  sec.classList.add('why-armed');
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { sec.classList.add('why-in'); io.disconnect(); }
    });
  }, { threshold: 0.2 });
  io.observe(sec);
})();
