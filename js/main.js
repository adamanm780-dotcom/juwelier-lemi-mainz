// =================================================================
// Juwelier Lemi · main.js
// Booking modal + scroll reveals + mobile nav + footer year
// =================================================================

(() => {
  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  // -------------------- Hero hotzone alignment -----------------
  // Image inside .hero-stage is rendered with object-fit:cover and
  // object-position:center top. We translate each .hz's image-relative %s
  // (data-x/y/w/h, with image being 3:2) into stage-relative %s.
  (function alignHero(){
    const stage = document.querySelector('.hero-full');
    const img   = document.querySelector('.hero-art');
    const zones = Array.from(document.querySelectorAll('.hero-hotzones .hz'));
    if (!stage || !img || !zones.length) return;
    const NAT = 1536 / 1024; // 1.5

    function place(){
      const sw = stage.offsetWidth;
      const sh = stage.offsetHeight;
      if (!sw || !sh) return;
      const stageRatio = sw / sh;
      let imgW, imgH, imgLeft, imgTop;
      if (stageRatio >= NAT){
        // Image fills stage width; height overflows → cropped at bottom (object-position:center top)
        imgW = sw;
        imgH = sw / NAT;
        imgLeft = 0;
        imgTop = 0;
      } else {
        // Image fills stage height; width centered with sidebars
        imgH = sh;
        imgW = sh * NAT;
        imgLeft = (sw - imgW) / 2;
        imgTop = 0;
      }
      zones.forEach(z => {
        const x = parseFloat(z.dataset.x);
        const y = parseFloat(z.dataset.y);
        const w = parseFloat(z.dataset.w);
        const h = parseFloat(z.dataset.h);
        const px = imgLeft + (x / 100) * imgW;
        const py = imgTop  + (y / 100) * imgH;
        const pw = (w / 100) * imgW;
        const ph = (h / 100) * imgH;
        z.style.left   = `${(px / sw) * 100}%`;
        z.style.top    = `${(py / sh) * 100}%`;
        z.style.width  = `${(pw / sw) * 100}%`;
        z.style.height = `${(ph / sh) * 100}%`;
      });
    }

    place();
    if ('ResizeObserver' in window) new ResizeObserver(place).observe(stage);
    else window.addEventListener('resize', place);
    if (img.complete) place(); else img.addEventListener('load', place);
  })();

  // -------------------- Footer year ----------------------------
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // -------------------- Mobile nav -----------------------------
  const burger = $('#burger');
  const nav    = $('#mainnav');
  if (burger && nav) {
    burger.addEventListener('click', () => {
      const open = nav.classList.toggle('is-open');
      burger.classList.toggle('is-open', open);
      burger.setAttribute('aria-expanded', String(open));
    });
    $$('a', nav).forEach(a => a.addEventListener('click', () => {
      nav.classList.remove('is-open');
      burger.classList.remove('is-open');
      burger.setAttribute('aria-expanded', 'false');
    }));
  }

  // -------------------- Scroll reveal --------------------------
  const reveals = $$('[data-reveal]');
  if ('IntersectionObserver' in window && reveals.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(el => io.observe(el));
  } else {
    reveals.forEach(el => el.classList.add('in'));
  }

  // -------------------- Booking modal --------------------------
  const modal = $('#modal');
  if (modal) {
    const dialog    = $('.modal-dialog', modal);
    const form      = $('.modal-form', modal);
    const topicIn   = $('input[name="topic"]', form);
    const statusEl  = $('.modal-status', form);
    const submitBtn = $('button[type="submit"]', form);
    let lastFocus = null;

    const open = (topic) => {
      lastFocus = document.activeElement;
      if (topic) topicIn.value = topic;
      // reset
      $$('.field.has-error', form).forEach(el => el.classList.remove('has-error'));
      statusEl.textContent = '';
      statusEl.className = 'modal-status';
      submitBtn.disabled = false;
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('modal-open');
      setTimeout(() => {
        const first = form.querySelector('input[name="name"]');
        if (first) first.focus();
      }, 60);
    };
    const close = () => {
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('modal-open');
      if (lastFocus && typeof lastFocus.focus === 'function') {
        try { lastFocus.focus(); } catch {}
      }
    };

    document.addEventListener('click', (e) => {
      const opener = e.target.closest('[data-modal-open]');
      if (opener) {
        e.preventDefault();
        open(opener.getAttribute('data-topic') || 'Anfrage');
        return;
      }
      const closer = e.target.closest('[data-modal-close]');
      if (closer && modal.contains(closer)) {
        e.preventDefault();
        close();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('is-open')) close();
    });

    const validEmail = (v) =>
      /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v || '').trim());
    const setError = (field, msg) => {
      field.classList.add('has-error');
      statusEl.className = 'modal-status is-error';
      statusEl.textContent = msg;
    };
    const clamp = (s, n) => String(s == null ? '' : s).slice(0, n);

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      $$('.field.has-error', form).forEach(el => el.classList.remove('has-error'));
      statusEl.textContent = '';
      statusEl.className = 'modal-status';

      const data = {
        topic:   clamp(topicIn.value, 120) || 'Anfrage',
        name:    clamp(form.name.value, 120).trim(),
        email:   clamp(form.email.value, 160).trim(),
        phone:   clamp(form.phone.value, 40).trim(),
        subject: clamp(form.subject.value, 120).trim(),
        message: clamp(form.message.value, 2000).trim()
      };

      if (!data.name) {
        setError(form.name.closest('.field'), 'Bitte geben Sie Ihren Namen an.');
        form.name.focus();
        return;
      }
      if (!validEmail(data.email)) {
        setError(form.email.closest('.field'), 'Bitte hinterlassen Sie eine gültige E-Mail-Adresse — sonst können wir nicht antworten.');
        form.email.focus();
        return;
      }

      submitBtn.disabled = true;
      statusEl.textContent = 'Wird gesendet …';

      // mailto fallback (no backend wired up yet)
      const subject = `Anfrage: ${data.topic}${data.subject ? ' — ' + data.subject : ''}`;
      const body = [
        `Name: ${data.name}`,
        `E-Mail: ${data.email}`,
        data.phone ? `Telefon: ${data.phone}` : null,
        data.subject ? `Anliegen: ${data.subject}` : null,
        '',
        data.message || ''
      ].filter(Boolean).join('\n');

      try {
        // If a /api/book endpoint becomes available later, this block stays.
        const res = await fetch('/api/book', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(data)
        });
        if (!res.ok) throw new Error('endpoint failed');
        statusEl.className = 'modal-status is-success';
        statusEl.textContent = 'Vielen Dank — Ihre Anfrage ist eingegangen. Wir melden uns innerhalb 24 Stunden.';
        form.reset();
      } catch (err) {
        // fallback: open user's mail client with prefilled message
        const href = `mailto:info@lemi-juwelier.de?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        statusEl.className = 'modal-status';
        statusEl.innerHTML = 'Wir öffnen Ihr E-Mail-Programm mit der vorbereiteten Nachricht …';
        window.location.href = href;
        setTimeout(() => { submitBtn.disabled = false; }, 2000);
      }
    });
  }

  // -------------------- Topbar shadow on scroll ---------------
  const topbar = $('.topbar');
  if (topbar) {
    const onScroll = () => {
      topbar.classList.toggle('scrolled', window.scrollY > 30);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }
})();
