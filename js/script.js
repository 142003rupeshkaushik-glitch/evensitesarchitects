/* =====================================================================
   EVEN SIGHTS ARCHITECTS — Interactions
   Vanilla JS · no dependencies
   ===================================================================== */
(function () {
  'use strict';

  /* ---------------------------------------------------------------
     CONFIGURATION
     FORM_ENDPOINT: set to a form backend URL that accepts JSON POSTs
     (e.g. Formspree "https://formspree.io/f/xxxxxxx", Getform, a custom
     API). While empty, enquiries are handed over to WhatsApp instead —
     nothing is ever reported as "sent" unless the endpoint confirms it.
     --------------------------------------------------------------- */
  var CONFIG = {
    FORM_ENDPOINT: '',
    WHATSAPP_NUMBER: '917056383759',
    PHONE_DISPLAY: '+91 70563 83759'
  };

  var doc = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  function waLink(message) {
    return 'https://wa.me/' + CONFIG.WHATSAPP_NUMBER + (message ? '?text=' + encodeURIComponent(message) : '');
  }

  /* ---------- Page loaded: hero entrance ---------- */
  function markLoaded() { doc.classList.add('is-loaded'); }
  var heroImg = $('.hero__media img');
  if (heroImg && !heroImg.complete) {
    heroImg.addEventListener('load', markLoaded, { once: true });
    heroImg.addEventListener('error', markLoaded, { once: true });
    setTimeout(markLoaded, 1800); // never hold the headline back for a slow image
  } else {
    requestAnimationFrame(markLoaded);
  }

  /* ---------- WhatsApp links with section-specific messages ---------- */
  $$('[data-wa]').forEach(function (a) { a.href = waLink(a.getAttribute('data-wa')); });

  /* ---------- Year ---------- */
  var yearEl = $('[data-year]');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Header state on scroll ---------- */
  var header = $('[data-header]');
  var toTop = $('[data-to-top]');
  var ticking = false;
  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    header.classList.toggle('is-scrolled', y > 40);
    if (toTop) toTop.classList.toggle('is-visible', y > window.innerHeight * 0.9);
    updateTimeline();
    updateBands();
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });

  /* ---------- Back to top ---------- */
  if (toTop) {
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
      var brand = $('.brand');
      if (brand) brand.focus({ preventScroll: true });
    });
  }

  /* ---------- Current section in navigation ---------- */
  var navLinks = $$('.primary-nav a');
  if ('IntersectionObserver' in window && navLinks.length) {
    var map = {};
    navLinks.forEach(function (l) { map[l.getAttribute('href').slice(1)] = l; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        navLinks.forEach(function (l) { l.classList.remove('is-current'); l.removeAttribute('aria-current'); });
        var link = map[e.target.id];
        if (link) { link.classList.add('is-current'); link.setAttribute('aria-current', 'true'); }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(map).forEach(function (id) { var s = document.getElementById(id); if (s) spy.observe(s); });
  }

  /* ---------- Mobile menu ---------- */
  var toggle = $('[data-menu-toggle]');
  var menu = $('[data-mobile-menu]');
  var menuLabel = $('[data-menu-label]');
  function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    menuLabel.textContent = open ? 'Close menu' : 'Open menu';
    document.body.classList.toggle('menu-open', open);
    document.body.classList.toggle('is-locked', open);
    if (open) {
      menu.hidden = false;
      requestAnimationFrame(function () { menu.classList.add('is-open'); });
      var first = $('a', menu);
      if (first) setTimeout(function () { first.focus(); }, 60);
    } else {
      menu.classList.remove('is-open');
      setTimeout(function () { if (!menu.classList.contains('is-open')) menu.hidden = true; }, reduceMotion ? 0 : 450);
    }
  }
  if (toggle && menu) {
    toggle.addEventListener('click', function () { setMenu(toggle.getAttribute('aria-expanded') !== 'true'); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) {
      if (toggle.getAttribute('aria-expanded') !== 'true') return;
      if (e.key === 'Escape') { setMenu(false); toggle.focus(); }
      if (e.key === 'Tab') {
        // keep focus within the toggle + menu while open
        var items = [toggle].concat($$('a, button', menu));
        var idx = items.indexOf(document.activeElement);
        if (e.shiftKey && idx <= 0) { e.preventDefault(); items[items.length - 1].focus(); }
        else if (!e.shiftKey && idx === items.length - 1) { e.preventDefault(); items[0].focus(); }
      }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth >= 1024 && toggle.getAttribute('aria-expanded') === 'true') setMenu(false);
    });
  }

  /* ---------- Scroll reveals (restrained, once) ---------- */
  var revealEls = $$('[data-reveal], [data-reveal-image]');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var revealer = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-visible'); revealer.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.08 });
    revealEls.forEach(function (el) { revealer.observe(el); });
    // Failsafe: never leave content hidden if an observer callback is missed.
    window.addEventListener('load', function () {
      setTimeout(function () {
        revealEls.forEach(function (el) {
          var r = el.getBoundingClientRect();
          if (r.top < window.innerHeight && r.bottom > 0) el.classList.add('is-visible');
        });
      }, 2500);
    });
  }

  /* ---------- Services: live image stage ---------- */
  var services = $$('[data-service]');
  var stageImgs = $$('[data-stage]');
  var lockUntil = 0;
  function activateService(i, force) {
    if (!force && Date.now() < lockUntil) return;
    services.forEach(function (s, n) { s.classList.toggle('is-active', n === i); });
    stageImgs.forEach(function (img, n) { img.classList.toggle('is-active', n === i); });
  }
  services.forEach(function (s, i) {
    s.addEventListener('mouseenter', function () { activateService(i); });
    s.addEventListener('focusin', function () { activateService(i); });
  });
  if ('IntersectionObserver' in window && services.length) {
    var svcSpy = new IntersectionObserver(function (entries) {
      if (!window.matchMedia('(min-width: 1024px)').matches) return;
      entries.forEach(function (e) { if (e.isIntersecting) activateService(services.indexOf(e.target)); });
    }, { rootMargin: '-48% 0px -48% 0px' });
    services.forEach(function (s) { svcSpy.observe(s); });
  }
  // Footer service links highlight the chosen service
  $$('[data-service-link]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var i = parseInt(a.getAttribute('data-service-link'), 10);
      activateService(i, true);
      lockUntil = Date.now() + 1500;
      var target = services[i];
      if (target) {
        setTimeout(function () {
          target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
          var link = $('.service__link', target);
          if (link) link.focus({ preventScroll: true });
        }, 20);
      }
    });
  });

  /* ---------- Portfolio filters ---------- */
  var filterBtns = $$('[data-filter]');
  var items = $$('.gallery__item');
  var filterStatus = $('[data-filter-status]');
  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var cat = btn.getAttribute('data-filter');
      filterBtns.forEach(function (b) {
        var on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      var count = 0;
      items.forEach(function (it) {
        var show = cat === 'all' || it.getAttribute('data-cat').split(' ').indexOf(cat) > -1;
        if (show) {
          count++;
          var wasHidden = it.classList.contains('is-hidden');
          it.classList.remove('is-hidden');
          if (wasHidden && !reduceMotion) {
            it.classList.add('is-entering');
            requestAnimationFrame(function () { requestAnimationFrame(function () { it.classList.remove('is-entering'); }); });
          }
        } else {
          it.classList.add('is-hidden');
        }
      });
      if (filterStatus) filterStatus.textContent = 'Showing ' + count + ' ' + (count === 1 ? 'image' : 'images') + (cat === 'all' ? '' : ' in ' + btn.textContent.trim());
    });
  });

  /* ---------- Lightbox ---------- */
  var lb = $('[data-lightbox]');
  var lbImg = $('[data-lb-img]');
  var lbTag = $('[data-lb-tag]');
  var lbTitle = $('[data-lb-title]');
  var lbCount = $('[data-lb-count]');
  var lbClose = $('[data-lb-close]');
  var lbPrev = $('[data-lb-prev]');
  var lbNext = $('[data-lb-next]');
  var lbList = [];
  var lbIndex = 0;
  var lbReturnFocus = null;

  function visibleButtons() {
    return $$('.gallery__item:not(.is-hidden) .gallery__btn');
  }
  function showLb(i) {
    lbIndex = (i + lbList.length) % lbList.length;
    var btn = lbList[lbIndex];
    var thumb = $('img', btn);
    lbImg.classList.add('is-loading');
    lbImg.onload = function () { lbImg.classList.remove('is-loading'); };
    lbImg.src = btn.getAttribute('data-full');
    lbImg.alt = thumb.alt;
    lbTag.textContent = $('.gallery__tag', btn).textContent;
    lbTitle.textContent = $('.gallery__title', btn).textContent;
    lbCount.textContent = (lbIndex + 1) + ' / ' + lbList.length;
    // preload neighbour
    var next = lbList[(lbIndex + 1) % lbList.length];
    if (next) { var pre = new Image(); pre.src = next.getAttribute('data-full'); }
  }
  function openLb(btn) {
    lbList = visibleButtons();
    lbReturnFocus = btn;
    lb.hidden = false;
    document.body.classList.add('is-locked');
    requestAnimationFrame(function () { lb.classList.add('is-open'); });
    showLb(lbList.indexOf(btn));
    lbClose.focus();
  }
  function closeLb() {
    lb.classList.remove('is-open');
    document.body.classList.remove('is-locked');
    setTimeout(function () { lb.hidden = true; lbImg.removeAttribute('src'); }, reduceMotion ? 0 : 400);
    if (lbReturnFocus) lbReturnFocus.focus();
  }
  if (lb) {
    $$('.gallery__btn').forEach(function (btn) {
      btn.addEventListener('click', function () { openLb(btn); });
    });
    lbClose.addEventListener('click', closeLb);
    lbPrev.addEventListener('click', function () { showLb(lbIndex - 1); });
    lbNext.addEventListener('click', function () { showLb(lbIndex + 1); });
    lb.addEventListener('click', function (e) {
      if (e.target === lb || e.target.classList.contains('lightbox__inner')) closeLb();
    });
    document.addEventListener('keydown', function (e) {
      if (lb.hidden) return;
      if (e.key === 'Escape') { e.preventDefault(); closeLb(); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); showLb(lbIndex + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); showLb(lbIndex - 1); }
      else if (e.key === 'Tab') {
        var f = [lbClose, lbPrev, lbNext];
        var i = f.indexOf(document.activeElement);
        e.preventDefault();
        f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
      }
    });
    // touch swipe
    var sx = null;
    lb.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) {
      if (sx === null) return;
      var dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 50) showLb(lbIndex + (dx < 0 ? 1 : -1));
      sx = null;
    });
  }

  /* ---------- Interiors rail ---------- */
  var rail = $('[data-rail]');
  if (rail) {
    var step = function () { var r = $('.room', rail); return r ? r.getBoundingClientRect().width + 24 : 400; };
    var b = reduceMotion ? 'auto' : 'smooth';
    $('[data-rail-prev]').addEventListener('click', function () { rail.scrollBy({ left: -step(), behavior: b }); });
    $('[data-rail-next]').addEventListener('click', function () { rail.scrollBy({ left: step(), behavior: b }); });
  }

  /* ---------- Process timeline (scroll-linked, restrained) ---------- */
  var timeline = $('[data-timeline]');
  var progress = $('[data-timeline-progress]');
  var steps = $$('[data-step]');
  function updateTimeline() {
    if (!timeline) return;
    var r = timeline.getBoundingClientRect();
    var vh = window.innerHeight;
    if (r.bottom < -200 || r.top > vh + 200) return;
    var vertical = window.innerWidth < 1024;
    var p;
    if (vertical) {
      p = (vh * 0.65 - r.top) / r.height;
    } else {
      p = (vh * 0.85 - r.top) / (vh * 0.55);
    }
    p = Math.max(0, Math.min(1, p));
    if (reduceMotion) p = 1;
    progress.style.transform = vertical ? 'scaleY(' + p + ')' : 'scaleX(' + p + ')';
    steps.forEach(function (s, i) {
      var threshold = vertical ? (s.offsetTop / r.height) : (i / steps.length);
      s.classList.toggle('is-active', p > threshold - 0.001 && p > 0);
    });
  }

  /* ---------- Enquiry form ---------- */
  var form = $('[data-enquiry-form]');
  if (form) {
    var statusEl = $('[data-form-status]');
    var submitBtn = $('[data-submit]');
    var submitLabel = $('[data-submit-label]');

    var rules = {
      name: function (v) {
        if (!v) return 'Please enter your full name.';
        if (v.length < 2) return 'Please enter at least 2 characters.';
        return '';
      },
      phone: function (v) {
        if (!v) return 'Please enter your phone number.';
        var digits = v.replace(/[\s\-().]/g, '');
        if (!/^(?:\+91|91|0)?[6-9]\d{9}$/.test(digits)) return 'Please enter a valid 10-digit Indian mobile number, e.g. +91 98765 43210.';
        return '';
      },
      email: function (v) {
        if (!v) return '';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return 'Please enter a valid email address, e.g. name@example.com.';
        return '';
      },
      projectType: function (v) { return v ? '' : 'Please choose a project type.'; },
      location: function (v) { return v ? '' : 'Please tell us where the project is located.'; },
      description: function (v) {
        if (!v) return 'Please describe your project briefly.';
        if (v.length < 10) return 'Please add a little more detail (at least 10 characters).';
        return '';
      }
    };

    function validateField(input) {
      var rule = rules[input.name];
      if (!rule) return true;
      var msg = rule(input.value.trim());
      var field = input.closest('.field');
      var err = document.getElementById(input.id + '-err');
      field.classList.toggle('has-error', !!msg);
      if (msg) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
      if (err) err.textContent = msg;
      return !msg;
    }

    $$('input, select, textarea', form).forEach(function (input) {
      input.addEventListener('blur', function () { if (input.value.trim() || input.closest('.has-error')) validateField(input); });
      input.addEventListener('input', function () { if (input.closest('.has-error')) validateField(input); });
      input.addEventListener('change', function () { if (input.tagName === 'SELECT') validateField(input); });
    });

    function setStatus(html, isError) {
      statusEl.innerHTML = html;
      statusEl.classList.toggle('is-error', !!isError);
      statusEl.focus({ preventScroll: false });
    }
    function setBusy(busy) {
      submitBtn.disabled = busy;
      submitLabel.textContent = busy ? 'Sending…' : 'Send Enquiry';
    }
    function collect() {
      var d = {};
      $$('input, select, textarea', form).forEach(function (el) { d[el.name] = el.value.trim(); });
      return d;
    }
    function whatsappMessage(d) {
      var lines = [
        'Hello Even Sights Architects, I would like to enquire about a project.',
        '',
        'Name: ' + d.name,
        'Phone: ' + d.phone
      ];
      if (d.email) lines.push('Email: ' + d.email);
      lines.push('Project type: ' + d.projectType);
      lines.push('Location: ' + d.location);
      if (d.plotSize) lines.push('Property / plot size: ' + d.plotSize);
      if (d.budget) lines.push('Approximate budget: ' + d.budget);
      lines.push('', 'Project details: ' + d.description);
      return lines.join('\n');
    }
    function escapeHtml(s) { return s.replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      statusEl.textContent = '';
      var firstInvalid = null;
      Object.keys(rules).forEach(function (name) {
        var el = form.elements[name];
        if (!validateField(el) && !firstInvalid) firstInvalid = el;
      });
      if (firstInvalid) {
        setStatus('Please check the highlighted fields and try again.', true);
        firstInvalid.focus();
        return;
      }

      var data = collect();
      var waUrl = waLink(whatsappMessage(data));

      if (!CONFIG.FORM_ENDPOINT) {
        // No backend configured: hand the enquiry to WhatsApp, honestly.
        var win = window.open(waUrl, '_blank');
        if (win) { try { win.opener = null; } catch (err) { /* ignore */ } }
        setStatus(
          (win === null
            ? 'Your enquiry is ready to send on WhatsApp. '
            : 'We’ve opened WhatsApp with your enquiry pre-filled. Please press <strong>send</strong> in WhatsApp to deliver it. ') +
          '<a href="' + escapeHtml(waUrl) + '" target="_blank" rel="noopener">Open WhatsApp</a> or call <a href="tel:+917056383759">' + CONFIG.PHONE_DISPLAY + '</a>.'
        );
        return;
      }

      setBusy(true);
      fetch(CONFIG.FORM_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(data)
      }).then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        form.reset();
        setStatus('Thank you, ' + escapeHtml(data.name.split(' ')[0]) + '. Your enquiry has been received. We’ll be in touch soon.');
      }).catch(function () {
        setStatus('Sorry, your enquiry could not be sent just now. Please try again, <a href="' + escapeHtml(waUrl) + '" target="_blank" rel="noopener">send it on WhatsApp</a>, or call <a href="tel:+917056383759">' + CONFIG.PHONE_DISPLAY + '</a>.', true);
      }).then(function () { setBusy(false); });
    });
  }

  /* ---------- Hero slideshow (slow crossfade) ---------- */
  var slides = $$('[data-hero-slide]');
  var dots = $$('[data-hero-dot]');
  var slideIndex = 0;
  var slideTimer = null;
  function upgradeSlide(img) {
    // later slides receive their full srcset only when needed
    if (img && img.dataset.srcset) { img.srcset = img.dataset.srcset; img.removeAttribute('data-srcset'); }
  }
  function showSlide(i) {
    slideIndex = (i + slides.length) % slides.length;
    upgradeSlide(slides[slideIndex]);
    slides.forEach(function (sl, n) { sl.classList.toggle('is-active', n === slideIndex); });
    dots.forEach(function (d, n) {
      d.classList.toggle('is-active', n === slideIndex);
      if (n === slideIndex) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current');
    });
    upgradeSlide(slides[(slideIndex + 1) % slides.length]);
  }
  function startSlides() {
    if (reduceMotion || slides.length < 2) return;
    clearInterval(slideTimer);
    slideTimer = setInterval(function () { if (!document.hidden) showSlide(slideIndex + 1); }, 6500);
  }
  if (slides.length > 1) {
    window.addEventListener('load', function () { upgradeSlide(slides[1]); });
    dots.forEach(function (d, n) { d.addEventListener('click', function () { showSlide(n); startSlides(); }); });
    startSlides();
  }

  /* ---------- Image bands: gentle parallax ---------- */
  var bands = $$('.band');
  function updateBands() {
    if (reduceMotion) return;
    var vh = window.innerHeight;
    bands.forEach(function (band) {
      var r = band.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      var progress = (r.top + r.height / 2 - vh / 2) / (vh + r.height);
      var img = band.firstElementChild;
      if (img) img.style.transform = 'translate3d(0,' + (progress * -16).toFixed(2) + '%,0)';
    });
  }

  onScroll();
})();
