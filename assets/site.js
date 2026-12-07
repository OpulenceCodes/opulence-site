// Opulence Media Agency site script
// Google Analytics: paste your measurement ID (looks like G-XXXXXXXXXX) between the quotes to switch it on.
var GA_ID = 'G-G9040NR5YC';
var CONTACT_EMAIL = 'david@opulencemediaagency.com';

(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (GA_ID) {
    var g = document.createElement('script');
    g.async = true;
    g.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA_ID);
    document.head.appendChild(g);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', GA_ID);
  }

  // Scroll reveal
  var targets = [];
  document.querySelectorAll('section').forEach(function (sec) {
    if (sec.id === 'top' || sec.querySelector('.op-track')) return;
    var kids = sec.children.length > 1 ? sec.children : (sec.firstElementChild ? sec.firstElementChild.children : []);
    Array.prototype.forEach.call(kids, function (el) { targets.push(el); });
  });
  if (!reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    targets.forEach(function (el) { el.classList.add('rv'); io.observe(el); });
  }

  // Services wheel: click to pause, drag to spin
  var wheel = document.querySelector('[data-wheel]');
  if (wheel) {
    var rot = wheel.querySelector('[data-wheel-rot]');
    var spin = wheel.querySelector('[data-wheel-spin]');
    var label = document.querySelector('[data-wheel-label]');
    var btn = document.querySelector('[data-wheel-toggle]');
    var offset = 0, paused = false, drag = null;
    var setPaused = function (p) {
      paused = p;
      spin.classList.toggle('op-paused', p);
      if (label) label.textContent = p ? 'Play' : 'Pause';
    };
    if (reduce) setPaused(true);
    wheel.addEventListener('pointerdown', function (e) {
      drag = { y: e.clientY, o: offset, moved: false };
      try { wheel.setPointerCapture(e.pointerId); } catch (err) {}
    });
    wheel.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var dy = e.clientY - drag.y;
      if (Math.abs(dy) > 5) drag.moved = true;
      if (drag.moved) { offset = drag.o - dy * 0.35; rot.style.transform = 'rotateX(' + offset.toFixed(1) + 'deg)'; }
    });
    wheel.addEventListener('pointerup', function () {
      var d = drag; drag = null;
      if (d && !d.moved) setPaused(!paused);
    });
    wheel.addEventListener('pointercancel', function () { drag = null; });
    if (btn) btn.addEventListener('click', function () { setPaused(!paused); });
  }

  // Approach cards: random tilt on hover
  if (!reduce) {
    document.querySelectorAll('.op-tilt').forEach(function (el) {
      el.addEventListener('mouseenter', function () {
        var a = 2 + Math.random() * 5;
        el.style.transform = 'rotate(' + (Math.random() < 0.5 ? -a : a).toFixed(1) + 'deg)';
      });
      el.addEventListener('mouseleave', function () { el.style.transform = 'rotate(0deg)'; });
    });
  }

  // Testimonials: load the YouTube player only when a visitor presses play
  document.querySelectorAll('.op-yt[data-yt]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var box = document.createElement('div');
      box.className = 'op-yt-frame';
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(a.getAttribute('data-yt')) + '?autoplay=1&rel=0';
      f.title = (a.getAttribute('aria-label') || 'Video testimonial').replace(/^Play /, '');
      f.allow = 'accelerometer; autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.allowFullscreen = true;
      box.appendChild(f);
      a.parentNode.replaceChild(box, a);
    });
  });

  // Referral links: /refer?ref=CODE. The code is kept for 90 days so it survives a later visit.
  // Add a client here when you give them their own link.
  var REFERRERS = {
    legendary: 'Yolanda at Legendary Plumbing Services'
  };
  var refCode = '';
  try {
    var qs = new URLSearchParams(window.location.search);
    var fromUrl = (qs.get('ref') || '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 40);
    if (fromUrl) {
      refCode = fromUrl;
      localStorage.setItem('op_ref', JSON.stringify({ code: fromUrl, t: Date.now() }));
    } else {
      var saved = JSON.parse(localStorage.getItem('op_ref') || 'null');
      if (saved && saved.code && Date.now() - saved.t < 90 * 864e5) refCode = saved.code;
    }
  } catch (err) {}
  if (refCode) {
    var refName = REFERRERS[refCode] || '';
    document.querySelectorAll('[data-ref-code]').forEach(function (el) { el.value = refCode; });
    if (refName) {
      document.querySelectorAll('[data-ref-input]').forEach(function (el) { if (!el.value) el.value = refName; });
      document.querySelectorAll('[data-ref-name]').forEach(function (el) { el.textContent = refName; });
      document.querySelectorAll('[data-ref-banner]').forEach(function (el) { el.hidden = false; });
    }
  }

  // Enquiry forms (Start a project, and the referral review form)
  document.querySelectorAll('[data-contact-form]').forEach(function (form) {
    var note = form.querySelector('[data-contact-note]');
    var submit = form.querySelector('button[type="submit"]');
    var label = form.getAttribute('data-button-label') || 'Send project details';
    var sentNote = form.getAttribute('data-sent-note') || 'Thank you. We will reply by email with a plan and a price.';
    var kind = form.getAttribute('data-form-kind') || 'project';
    var refField = form.querySelector('[data-ref-code]');
    if (refCode && !refField) {
      refField = document.createElement('input');
      refField.type = 'hidden'; refField.name = 'ref'; refField.value = refCode;
      form.appendChild(refField);
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var data = {};
      new FormData(form).forEach(function (v, k) { data[k] = v; });
      submit.disabled = true;
      submit.textContent = 'Sending...';
      note.textContent = '';
      fetch(form.action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      }).then(function (r) {
        if (!r.ok) throw new Error('send failed');
        form.reset();
        if (refField) refField.value = refCode;
        submit.textContent = 'Details sent';
        note.textContent = sentNote;
        if (window.va) window.va('event', { name: kind === 'referral' ? 'Referral review requested' : 'Project enquiry sent', ref: refCode || 'none' });
        if (window.gtag) window.gtag('event', 'generate_lead', { form_kind: kind, referral_code: refCode || 'none' });
      }).catch(function () {
        submit.disabled = false;
        submit.textContent = label;
        note.textContent = 'Sorry, that did not send. Please email ' + CONTACT_EMAIL + ' and we will pick it up from there.';
      });
    });
  });
})();
