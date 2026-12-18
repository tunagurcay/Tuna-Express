
document.addEventListener('DOMContentLoaded', function() {

  var currentLang = 'tr';

  var i18n = window.TUNA_I18N;

  function tr(key, vars) {
    var dict = i18n[currentLang] || i18n.tr;
    var text = dict[key] !== undefined ? dict[key] : (i18n.tr[key] || '');
    if (vars) {
      Object.keys(vars).forEach(function(k) {
        text = text.replace(new RegExp('\\{' + k + '\\}', 'g'), vars[k]);
      });
    }
    return text;
  }

  function readPrefs() {
    var ls = null;
    var wn = null;
    try { ls = JSON.parse(localStorage.getItem('tuna_prefs_v1')); } catch (e) {}
    try {
      if (window.name && window.name.indexOf('TUNA_PREFS:') === 0) {
        wn = JSON.parse(window.name.slice(11));
      }
    } catch (e) {}
    var best = (ls && wn) ? (wn.ts > ls.ts ? wn : ls) : (wn || ls);
    var osDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    var legacyTheme = null;
    var legacyLang = null;
    var legacyCurrency = null;
    try {
      legacyTheme = localStorage.getItem('tuna_theme');
      legacyLang = localStorage.getItem('tuna_lang');
      legacyCurrency = localStorage.getItem('tuna_currency');
    } catch (e) {}
    return {
      theme: (best && best.theme) || legacyTheme || (osDark ? 'dark' : 'light'),
      lang: (best && best.lang) || legacyLang || 'tr',
      currency: (best && best.currency) || legacyCurrency || 'TRY',
      ts: (best && best.ts) || 0
    };
  }

  function writePrefs(partial) {
    var prev = readPrefs();
    var next = {
      theme: partial.theme || prev.theme,
      lang: partial.lang || prev.lang,
      currency: partial.currency || prev.currency,
      ts: Date.now()
    };
    try {
      localStorage.setItem('tuna_prefs_v1', JSON.stringify(next));
      localStorage.setItem('tuna_theme', next.theme);
      localStorage.setItem('tuna_lang', next.lang);
      localStorage.setItem('tuna_currency', next.currency);
    } catch (e) {}
    try {
      window.name = 'TUNA_PREFS:' + JSON.stringify(next);
    } catch (e) {}
  }

  var langSelector = document.getElementById('langSelector');
  var langBtn = document.getElementById('langBtn');
  var langDropdown = document.getElementById('langDropdown');
  var langCurrentFlag = document.getElementById('langCurrentFlag');
  var langCurrentCode = document.getElementById('langCurrentCode');
  var mobileLangBtns = document.querySelectorAll('.mobile-lang-btn');

  function syncLangUI(lang) {
    if (langDropdown) {
      var activeOpt = langDropdown.querySelector('.lang-option[data-lang="' + lang + '"]');
      if (activeOpt) {
        var flag = activeOpt.querySelector('.lang-flag');
        if (flag && langCurrentFlag) langCurrentFlag.src = flag.src;
        if (langCurrentFlag) langCurrentFlag.alt = activeOpt.dataset.label;
        if (langCurrentCode) langCurrentCode.textContent = activeOpt.dataset.label;
        langDropdown.querySelectorAll('.lang-option').forEach(function(o) { o.classList.remove('active'); });
        activeOpt.classList.add('active');
      }
    }
    mobileLangBtns.forEach(function(btn) {
      btn.classList.toggle('active', btn.dataset.lang === lang);
    });
  }

  function applyLanguage(lang, persist) {
    var t = i18n[lang];
    if (!t) return;
    currentLang = lang;

    function setText(sel, key) {
      var el = document.querySelector(sel);
      if (el && t[key] !== undefined) el.textContent = t[key];
    }
    function setAttr(sel, attr, key) {
      var el = document.querySelector(sel);
      if (el && t[key] !== undefined) el.setAttribute(attr, t[key]);
    }

    document.querySelectorAll('[data-i18n]').forEach(function(el) {
      var key = el.getAttribute('data-i18n');
      if (t[key] !== undefined) {
        if (el.tagName === 'TITLE') {
          document.title = t[key];
        } else {
          el.textContent = t[key];
        }
      }
    });

    document.querySelectorAll('[data-i18n-ph]').forEach(function(el) {
      var key = el.getAttribute('data-i18n-ph');
      if (t[key] !== undefined) el.setAttribute('placeholder', t[key]);
    });

    renderBranches();

    setText('.nav-link[href="index.html"]', 'nav.home');
    setText('.nav-link[href="hakkimizda.html"]', 'nav.about');
    setText('.nav-link[href="teklif.html"]', 'nav.quote');
    setText('.nav-link[href="iletisim.html"]', 'nav.contact');
    setText('.nav-track-btn', 'nav.track');
    var signinEl = document.getElementById('openLoginBtn');
    if (signinEl) {
      var signinSvg = signinEl.querySelector('svg');
      signinEl.textContent = '\u00a0' + (t['nav.signin'] || '');
      if (signinSvg) signinEl.insertBefore(signinSvg, signinEl.firstChild);
    }
    setText('#openRegisterBtn', 'nav.register');
    setText('#openQuoteBtn', 'nav.getquote');
    setText('#mobileLoginBtn', 'nav.signin');
    setText('#mobileRegisterBtn', 'nav.register');

    setText('.hero-content h1', 'hero.title');
    setText('.hero-content > p', 'hero.desc');
    var heroBtns = document.querySelectorAll('.hero-buttons .btn');
    if (heroBtns[0]) heroBtns[0].textContent = t['hero.btn.track'] || '';
    if (heroBtns[1]) heroBtns[1].textContent = t['hero.btn.about'] || '';

    setText('.tracking-bar-info h3', 'tracking.title');
    setText('.tracking-hint', 'tracking.hint');
    setAttr('#trackingInput', 'placeholder', 'tracking.placeholder');
    setText('#trackingBtn', 'tracking.btn');
    var exEl = document.querySelector('.tracking-example');
    if (exEl) {
      exEl.innerHTML = (t['tracking.example.prefix'] || '') +
        ' <strong>TNA20261120482</strong> ' + (t['tracking.example.or'] || 'veya') +
        ' <strong>TNA20261118776</strong>';
    }

    var statLabels = document.querySelectorAll('.stat-label');
    ['stat.packages','stat.countries','stat.ontime','stat.experience'].forEach(function(k,i){
      if (statLabels[i] && t[k]) statLabels[i].textContent = t[k];
    });

    setText('.network-section .section-label', 'network.label');
    setText('.network-header h2', 'network.title');
    setText('.network-header > p', 'network.desc');
    var cards = document.querySelectorAll('.highlight-card');
    [['network.c1.text','network.c1.sub'],['network.c2.text','network.c2.sub'],
     ['network.c3.text','network.c3.sub'],['network.c4.text','network.c4.sub']].forEach(function(keys,i){
      if (!cards[i]) return;
      var tx = cards[i].querySelector('.highlight-text');
      var sb = cards[i].querySelector('.highlight-sub');
      if (tx && t[keys[0]]) tx.textContent = t[keys[0]];
      if (sb && t[keys[1]]) sb.textContent = t[keys[1]];
    });

    setText('.cta-content h2', 'cta.title');
    setText('.cta-content > p', 'cta.desc');
    var ctaBtns = document.querySelectorAll('.cta-buttons .btn');
    if (ctaBtns[0]) ctaBtns[0].textContent = t['cta.btn.quote'] || '';
    if (ctaBtns[1] && !ctaBtns[1].hasAttribute('data-i18n')) ctaBtns[1].textContent = t['cta.btn.track'] || '';

    setText('.footer-description', 'footer.desc');
    var fColTitles = document.querySelectorAll('.footer-col h4');
    ['footer.col1.title','footer.col2.title','footer.col3.title','footer.col4.title'].forEach(function(k,i){
      if (fColTitles[i] && t[k]) fColTitles[i].textContent = t[k];
    });
    var fCols = document.querySelectorAll('.footer-col ul:not(.footer-contact)');
    ['footer.col1.links','footer.col2.links','footer.col3.links'].forEach(function(k,ci){
      var col = fCols[ci]; var links = t[k];
      if (!col || !links) return;
      col.querySelectorAll('a').forEach(function(a,li){ if (links[li]) a.textContent = links[li]; });
    });
    setText('.footer-copyright', 'footer.copyright');

    setText('#trackingModal .section-label', 'modal.tracking.label');
    setText('#trackingModalTitle', 'modal.tracking.title');
    var tmNote = document.querySelector('#trackingModal .tracking-demo-note');
    if (tmNote && t['modal.tracking.note']) tmNote.textContent = t['modal.tracking.note'];

    setText('#quoteModalTitle', 'modal.quote.title');
    var qNote = document.querySelector('#quoteModal .tracking-demo-note');
    if (qNote && t['modal.quote.note']) qNote.textContent = t['modal.quote.note'];
    var qLabels = document.querySelectorAll('#quoteForm .form-label');
    ['quote.f.name','quote.f.email','quote.f.origin','quote.f.dest','quote.f.service','quote.f.weight'].forEach(function(k,i){
      if (qLabels[i] && t[k]) qLabels[i].textContent = t[k];
    });
    setAttr('#quoteName','placeholder','quote.f.name.ph');
    setAttr('#quoteEmail','placeholder','quote.f.email.ph');
    setAttr('#quoteOrigin','placeholder','quote.f.origin.ph');
    setAttr('#quoteDestination','placeholder','quote.f.dest.ph');
    setAttr('#quoteWeight','placeholder','quote.f.weight.ph');
    setText('#quoteSubmitBtn', 'quote.f.submit');
    var svcSelect = document.getElementById('quoteService');
    if (svcSelect) {
      ['quote.service.express','quote.service.economy','quote.service.freight','quote.service.business'].forEach(function(k,i){
        var opt = svcSelect.querySelectorAll('option')[i];
        if (opt && t[k]) opt.textContent = t[k];
      });
    }

    setText('#loginModalTitle', 'modal.login.title');
    var lLabels = document.querySelectorAll('#loginForm .form-label');
    if (lLabels[0] && t['login.f.email']) lLabels[0].textContent = t['login.f.email'];
    if (lLabels[1] && t['login.f.password']) lLabels[1].textContent = t['login.f.password'];
    setAttr('#loginEmail','placeholder','login.f.email.ph');
    setAttr('#loginPassword','placeholder','login.f.password.ph');
    setText('#loginForm .auth-forgot', 'login.f.forgot');
    var lRemember = document.querySelector('#loginForm .auth-checkbox');
    if (lRemember && t['login.f.remember']) {
      var lChk = lRemember.querySelector('input[type="checkbox"]');
      lRemember.textContent = '\u00a0' + t['login.f.remember'];
      if (lChk) lRemember.insertBefore(lChk, lRemember.firstChild);
    }
    var lSubmit = document.querySelector('#loginForm .btn-primary');
    if (lSubmit && t['login.f.submit']) lSubmit.textContent = t['login.f.submit'];
    var lSwitch = document.querySelector('#loginForm .auth-switch');
    if (lSwitch && t['login.f.switch']) {
      lSwitch.innerHTML = t['login.f.switch'] + ' <a href="#" id="switchToRegister">' + (t['login.f.switch.link']||'') + '</a>';
      var str = document.getElementById('switchToRegister');
      if (str) str.addEventListener('click', function(e){ e.preventDefault(); openRegister(e); });
    }

    setText('#registerModalTitle', 'modal.register.title');
    var rLabels = document.querySelectorAll('#registerForm .form-label');
    ['register.f.name','register.f.email','register.f.phone','register.f.company','register.f.password','register.f.password2'].forEach(function(k,i){
      if (rLabels[i] && t[k]) rLabels[i].textContent = t[k];
    });
    setAttr('#regName','placeholder','register.f.name.ph');
    setAttr('#regEmail','placeholder','register.f.email.ph');
    setAttr('#regPhone','placeholder','register.f.phone.ph');
    setAttr('#regCompany','placeholder','register.f.company.ph');
    setAttr('#regPassword','placeholder','register.f.password.ph');
    setAttr('#regPasswordConfirm','placeholder','register.f.password2.ph');
    var rTerms = document.querySelector('#registerForm .auth-checkbox');
    if (rTerms && t['register.f.terms.html']) {
      var rChk = rTerms.querySelector('input[type="checkbox"]');
      rTerms.innerHTML = '';
      if (rChk) rTerms.appendChild(rChk);
      rTerms.insertAdjacentHTML('beforeend', '\u00a0' + t['register.f.terms.html']);
    }
    var rSubmit = document.querySelector('#registerForm .btn-primary');
    if (rSubmit && t['register.f.submit']) rSubmit.textContent = t['register.f.submit'];
    var rSwitch = document.querySelector('#registerForm .auth-switch');
    if (rSwitch && t['register.f.switch']) {
      rSwitch.innerHTML = t['register.f.switch'] + ' <a href="#" id="switchToLogin">' + (t['register.f.switch.link']||'') + '</a>';
      var stl = document.getElementById('switchToLogin');
      if (stl) stl.addEventListener('click', function(e){ e.preventDefault(); openLogin(e); });
    }

    syncLangUI(lang);
    document.documentElement.setAttribute('lang', lang);
    if (persist !== false) {
      writePrefs({ lang: lang });
    }
    if (typeof refreshFxLanguageUI === 'function') {
      refreshFxLanguageUI();
    }
    if (typeof updateAuthUI === 'function') {
      updateAuthUI();
    }
  }

  if (langBtn && langSelector && langDropdown) {
    langBtn.addEventListener('click', function(e) {
      e.stopPropagation();
      langSelector.classList.toggle('open');
    });

    document.addEventListener('click', function(e) {
      if (!langSelector.contains(e.target)) {
        langSelector.classList.remove('open');
      }
    });

    langDropdown.querySelectorAll('.lang-option').forEach(function(opt) {
      opt.addEventListener('click', function() {
        langSelector.classList.remove('open');
        applyLanguage(opt.dataset.lang, true);
      });
    });
  }

  mobileLangBtns.forEach(function(btn) {
    btn.addEventListener('click', function() {
      applyLanguage(btn.dataset.lang, true);
    });
  });

  var themeToggle = document.getElementById('themeToggle');
  var mobileThemeToggle = document.getElementById('mobileThemeToggle');

  function applyTheme(targetTheme, persist) {
    if (targetTheme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
    if (persist !== false) {
      writePrefs({ theme: targetTheme });
    }
  }

  function handleThemeToggle() {
    var currentTheme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    applyTheme(currentTheme === 'dark' ? 'light' : 'dark', true);
  }

  if (themeToggle) themeToggle.addEventListener('click', handleThemeToggle);
  if (mobileThemeToggle) mobileThemeToggle.addEventListener('click', handleThemeToggle);

  function syncPreferencesFromStore() {
    var prefs = readPrefs();
    applyTheme(prefs.theme, false);
    if (i18n[prefs.lang]) {
      applyLanguage(prefs.lang, false);
    }
    if (typeof syncCurrencyFromPrefs === 'function') {
      syncCurrencyFromPrefs(prefs.currency);
    }
    if (typeof updateAuthUI === 'function') {
      updateAuthUI();
    }
  }

  syncPreferencesFromStore();

  window.addEventListener('pageshow', syncPreferencesFromStore);
  window.addEventListener('storage', syncPreferencesFromStore);
  document.addEventListener('visibilitychange', function() {
    if (!document.hidden) syncPreferencesFromStore();
  });

  const navbar = document.getElementById('navbar');

  window.addEventListener('scroll', function() {
    if (!navbar) return;
    const currentScroll = window.pageYOffset;
    if (currentScroll > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });

  const navHamburger = document.getElementById('navHamburger');
  const navMenu = document.getElementById('navMenu');
  const mobileOverlay = document.getElementById('mobileOverlay');
  const navLinks = document.querySelectorAll('.nav-link');

  function toggleMobileMenu() {
    if (!navHamburger || !navMenu || !mobileOverlay) return;
    navHamburger.classList.toggle('active');
    navMenu.classList.toggle('active');
    mobileOverlay.classList.toggle('active');
    document.body.classList.toggle('menu-open');
  }

  if (navHamburger && navMenu && mobileOverlay) {
    navHamburger.addEventListener('click', toggleMobileMenu);
    mobileOverlay.addEventListener('click', toggleMobileMenu);

    navLinks.forEach(function(link) {
      link.addEventListener('click', function() {
        if (navMenu.classList.contains('active')) {
          toggleMobileMenu();
        }
      });
    });
  }

  document.querySelectorAll('a[href^="#"]').forEach(function(anchor) {
    anchor.addEventListener('click', function(e) {
      var targetId = this.getAttribute('href');
      if (targetId === '#' || targetId === '#quote') return;
      var target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        var navHeight = navbar ? navbar.offsetHeight : 72;
        var targetPosition = target.getBoundingClientRect().top + window.pageYOffset - navHeight - 16;
        window.scrollTo({ top: targetPosition, behavior: 'smooth' });
      }
    });
  });

  var shipmentData = {
    'TNA20261120482': {
      trackingNumber: 'TNA20261120482',
      status: 'Taşımada',
      statusCode: 4,
      service: 'Uluslararası Ekspres Hava Kargo',
      weight: '2.4 kg',
      origin: {
        city: 'Frankfurt',
        country: 'Almanya',
        facility: 'Frankfurt Ana Transfer Merkezi'
      },
      destination: {
        city: 'New York',
        country: 'Amerika Birleşik Devletleri',
        facility: 'JFK Dağıtım ve Gümrük Terminali'
      },
      estimatedDelivery: '22 Kasım 2026, 17:00',
      currentLocation: 'Londra Heathrow — Uluslararası Aktarma İstasyonu',
      timeline: [
        { step: 'Gönderi Kaydı Oluşturuldu', location: 'Frankfurt, Almanya', date: '18 Kas 2026', time: '09:14', completed: true },
        { step: 'Kurye Tarafından Teslim Alındı', location: 'Frankfurt Ana Transfer Merkezi', date: '18 Kas 2026', time: '14:32', completed: true },
        { step: 'Tasnif Merkezine Ulaştı', location: 'Frankfurt Havalimanı Lojistik Terminali', date: '19 Kas 2026', time: '02:47', completed: true },
        { step: 'Uluslararası Sevkiyat Aşamasında', location: 'Londra Heathrow — Aktarma İstasyonu', date: '20 Kas 2026', time: '08:15', completed: true, current: true },
        { step: 'Hedef Ülkeye Varış & Gümrükleme', location: 'JFK Dağıtım ve Gümrük Terminali', date: '', time: '', completed: false },
        { step: 'Dağıtıma Çıkarıldı & Teslimat', location: 'New York, Amerika Birleşik Devletleri', date: '', time: '', completed: false }
      ]
    },
    'TNA20261118776': {
      trackingNumber: 'TNA20261118776',
      status: 'Teslim Edildi',
      statusCode: 6,
      service: 'Standart Ekspres Dağıtım',
      weight: '0.8 kg',
      origin: {
        city: 'İstanbul',
        country: 'Türkiye',
        facility: 'İstanbul Avrupa Yakası Ana Lojistik Üssü'
      },
      destination: {
        city: 'Berlin',
        country: 'Almanya',
        facility: 'Berlin Merkez Dağıtım Terminali'
      },
      estimatedDelivery: '19 Kasım 2026',
      currentLocation: 'Teslim Edildi — Berlin, Almanya (İmza: K. Weber)',
      timeline: [
        { step: 'Gönderi Kaydı Oluşturuldu', location: 'İstanbul, Türkiye', date: '17 Kas 2026', time: '10:15', completed: true },
        { step: 'Kurye Tarafından Teslim Alındı', location: 'İstanbul Levent Şubesi', date: '17 Kas 2026', time: '15:20', completed: true },
        { step: 'Havalimanı Kargo Merkezine Sevk Edildi', location: 'İstanbul Havalimanı (IST) Kargo', date: '17 Kas 2026', time: '21:40', completed: true },
        { step: 'Uçuş Gerçekleşti ve Hedef Ülkeye İndi', location: 'Berlin Brandenburg Havalimanı (BER)', date: '18 Kas 2026', time: '11:05', completed: true },
        { step: 'Kurye Dağıtıma Çıkardı', location: 'Berlin Merkez Dağıtım Terminali', date: '19 Kas 2026', time: '08:30', completed: true },
        { step: 'Başarıyla Teslim Edildi', location: 'Berlin, Almanya — Alıcıya Bizzat Teslim Edildi', date: '19 Kas 2026', time: '13:45', completed: true }
      ]
    }
  };

  shipmentData['NLX20261120482'] = shipmentData['TNA20261120482'];
  shipmentData['TUNA20261120482'] = shipmentData['TNA20261120482'];
  shipmentData['NLX20261118776'] = shipmentData['TNA20261118776'];
  shipmentData['TUNA20261118776'] = shipmentData['TNA20261118776'];

  var trackingInput = document.getElementById('trackingInput');
  var trackingBtn = document.getElementById('trackingBtn');
  var trackingModal = document.getElementById('trackingModal');
  var trackingModalClose = document.getElementById('trackingModalClose');
  var trackingModalBody = document.getElementById('trackingModalBody');

  function getStatusClass(statusCode) {
    if (statusCode === 6) return 'status-delivered';
    if (statusCode >= 4) return 'status-transit';
    return 'status-processing';
  }

  function escapeHTML(str) {
    return String(str).replace(/[&<>'"]/g, function(tag) {
      return ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        "'": '&#39;',
        '"': '&quot;'
      }[tag] || tag);
    });
  }

  function handleTracking() {
    if (!trackingInput) return;
    var input = trackingInput.value.trim().toUpperCase();

    if (!input) {
      showTrackingError(tr('track.err.empty'));
      return;
    }

    var shipment = shipmentData[input];

    if (!shipment) {
      showTrackingError(tr('track.err.notfound', { num: escapeHTML(input) }));
      return;
    }

    showTrackingResult(shipment);
  }

  function showTrackingError(message) {
    if (!trackingModalBody || !trackingModal) return;
    trackingModalBody.innerHTML = '<div class="tracking-error">' +
      '<div class="tracking-error-icon">' +
        '<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#D14343" stroke-width="1.75"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>' +
      '</div>' +
      '<p>' + message + '</p>' +
    '</div>';
    trackingModal.classList.add('active');
    document.body.classList.add('modal-open');
  }

  function showTrackingResult(shipment) {
    if (!trackingModalBody || !trackingModal) return;
    var statusClass = getStatusClass(shipment.statusCode);

    var html = '<div class="tracking-result">' +
      '<div class="tracking-result-status">' +
        '<span class="tracking-result-status-badge ' + statusClass + '">' + shipment.status + '</span>' +
        '<span class="tracking-result-number">' + shipment.trackingNumber + '</span>' +
      '</div>' +
      '<div class="tracking-result-details">' +
        '<div class="tracking-detail-row">' +
          '<div class="tracking-detail-block">' +
            '<span class="tracking-detail-label">' + tr('track.origin') + '</span>' +
            '<span class="tracking-detail-value">' + shipment.origin.city + ', ' + shipment.origin.country + '</span>' +
            '<span class="tracking-detail-sub">' + shipment.origin.facility + '</span>' +
          '</div>' +
          '<div class="tracking-detail-arrow" aria-hidden="true">' +
            '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" stroke-width="2"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>' +
          '</div>' +
          '<div class="tracking-detail-block">' +
            '<span class="tracking-detail-label">' + tr('track.destination') + '</span>' +
            '<span class="tracking-detail-value">' + shipment.destination.city + ', ' + shipment.destination.country + '</span>' +
            '<span class="tracking-detail-sub">' + shipment.destination.facility + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="tracking-detail-row tracking-detail-meta">' +
          '<div class="tracking-detail-block">' +
            '<span class="tracking-detail-label">' + tr('track.service') + '</span>' +
            '<span class="tracking-detail-value">' + shipment.service + '</span>' +
          '</div>' +
          '<div class="tracking-detail-block">' +
            '<span class="tracking-detail-label">' + tr('track.weight') + '</span>' +
            '<span class="tracking-detail-value">' + shipment.weight + '</span>' +
          '</div>' +
          '<div class="tracking-detail-block">' +
            '<span class="tracking-detail-label">' + tr('track.estDelivery') + '</span>' +
            '<span class="tracking-detail-value">' + shipment.estimatedDelivery + '</span>' +
          '</div>' +
          '<div class="tracking-detail-block">' +
            '<span class="tracking-detail-label">' + tr('track.currentLoc') + '</span>' +
            '<span class="tracking-detail-value">' + shipment.currentLocation + '</span>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="tracking-timeline">' +
        '<h4>' + tr('track.history') + '</h4>' +
        '<div class="timeline-steps">';

    shipment.timeline.forEach(function(step) {
      var stepClass = 'timeline-step';
      if (step.completed) stepClass += ' completed';
      if (step.current) stepClass += ' current';

      html += '<div class="' + stepClass + '">' +
        '<div class="timeline-marker">' +
          (step.completed ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>' : '') +
        '</div>' +
        '<div class="timeline-content">' +
          '<div class="timeline-step-header">' +
            '<span class="timeline-step-name">' + step.step + '</span>' +
            (step.date ? '<span class="timeline-step-date">' + step.date + ' • ' + step.time + '</span>' : '<span class="timeline-step-date pending">' + tr('track.pending') + '</span>') +
          '</div>' +
          '<span class="timeline-step-location">' + step.location + '</span>' +
        '</div>' +
      '</div>';
    });

    html += '</div></div></div>';

    trackingModalBody.innerHTML = html;
    trackingModal.classList.add('active');
    document.body.classList.add('modal-open');
  }

  if (trackingBtn) {
    trackingBtn.addEventListener('click', handleTracking);
  }

  if (trackingInput) {
    trackingInput.addEventListener('keypress', function(e) {
      if (e.key === 'Enter') {
        handleTracking();
      }
    });
  }

  if (trackingModalClose && trackingModal) {
    trackingModalClose.addEventListener('click', function() {
      trackingModal.classList.remove('active');
      document.body.classList.remove('modal-open');
    });

    trackingModal.addEventListener('click', function(e) {
      if (e.target === trackingModal) {
        trackingModal.classList.remove('active');
        document.body.classList.remove('modal-open');
      }
    });
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function isValidPhone(phone) {
    var digits = phone.replace(/\D/g, '');
    return /^[+\d\s().-]+$/.test(phone) && digits.length >= 7 && digits.length <= 15;
  }

  function clearFormErrors(form) {
    if (!form) return;
    form.querySelectorAll('.input-error').forEach(function(el) {
      el.classList.remove('input-error');
    });
  }

  function markInputError(inputEl) {
    if (inputEl) inputEl.classList.add('input-error');
  }

  function showFormFeedback(el, type, message) {
    if (!el) return;
    el.className = 'form-feedback ' + type;
    el.textContent = message;
  }

  function hideFormFeedback(el) {
    if (!el) return;
    el.className = 'form-feedback';
    el.textContent = '';
  }

  var serviceRates = {
    express: { base: 28, perKg: 12, titleKey: 'quote.service.express' },
    economy: { base: 18, perKg: 6, titleKey: 'quote.service.economy' },
    freight: { base: 85, perKg: 4, titleKey: 'quote.service.freight' },
    business: { base: 45, perKg: 8, titleKey: 'quote.service.business' }
  };

  var fxCurrencies = TunaFx.currencies;

  var fxState = {
    currency: (fxCurrencies[readPrefs().currency] ? readPrefs().currency : 'TRY'),
    rates: null,
    apiDate: '',
    lastFetchTime: '',
    isFetching: false,
    statusType: '',
    statusKey: ''
  };

  function getLocaleTag() {
    if (currentLang === 'en') return 'en-US';
    if (currentLang === 'ja') return 'ja-JP';
    return 'tr-TR';
  }

  function getActiveRateInfo(requestedCode) {
    var code = fxCurrencies[requestedCode] ? requestedCode : 'EUR';
    if (code === 'EUR') {
      return { code: 'EUR', rate: 1, isFallbackEur: false };
    }
    if (fxState.rates && typeof fxState.rates[code] === 'number' && fxState.rates[code] > 0) {
      return { code: code, rate: fxState.rates[code], isFallbackEur: false };
    }
    return { code: 'EUR', rate: 1, isFallbackEur: true };
  }

  function formatCurrencyValue(eurAmount, targetCode) {
    var info = getActiveRateInfo(targetCode);
    var meta = fxCurrencies[info.code] || fxCurrencies.EUR;
    var converted = eurAmount * info.rate;
    var formattedNumber;
    try {
      formattedNumber = new Intl.NumberFormat(getLocaleTag(), {
        minimumFractionDigits: meta.decimals,
        maximumFractionDigits: meta.decimals
      }).format(converted);
    } catch (e) {
      formattedNumber = converted.toFixed(meta.decimals);
    }
    return {
      text: meta.symbol + formattedNumber,
      code: info.code,
      isFallbackEur: info.isFallbackEur
    };
  }

  function updateServiceCardRates() {
    var rateEls = document.querySelectorAll('[data-service-rate]');
    if (!rateEls.length) return;
    rateEls.forEach(function(el) {
      var key = el.getAttribute('data-service-rate');
      var svc = serviceRates[key];
      if (!svc) return;
      var baseFmt = formatCurrencyValue(svc.base, fxState.currency);
      var perKgFmt = formatCurrencyValue(svc.perKg, fxState.currency);
      el.textContent = tr('fx.card.rate', {
        base: baseFmt.text,
        perKg: perKgFmt.text
      });
    });
  }

  var EMAIL_CONFIG = {
    publicKey: '',
    serviceId: '',
    ownerTemplateId: '',
    customerTemplateId: ''
  };

  function isEmailConfigured() {
    return Boolean(EMAIL_CONFIG.publicKey && EMAIL_CONFIG.serviceId &&
      EMAIL_CONFIG.ownerTemplateId && EMAIL_CONFIG.customerTemplateId);
  }

  function makeQuoteNumber() {
    var now = new Date();
    var ymd = now.getFullYear() + String(now.getMonth() + 1).padStart(2, '0') + String(now.getDate()).padStart(2, '0');
    return 'TKF-' + ymd + '-' + String(Math.floor(1000 + Math.random() * 9000));
  }

  function calcQuote(data) {
    var rate = serviceRates[data.serviceKey] || serviceRates.express;
    var eur = rate.base + (data.weight * rate.perKg);
    return {
      eur: eur,
      priceInfo: formatCurrencyValue(eur, fxState.currency),
      serviceTitle: tr(rate.titleKey)
    };
  }

  function sendEmailJs(templateId, params) {
    return fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        service_id: EMAIL_CONFIG.serviceId,
        template_id: templateId,
        user_id: EMAIL_CONFIG.publicKey,
        template_params: params
      })
    }).then(function(res) {
      if (!res.ok) throw new Error('EmailJS ' + res.status);
    });
  }

  function sendQuoteEmails(data) {
    var q = calcQuote(data);
    var params = {
      quote_no: data.quoteNo,
      customer_name: data.name,
      customer_email: data.email,
      origin: data.origin,
      destination: data.destination,
      service: q.serviceTitle,
      weight: String(data.weight),
      price: q.priceInfo.text,
      price_eur: '€' + q.eur.toFixed(2),
      lang: currentLang
    };
    return Promise.all([
      sendEmailJs(EMAIL_CONFIG.ownerTemplateId, params),
      sendEmailJs(EMAIL_CONFIG.customerTemplateId, params)
    ]);
  }

  function renderQuoteResultBox(resultEl, data) {
    if (!resultEl || !data) return;
    var q = calcQuote(data);
    var estimatedCostEur = q.eur;
    var priceInfo = q.priceInfo;
    var serviceTitle = q.serviceTitle;
    var summaryText = tr('quote.res.summary', {
      origin: '<strong>' + escapeHTML(data.origin) + '</strong>',
      dest: '<strong>' + escapeHTML(data.destination) + '</strong>',
      weight: data.weight,
      service: escapeHTML(serviceTitle)
    });

    var equivHtml = '';
    if (priceInfo.code !== 'EUR') {
      equivHtml = '<div class="quote-eur-equiv">' +
        tr('fx.quote.eurEquiv', { eur: estimatedCostEur.toFixed(2) }) +
      '</div>';
    } else if (fxState.currency !== 'EUR' && priceInfo.isFallbackEur) {
      equivHtml = '<div class="quote-eur-equiv">' + tr('fx.quote.fallbackNote') + '</div>';
    }

    var mailKey = 'quote.mail.' + (data.mailStatus || 'off');
    var mailNote = tr(mailKey, { email: escapeHTML(data.email || '') });

    resultEl.innerHTML = '<div class="quote-success">' +
      (data.quoteNo ? '<div class="quote-number">' + tr('quote.res.no') + ' <strong>' + escapeHTML(data.quoteNo) + '</strong></div>' : '') +
      '<div class="quote-price-tag">' + tr('quote.res.label') + ' <strong>' + escapeHTML(priceInfo.text) + '</strong></div>' +
      equivHtml +
      '<p class="quote-summary">' + summaryText + '</p>' +
      '<p class="quote-note quote-mail-' + (data.mailStatus || 'off') + '">' + mailNote + '</p>' +
    '</div>';
    resultEl.style.display = 'block';
  }

  function rerenderActiveQuotes() {
    document.querySelectorAll('.quote-result-box').forEach(function(box) {
      if (box._lastQuoteData && box.style.display !== 'none') {
        renderQuoteResultBox(box, box._lastQuoteData);
      }
    });
  }

  function renderFxBars() {
    var bars = document.querySelectorAll('.js-fx-bar');
    if (!bars.length) return;

    var rateText = '1 EUR = ...';
    if (fxState.currency === 'EUR') {
      rateText = '1 EUR = 1.00 EUR';
    } else if (fxState.rates && typeof fxState.rates[fxState.currency] === 'number') {
      var decimals = fxState.currency === 'JPY' ? 2 : 4;
      rateText = '1 EUR = ' + fxState.rates[fxState.currency].toFixed(decimals) + ' ' + fxState.currency;
    } else if (fxState.statusType === 'error') {
      rateText = '1 EUR = €1.00 (EUR)';
    }

    bars.forEach(function(bar) {
      var sel = bar.querySelector('.js-fx-currency');
      if (sel && sel.value !== fxState.currency) {
        sel.value = fxState.currency;
      }

      var pill = bar.querySelector('.js-fx-rate-pill');
      if (pill) pill.textContent = rateText;

      var refreshBtn = bar.querySelector('.js-fx-refresh');
      if (refreshBtn) refreshBtn.disabled = fxState.isFetching;

      var statusEl = bar.querySelector('.js-fx-status');
      if (statusEl) {
        if (fxState.statusKey && fxState.statusType) {
          statusEl.textContent = tr(fxState.statusKey);
          statusEl.className = 'fx-status js-fx-status visible ' + fxState.statusType;
        } else {
          statusEl.textContent = '';
          statusEl.className = 'fx-status js-fx-status';
        }
      }

      var apiTimeEl = bar.querySelector('.js-fx-api-time');
      if (apiTimeEl) {
        apiTimeEl.textContent = fxState.apiDate ? tr('fx.meta.apiDate', { date: fxState.apiDate }) : '';
      }

      var fetchTimeEl = bar.querySelector('.js-fx-fetch-time');
      if (fetchTimeEl) {
        fetchTimeEl.textContent = fxState.lastFetchTime ? tr('fx.meta.lastUpdate', { time: fxState.lastFetchTime }) : '';
      }
    });
  }

  function refreshFxLanguageUI() {
    if (!fxState) return;
    renderFxBars();
    updateServiceCardRates();
    rerenderActiveQuotes();
  }

  function syncCurrencyFromPrefs(code) {
    if (!fxState || !fxCurrencies) return;
    if (fxCurrencies[code] && fxState.currency !== code) {
      fxState.currency = code;
      refreshFxLanguageUI();
    }
  }

  function setCurrency(code, persist) {
    if (!fxCurrencies[code]) return;
    fxState.currency = code;
    if (persist !== false) {
      writePrefs({ currency: code });
    }
    refreshFxLanguageUI();
  }

  function fetchExchangeRates(showLoading) {
    if (fxState.isFetching) return Promise.resolve();
    fxState.isFetching = true;
    if (showLoading) {
      fxState.statusType = 'loading';
      fxState.statusKey = 'fx.status.loading';
    }
    renderFxBars();

    return TunaFx.fetchRates()
      .then(function(parsed) {
        fxState.rates = parsed.rates;
        fxState.apiDate = parsed.apiDate;
        try {
          fxState.lastFetchTime = new Date().toLocaleTimeString(getLocaleTag(), {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
          });
        } catch (e) {
          fxState.lastFetchTime = new Date().toTimeString().slice(0, 8);
        }
        fxState.statusType = '';
        fxState.statusKey = '';
      })
      .catch(function() {
        fxState.statusType = 'error';
        fxState.statusKey = fxState.rates ? 'fx.status.staleError' : 'fx.status.error';
      })
      .finally(function() {
        fxState.isFetching = false;
        refreshFxLanguageUI();
      });
  }

  function setupQuoteForm(config) {
    var form = document.getElementById(config.formId);
    if (!form) return;

    var nameEl = document.getElementById(config.nameId);
    var emailEl = document.getElementById(config.emailId);
    var originEl = document.getElementById(config.originId);
    var destEl = document.getElementById(config.destId);
    var serviceEl = document.getElementById(config.serviceId);
    var weightEl = document.getElementById(config.weightId);
    var feedbackEl = document.getElementById(config.feedbackId);
    var resultEl = document.getElementById(config.resultId);

    form.addEventListener('submit', function(e) {
      e.preventDefault();
      clearFormErrors(form);
      hideFormFeedback(feedbackEl);

      var name = nameEl ? nameEl.value.trim() : '';
      var email = emailEl ? emailEl.value.trim() : '';
      var origin = originEl ? originEl.value.trim() : '';
      var destination = destEl ? destEl.value.trim() : '';
      var serviceKey = serviceEl ? serviceEl.value : 'express';
      var weight = weightEl ? parseFloat(weightEl.value) : NaN;

      var errors = [];
      if (name.length < 2) {
        errors.push(tr('err.nameMin'));
        markInputError(nameEl);
      }
      if (!isValidEmail(email)) {
        errors.push(tr('err.emailInvalid'));
        markInputError(emailEl);
      }
      if (origin.length < 2) {
        errors.push(tr('err.originEmpty'));
        markInputError(originEl);
      }
      if (destination.length < 2) {
        errors.push(tr('err.destEmpty'));
        markInputError(destEl);
      }
      if (isNaN(weight) || weight <= 0) {
        errors.push(tr('err.weightInvalid'));
        markInputError(weightEl);
      }

      if (errors.length > 0) {
        if (resultEl) {
          resultEl.style.display = 'none';
          resultEl._lastQuoteData = null;
        }
        showFormFeedback(feedbackEl, 'error', errors.join(' '));
        return;
      }

      if (resultEl) {
        var quoteData = {
          name: name,
          email: email,
          origin: origin,
          destination: destination,
          serviceKey: serviceKey,
          weight: weight,
          quoteNo: makeQuoteNumber(),
          mailStatus: isEmailConfigured() ? 'sending' : 'off'
        };
        resultEl._lastQuoteData = quoteData;
        renderQuoteResultBox(resultEl, quoteData);

        if (quoteData.mailStatus === 'sending') {
          var submitBtn = form.querySelector('button[type="submit"]');
          if (submitBtn) submitBtn.disabled = true;
          sendQuoteEmails(quoteData).then(function() {
            quoteData.mailStatus = 'sent';
          }).catch(function() {
            quoteData.mailStatus = 'failed';
          }).then(function() {
            if (submitBtn) submitBtn.disabled = false;
            if (resultEl._lastQuoteData === quoteData) renderQuoteResultBox(resultEl, quoteData);
          });
        }
      }
    });
  }

  const quoteModal = document.getElementById('quoteModal');
  const quoteModalClose = document.getElementById('quoteModalClose');
  const openQuoteBtn = document.getElementById('openQuoteBtn');
  const quoteForm = document.getElementById('quoteForm');
  const quoteResult = document.getElementById('quoteResult');
  const quoteFeedback = document.getElementById('quoteFeedback');

  function openQuote() {
    if (quoteModal) {
      quoteModal.classList.add('active');
      document.body.classList.add('modal-open');
      if (quoteResult) {
        quoteResult.style.display = 'none';
        quoteResult._lastQuoteData = null;
      }
      if (quoteForm) {
        quoteForm.reset();
        clearFormErrors(quoteForm);
      }
      if (typeof prefillUserFields === 'function' && typeof getActiveSession === 'function') {
        prefillUserFields(getActiveSession());
      }
      hideFormFeedback(quoteFeedback);
      refreshFxLanguageUI();
      if (!fxState.rates || fxState.statusType === 'error') {
        fetchExchangeRates(true);
      }
    }
  }

  function isFxActiveOnScreen() {
    if (document.querySelector('.fx-bar:not(.fx-bar-compact)')) return true;
    return Boolean(quoteModal && quoteModal.classList.contains('active'));
  }

  function initFxEngine() {
    var bars = document.querySelectorAll('.js-fx-bar');
    if (!bars.length) return;

    bars.forEach(function(bar) {
      var sel = bar.querySelector('.js-fx-currency');
      if (sel) {
        sel.addEventListener('change', function() {
          setCurrency(sel.value, true);
        });
      }

      var refreshBtn = bar.querySelector('.js-fx-refresh');
      if (refreshBtn) {
        refreshBtn.addEventListener('click', function() {
          fetchExchangeRates(true);
        });
      }
    });

    refreshFxLanguageUI();
    fetchExchangeRates(true);
  }

  initFxEngine();

  function closeQuote() {
    if (quoteModal) {
      quoteModal.classList.remove('active');
      document.body.classList.remove('modal-open');
    }
  }

  if (openQuoteBtn) {
    openQuoteBtn.addEventListener('click', function(e) {
      var pageCalc = document.getElementById('quoteCalculatorSection');
      if (pageCalc) {
        e.preventDefault();
        pageCalc.scrollIntoView({ behavior: 'smooth' });
      } else if (quoteModal) {
        e.preventDefault();
        openQuote();
      }
    });
  }

  document.querySelectorAll('a[href="#quote"]').forEach(function(el) {
    el.addEventListener('click', function(e) {
      e.preventDefault();
      openQuote();
    });
  });

  if (quoteModalClose && quoteModal) {
    quoteModalClose.addEventListener('click', closeQuote);
    quoteModal.addEventListener('click', function(e) {
      if (e.target === quoteModal) closeQuote();
    });
  }

  setupQuoteForm({
    formId: 'quoteForm',
    nameId: 'quoteName',
    emailId: 'quoteEmail',
    originId: 'quoteOrigin',
    destId: 'quoteDestination',
    serviceId: 'quoteService',
    weightId: 'quoteWeight',
    feedbackId: 'quoteFeedback',
    resultId: 'quoteResult'
  });

  setupQuoteForm({
    formId: 'pageQuoteForm',
    nameId: 'pQuoteName',
    emailId: 'pQuoteEmail',
    originId: 'pQuoteOrigin',
    destId: 'pQuoteDestination',
    serviceId: 'pQuoteService',
    weightId: 'pQuoteWeight',
    feedbackId: 'pQuoteFeedback',
    resultId: 'pQuoteResult'
  });

  var serviceCards = document.querySelectorAll('.service-card[data-service]');
  var pageServiceSelect = document.getElementById('pQuoteService');

  function selectServiceCard(serviceName) {
    if (!serviceCards.length) return;
    serviceCards.forEach(function(card) {
      card.classList.toggle('selected', card.dataset.service === serviceName);
    });
    if (pageServiceSelect && serviceRates[serviceName]) {
      pageServiceSelect.value = serviceName;
    }
  }

  if (serviceCards.length && pageServiceSelect) {
    serviceCards.forEach(function(card) {
      card.addEventListener('click', function() {
        selectServiceCard(card.dataset.service);
        var calcSection = document.getElementById('quoteCalculatorSection');
        if (calcSection) calcSection.scrollIntoView({ behavior: 'smooth' });
      });
    });

    pageServiceSelect.addEventListener('change', function() {
      selectServiceCard(pageServiceSelect.value);
    });

    var urlParams = new URLSearchParams(window.location.search);
    var requestedService = urlParams.get('service');
    if (requestedService && serviceRates[requestedService]) {
      selectServiceCard(requestedService);
    }
  }

  var AUTH_USERS_KEY = 'tuna_users_v1';
  var AUTH_SESSION_KEY = 'tuna_session_v1';
  var AUTH_REMEMBER_EMAIL_KEY = 'tuna_remember_email';

  var loginModal = document.getElementById('loginModal');
  var loginModalClose = document.getElementById('loginModalClose');
  var registerModal = document.getElementById('registerModal');
  var registerModalClose = document.getElementById('registerModalClose');

  var openLoginBtn = document.getElementById('openLoginBtn');
  var openRegisterBtn = document.getElementById('openRegisterBtn');
  var mobileLoginBtn = document.getElementById('mobileLoginBtn');
  var mobileRegisterBtn = document.getElementById('mobileRegisterBtn');
  var switchToRegister = document.getElementById('switchToRegister');
  var switchToLogin = document.getElementById('switchToLogin');

  function getRegisteredUsers() {
    try {
      var raw = localStorage.getItem(AUTH_USERS_KEY);
      var list = raw ? JSON.parse(raw) : [];
      return Array.isArray(list) ? list : [];
    } catch (e) {
      return [];
    }
  }

  function saveRegisteredUsers(users) {
    try {
      localStorage.setItem(AUTH_USERS_KEY, JSON.stringify(users));
    } catch (e) {}
  }

  function getActiveSession() {
    try {
      var fromLocal = localStorage.getItem(AUTH_SESSION_KEY);
      if (fromLocal) return JSON.parse(fromLocal);
    } catch (e) {}
    try {
      var fromSession = sessionStorage.getItem(AUTH_SESSION_KEY);
      if (fromSession) return JSON.parse(fromSession);
    } catch (e) {}
    return null;
  }

  function saveActiveSession(user, remember) {
    var sessionData = {
      name: user.name,
      email: user.email,
      company: user.company || ''
    };
    try {
      localStorage.removeItem(AUTH_SESSION_KEY);
      sessionStorage.removeItem(AUTH_SESSION_KEY);
      if (remember) {
        localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(sessionData));
        localStorage.setItem(AUTH_REMEMBER_EMAIL_KEY, user.email);
      } else {
        sessionStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(sessionData));
        localStorage.removeItem(AUTH_REMEMBER_EMAIL_KEY);
      }
    } catch (e) {}
  }

  function clearActiveSession() {
    try {
      localStorage.removeItem(AUTH_SESSION_KEY);
      sessionStorage.removeItem(AUTH_SESSION_KEY);
    } catch (e) {}
  }

  function prefillUserFields(session) {
    if (!session) return;
    [
      ['quoteName', 'quoteEmail'],
      ['pQuoteName', 'pQuoteEmail'],
      ['contactName', 'contactEmail']
    ].forEach(function(pair) {
      var nameInput = document.getElementById(pair[0]);
      var emailInput = document.getElementById(pair[1]);
      if (nameInput && !nameInput.value.trim()) nameInput.value = session.name;
      if (emailInput && !emailInput.value.trim()) emailInput.value = session.email;
    });
  }

  function updateAuthUI() {
    if (typeof AUTH_SESSION_KEY === 'undefined') return;
    var session = getActiveSession();

    if (openLoginBtn) {
      var loginIcon = openLoginBtn.querySelector('svg');
      openLoginBtn.classList.toggle('is-logged-in', Boolean(session));
      openLoginBtn.textContent = '\u00a0' + (session ? session.name : tr('nav.signin'));
      if (loginIcon) openLoginBtn.insertBefore(loginIcon, openLoginBtn.firstChild);
    }

    if (openRegisterBtn) {
      openRegisterBtn.classList.toggle('is-logout', Boolean(session));
      openRegisterBtn.textContent = session ? tr('nav.logout') : tr('nav.register');
    }

    if (mobileLoginBtn) {
      mobileLoginBtn.textContent = session ? session.name : tr('nav.signin');
    }

    if (mobileRegisterBtn) {
      mobileRegisterBtn.textContent = session ? tr('nav.logout') : tr('nav.register');
    }

    prefillUserFields(session);
  }

  function logoutUser() {
    clearActiveSession();
    updateAuthUI();
    closeMobileMenuIfOpen();
  }

  function closeMobileMenuIfOpen() {
    if (navMenu && navMenu.classList.contains('active')) {
      navMenu.classList.remove('active');
      if (mobileOverlay) mobileOverlay.classList.remove('active');
      if (navHamburger) navHamburger.classList.remove('active');
      document.body.classList.remove('menu-open');
    }
  }

  function openLogin(e) {
    if (e) e.preventDefault();
    if (registerModal) registerModal.classList.remove('active');
    if (loginModal) {
      var form = document.getElementById('loginForm');
      clearFormErrors(form);
      hideFormFeedback(document.getElementById('loginFeedback'));
      var emailEl = document.getElementById('loginEmail');
      var passEl = document.getElementById('loginPassword');
      var rememberEl = document.getElementById('loginRemember');
      if (passEl) passEl.value = '';
      try {
        var remembered = localStorage.getItem(AUTH_REMEMBER_EMAIL_KEY);
        if (remembered && emailEl && !emailEl.value.trim()) {
          emailEl.value = remembered;
        }
        if (rememberEl) rememberEl.checked = Boolean(remembered);
      } catch (err) {}
      loginModal.classList.add('active');
      document.body.classList.add('modal-open');
    }
    closeMobileMenuIfOpen();
  }

  function openRegister(e) {
    if (e) e.preventDefault();
    if (loginModal) loginModal.classList.remove('active');
    if (registerModal) {
      clearFormErrors(document.getElementById('registerForm'));
      hideFormFeedback(document.getElementById('registerFeedback'));
      registerModal.classList.add('active');
      document.body.classList.add('modal-open');
    }
    closeMobileMenuIfOpen();
  }

  function closeLogin() {
    if (loginModal) loginModal.classList.remove('active');
    document.body.classList.remove('modal-open');
  }

  function closeRegister() {
    if (registerModal) registerModal.classList.remove('active');
    document.body.classList.remove('modal-open');
  }

  if (openLoginBtn) {
    openLoginBtn.addEventListener('click', function(e) {
      if (getActiveSession()) {
        e.preventDefault();
        return;
      }
      openLogin(e);
    });
  }
  if (mobileLoginBtn) {
    mobileLoginBtn.addEventListener('click', function(e) {
      if (getActiveSession()) {
        e.preventDefault();
        closeMobileMenuIfOpen();
        return;
      }
      openLogin(e);
    });
  }
  if (openRegisterBtn) {
    openRegisterBtn.addEventListener('click', function(e) {
      if (getActiveSession()) {
        e.preventDefault();
        logoutUser();
        return;
      }
      openRegister(e);
    });
  }
  if (mobileRegisterBtn) {
    mobileRegisterBtn.addEventListener('click', function(e) {
      if (getActiveSession()) {
        e.preventDefault();
        logoutUser();
        return;
      }
      openRegister(e);
    });
  }
  if (switchToRegister) switchToRegister.addEventListener('click', openRegister);
  if (switchToLogin) switchToLogin.addEventListener('click', openLogin);

  if (loginModalClose) loginModalClose.addEventListener('click', closeLogin);
  if (loginModal) loginModal.addEventListener('click', function(e) {
    if (e.target === loginModal) closeLogin();
  });

  if (registerModalClose) registerModalClose.addEventListener('click', closeRegister);
  if (registerModal) registerModal.addEventListener('click', function(e) {
    if (e.target === registerModal) closeRegister();
  });

  var loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', function(e) {
      e.preventDefault();
      clearFormErrors(loginForm);
      var emailEl = document.getElementById('loginEmail');
      var passEl = document.getElementById('loginPassword');
      var rememberEl = document.getElementById('loginRemember');
      var feedbackEl = document.getElementById('loginFeedback');

      var email = emailEl ? emailEl.value.trim().toLowerCase() : '';
      var password = passEl ? passEl.value : '';
      var remember = Boolean(rememberEl && rememberEl.checked);
      var errors = [];

      if (!isValidEmail(email)) {
        errors.push(tr('err.emailInvalid'));
        markInputError(emailEl);
      }
      if (password.length < 8) {
        errors.push(tr('err.loginPass'));
        markInputError(passEl);
      }

      if (errors.length > 0) {
        showFormFeedback(feedbackEl, 'error', errors.join(' '));
        return;
      }

      var users = getRegisteredUsers();
      var matchedUser = users.find(function(u) {
        return u.email === email;
      });

      if (!matchedUser) {
        markInputError(emailEl);
        showFormFeedback(feedbackEl, 'error', tr('err.userNotFound'));
        return;
      }

      if (matchedUser.password !== password) {
        markInputError(passEl);
        showFormFeedback(feedbackEl, 'error', tr('err.wrongPassword'));
        return;
      }

      saveActiveSession(matchedUser, remember);
      updateAuthUI();
      showFormFeedback(feedbackEl, 'success', tr('ok.login', { name: matchedUser.name }));
      setTimeout(function() {
        closeLogin();
      }, 900);
    });
  }

  var registerForm = document.getElementById('registerForm');
  if (registerForm) {
    registerForm.addEventListener('submit', function(e) {
      e.preventDefault();
      clearFormErrors(registerForm);
      var nameEl = document.getElementById('regName');
      var emailEl = document.getElementById('regEmail');
      var phoneEl = document.getElementById('regPhone');
      var companyEl = document.getElementById('regCompany');
      var passEl = document.getElementById('regPassword');
      var passConfirmEl = document.getElementById('regPasswordConfirm');
      var termsEl = document.getElementById('regTerms');
      var feedbackEl = document.getElementById('registerFeedback');

      var name = nameEl ? nameEl.value.trim() : '';
      var email = emailEl ? emailEl.value.trim().toLowerCase() : '';
      var phone = phoneEl ? phoneEl.value.trim() : '';
      var company = companyEl ? companyEl.value.trim() : '';
      var password = passEl ? passEl.value : '';
      var passwordConfirm = passConfirmEl ? passConfirmEl.value : '';
      var errors = [];

      if (name.length < 2) {
        errors.push(tr('err.nameMin'));
        markInputError(nameEl);
      }
      if (!isValidEmail(email)) {
        errors.push(tr('err.emailInvalid'));
        markInputError(emailEl);
      }
      if (phone && !isValidPhone(phone)) {
        errors.push(tr('err.phoneInvalid'));
        markInputError(phoneEl);
      }
      if (password.length < 8) {
        errors.push(tr('err.regPass'));
        markInputError(passEl);
      }
      if (password !== passwordConfirm) {
        errors.push(tr('err.regPassMatch'));
        markInputError(passConfirmEl);
      }
      if (termsEl && !termsEl.checked) {
        errors.push(tr('err.regTerms'));
      }

      if (errors.length > 0) {
        showFormFeedback(feedbackEl, 'error', errors.join(' '));
        return;
      }

      var users = getRegisteredUsers();
      var exists = users.some(function(u) {
        return u.email === email;
      });
      if (exists) {
        markInputError(emailEl);
        showFormFeedback(feedbackEl, 'error', tr('err.emailExists'));
        return;
      }

      users.push({
        name: name,
        email: email,
        phone: phone,
        company: company,
        password: password,
        createdAt: new Date().toISOString()
      });
      saveRegisteredUsers(users);

      var loginEmailEl = document.getElementById('loginEmail');
      if (loginEmailEl) loginEmailEl.value = email;

      showFormFeedback(feedbackEl, 'success', tr('ok.register', { name: name }));
      registerForm.reset();
    });
  }

  updateAuthUI();

  var contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', function(e) {
      e.preventDefault();
      clearFormErrors(contactForm);
      var nameEl = document.getElementById('contactName');
      var emailEl = document.getElementById('contactEmail');
      var msgEl = document.getElementById('contactMessage');
      var feedbackEl = document.getElementById('contactFeedback');

      var name = nameEl ? nameEl.value.trim() : '';
      var email = emailEl ? emailEl.value.trim() : '';
      var message = msgEl ? msgEl.value.trim() : '';
      var errors = [];

      if (name.length < 2) {
        errors.push(tr('err.nameMin'));
        markInputError(nameEl);
      }
      if (!isValidEmail(email)) {
        errors.push(tr('err.emailInvalid'));
        markInputError(emailEl);
      }
      if (message.length < 10) {
        errors.push(tr('err.contactMsg'));
        markInputError(msgEl);
      }

      if (errors.length > 0) {
        showFormFeedback(feedbackEl, 'error', errors.join(' '));
        return;
      }

      showFormFeedback(feedbackEl, 'success', tr('ok.contact', { name: name }));
      contactForm.reset();
    });
  }

  var BRANCHES = [
    { city: 'İstanbul', district: 'Levent', address: 'Büyükdere Cad. No: 185, Levent', phone: '+90 (212) 800 45 00', hq: true },
    { city: 'İstanbul', district: 'Kadıköy', address: 'Bahariye Cad. No: 42, Kadıköy', phone: '+90 (216) 555 01 20' },
    { city: 'Ankara', district: 'Çankaya', address: 'Atatürk Bulvarı No: 118, Çankaya', phone: '+90 (312) 555 02 30' },
    { city: 'İzmir', district: 'Alsancak', address: 'Kıbrıs Şehitleri Cad. No: 27, Alsancak', phone: '+90 (232) 555 03 40' },
    { city: 'Bursa', district: 'Nilüfer', address: 'FSM Bulvarı No: 15, Nilüfer', phone: '+90 (224) 555 04 50' },
    { city: 'Antalya', district: 'Muratpaşa', address: 'Güllük Cad. No: 63, Muratpaşa', phone: '+90 (242) 555 05 60' }
  ];

  function normalizeSearch(text) {
    return String(text).toLocaleLowerCase('tr')
      .replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g')
      .replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c');
  }

  function renderBranches() {
    var listEl = document.getElementById('branchList');
    if (!listEl || !BRANCHES) return;
    var searchEl = document.getElementById('branchSearch');
    var countEl = document.getElementById('branchCount');
    var query = normalizeSearch(searchEl ? searchEl.value.trim() : '');

    var matches = BRANCHES.filter(function(b) {
      return !query || normalizeSearch(b.city + ' ' + b.district + ' ' + b.address).indexOf(query) !== -1;
    });

    listEl.innerHTML = '';
    matches.forEach(function(b) {
      var li = document.createElement('li');
      li.className = 'branch-item';

      var head = document.createElement('h4');
      head.textContent = b.city + ' — ' + b.district;
      if (b.hq) {
        var badge = document.createElement('span');
        badge.className = 'branch-badge';
        badge.textContent = tr('branch.hq');
        head.appendChild(badge);
      }

      var addr = document.createElement('a');
      addr.className = 'contact-link';
      addr.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(b.address + ' ' + b.city);
      addr.target = '_blank';
      addr.rel = 'noopener noreferrer';
      addr.textContent = b.address + ', ' + b.city;
      addr.title = tr('branch.map');

      var phone = document.createElement('a');
      phone.className = 'contact-link';
      phone.href = 'tel:' + b.phone.replace(/[^\d+]/g, '');
      phone.textContent = b.phone;

      var hours = document.createElement('span');
      hours.className = 'branch-hours';
      hours.textContent = tr('branch.hours');

      var p1 = document.createElement('p');
      p1.appendChild(addr);
      var p2 = document.createElement('p');
      p2.appendChild(phone);
      p2.appendChild(document.createTextNode(' · '));
      p2.appendChild(hours);

      li.appendChild(head);
      li.appendChild(p1);
      li.appendChild(p2);
      listEl.appendChild(li);
    });

    if (countEl) {
      countEl.textContent = matches.length ? tr('branch.count', { n: matches.length }) : tr('branch.none');
    }
  }

  var branchSearchEl = document.getElementById('branchSearch');
  if (branchSearchEl) {
    branchSearchEl.addEventListener('input', renderBranches);
  }
  renderBranches();

  function localDateString(d) {
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + day;
  }

  var courierForm = document.getElementById('courierForm');
  if (courierForm) {
    var courierDateEl = document.getElementById('courierDate');
    var todayStr = localDateString(new Date());
    if (courierDateEl) courierDateEl.min = todayStr;

    courierForm.addEventListener('submit', function(e) {
      e.preventDefault();
      clearFormErrors(courierForm);
      var nameEl = document.getElementById('courierName');
      var phoneEl = document.getElementById('courierPhone');
      var addressEl = document.getElementById('courierAddress');
      var feedbackEl = document.getElementById('courierFeedback');

      var name = nameEl.value.trim();
      var phone = phoneEl.value.trim();
      var address = addressEl.value.trim();
      var date = courierDateEl.value;
      var errors = [];

      if (name.length < 2) {
        errors.push(tr('err.nameMin'));
        markInputError(nameEl);
      }
      if (!isValidPhone(phone)) {
        errors.push(tr('err.phoneInvalid'));
        markInputError(phoneEl);
      }
      if (address.length < 10) {
        errors.push(tr('err.courierAddress'));
        markInputError(addressEl);
      }
      if (!date || date < todayStr) {
        errors.push(tr('err.courierDate'));
        markInputError(courierDateEl);
      }

      if (errors.length > 0) {
        showFormFeedback(feedbackEl, 'error', errors.join(' '));
        return;
      }

      var parts = date.split('-');
      var prettyDate = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]))
        .toLocaleDateString(getLocaleTag(), { day: 'numeric', month: 'long', year: 'numeric' });
      var requestNo = 'KRY-' + date.replace(/-/g, '') + '-' + String(Math.floor(1000 + Math.random() * 9000));
      showFormFeedback(feedbackEl, 'success', tr('ok.courier', { name: name, no: requestNo, date: prettyDate }));
      courierForm.reset();
    });
  }

  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
      if (trackingModal && trackingModal.classList.contains('active')) {
        trackingModal.classList.remove('active');
        document.body.classList.remove('modal-open');
      }
      if (quoteModal && quoteModal.classList.contains('active')) {
        closeQuote();
      }
      if (loginModal && loginModal.classList.contains('active')) {
        closeLogin();
      }
      if (registerModal && registerModal.classList.contains('active')) {
        closeRegister();
      }
    }
  });

});
