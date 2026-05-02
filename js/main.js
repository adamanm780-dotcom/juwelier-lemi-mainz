// =================================================================
// Juwelier Lemi · main.js
// Booking modal + scroll reveals + mobile nav + footer year
// =================================================================

(() => {
  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  // -------------------- Hero hotzone alignment -----------------
  // Image renders at natural aspect ratio (no object-fit cropping anymore).
  // Hotzones use percentages of the image which equals percentages of the stage.
  (function alignHero(){
    const zones = $$('.hero-hotzones .hz');
    zones.forEach(z => {
      z.style.left   = `${z.dataset.x}%`;
      z.style.top    = `${z.dataset.y}%`;
      z.style.width  = `${z.dataset.w}%`;
      z.style.height = `${z.dataset.h}%`;
    });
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

  // -------------------- Lenis + GSAP — deferred dynamic load -----
  // Loading these libs (Lenis ~10kb, GSAP+ScrollTrigger ~80kb) eagerly
  // pushes 200ms+ of script-eval onto the main thread before paint.
  // Instead: wait for first user intent (scroll/touch/pointer) OR idle,
  // then fetch them in parallel. Reduced-motion users skip the lot.
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const loadScript = (src) => new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = src; s.async = true;
    s.onload = res; s.onerror = rej;
    document.head.appendChild(s);
  });

  let scrollLibsPromise = null;
  const ensureScrollLibs = () => {
    if (scrollLibsPromise) return scrollLibsPromise;
    scrollLibsPromise = Promise.all([
      window.Lenis ? Promise.resolve() : loadScript('https://unpkg.com/lenis@1.1.20/dist/lenis.min.js'),
      window.gsap  ? Promise.resolve() : loadScript('https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js')
    ]).then(() =>
      window.ScrollTrigger ? Promise.resolve() : loadScript('https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js')
    );
    return scrollLibsPromise;
  };

  // Trigger lib load on first real interaction or after a generous idle window.
  const wakeOnce = () => {
    window.removeEventListener('scroll', wakeOnce);
    window.removeEventListener('pointerdown', wakeOnce);
    window.removeEventListener('touchstart', wakeOnce);
    ensureScrollLibs().then(initScrollEffects);
  };
  if (!reduced) {
    window.addEventListener('scroll',      wakeOnce, { passive: true, once: true });
    window.addEventListener('pointerdown', wakeOnce, { passive: true, once: true });
    window.addEventListener('touchstart',  wakeOnce, { passive: true, once: true });
    const idle = window.requestIdleCallback || ((cb) => setTimeout(cb, 1500));
    idle(wakeOnce, { timeout: 2500 });
  }

  let initStarted = false;
  function initScrollEffects(){
    if (initStarted) return; initStarted = true;
    if (reduced) return;
    if (!window.Lenis || !window.gsap || !window.ScrollTrigger) return;

    const Lenis = window.Lenis;
    const gsap  = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;
    gsap.registerPlugin(ScrollTrigger);

    // Smooth scroll
    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      smoothTouch: false
    });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);

    // (Hero scroll-zoom entfernt — würde mit der CSS-Breathe-Animation kollidieren.
    //  Der Hero hat jetzt CSS-basierte Light-Beams + Particles + Breathing.)

    // -------------------- Cinematic parallax bg --------------------
    const cineBg = document.querySelector('.cinematic-bg img');
    const cineStage = document.querySelector('.cinematic');
    if (cineBg && cineStage){
      gsap.fromTo(cineBg,
        { yPercent: -10, scale: 1.12 },
        {
          yPercent: 4,
          scale: 1.02,
          ease: 'none',
          scrollTrigger: {
            trigger: cineStage,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.8
          }
        }
      );
      // Headline rise on enter
      const cineLines = $$('.cinematic-headline .line span');
      if (cineLines.length){
        gsap.set(cineLines, { yPercent: 110 });
        ScrollTrigger.create({
          trigger: '.cinematic-pin',
          start: 'top 70%',
          onEnter: () => gsap.to(cineLines, { yPercent: 0, duration: 1.1, ease: 'expo.out', stagger: 0.12 })
        });
      }
    }

    // -------------------- Heritage stat counters -------------------
    const stats = $$('.heritage-stat-num');
    stats.forEach(el => {
      const text = el.innerText.trim();
      const m = text.match(/^([\d.]+)/);
      if (!m) return;
      const finalText = el.innerHTML;
      const target = parseFloat(m[1].replace('.', ''));
      ScrollTrigger.create({
        trigger: el,
        start: 'top 85%',
        once: true,
        onEnter: () => {
          const obj = { v: 0 };
          gsap.to(obj, {
            v: target,
            duration: 1.6,
            ease: 'power3.out',
            onUpdate: () => {
              const n = Math.round(obj.v);
              const formatted = target >= 1000
                ? n.toLocaleString('de-DE')
                : String(n);
              // keep the suffix (e.g. "+", "k") rendered after the number
              el.innerHTML = finalText.replace(/^([\d.]+)/, formatted);
            }
          });
        }
      });
    });

    // -------------------- Section title word-stagger reveal --------
    $$('.section-title').forEach(t => {
      // Skip if already split
      if (t.dataset.split) return;
      t.dataset.split = '1';
      // Wrap each text node into a .split-line span
      const html = t.innerHTML;
      // Replace <br /> with line break markers and split text nodes by <br>
      const lines = html.split(/<br\s*\/?>/i);
      t.innerHTML = lines.map(line => `<span class="split-line"><span>${line.trim()}</span></span>`).join('');
      ScrollTrigger.create({
        trigger: t,
        start: 'top 85%',
        once: true,
        onEnter: () => {
          $$('.split-line', t).forEach((sl, i) => setTimeout(() => sl.classList.add('in'), i * 120));
        }
      });
    });

    // -------------------- 3D card tilt for Voices + Process --------
    const tiltCards = [...$$('.voice'), ...$$('.process-step')];
    tiltCards.forEach(card => {
      card.classList.add('tilt');
      const shine = document.createElement('div');
      shine.className = 'tilt-shine';
      card.appendChild(shine);
      let rect;
      const onEnter = () => { rect = card.getBoundingClientRect(); };
      const onMove = (e) => {
        if (!rect) rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        const rx = (py - 0.5) * -6;
        const ry = (px - 0.5) * 8;
        card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-2px)`;
        shine.style.setProperty('--mx', `${px * 100}%`);
        shine.style.setProperty('--my', `${py * 100}%`);
      };
      const onLeave = () => {
        rect = null;
        card.style.transform = '';
      };
      card.addEventListener('mouseenter', onEnter);
      card.addEventListener('mousemove', onMove);
      card.addEventListener('mouseleave', onLeave);
    });

    // -------------------- Magnetic effect on key buttons -----------
    // Hero-Hotzones (.hz) ausschließen — Translation würde den Hover-Strich
    // gegen den statischen Bild-Text verschieben.
    const magneticTargets = $$('[data-modal-open]:not(.hz), .btn-gold:not(.hz), .btn-bordered:not(.hz)');
    magneticTargets.forEach(btn => {
      let r;
      btn.addEventListener('mouseenter', () => { r = btn.getBoundingClientRect(); });
      btn.addEventListener('mousemove', (e) => {
        if (!r) r = btn.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2;
        const y = e.clientY - r.top - r.height / 2;
        gsap.to(btn, { x: x * 0.18, y: y * 0.18, duration: 0.5, ease: 'power3.out' });
      });
      btn.addEventListener('mouseleave', () => {
        r = null;
        gsap.to(btn, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1, 0.5)' });
      });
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

  // -------------------- Pokomo Reel ---------------------------
  // Scroll-driven 45-frame reveal · Canvas + decoded cache + rAF lerp.
  // Pre-decode every frame so paint is instant. Smooth interpolation
  // between scroll-driven target frames keeps the animation buttery
  // even when scroll events arrive in chunks.
  (function pokomoReel(){
    const section = $('.pokomo');
    if (!section) return;
    const canvas  = $('#pokomo-canvas', section);
    const fill    = $('.pokomo-progress-fill', section);
    const counter = $('.pokomo-counter', section);
    const hint    = $('.pokomo-hint', section);
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const FRAMES = 45;
    const pad = (n) => String(n).padStart(3, '0');
    const url = (i) => `img/pokomo-frames/frame_${pad(i)}.webp`;
    const cache = new Array(FRAMES);
    let decoded = 0;
    let firstReady = false;

    // Match canvas backing store to source resolution; CSS handles scaling
    const draw = (i) => {
      const im = cache[i];
      if (!im) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(im, 0, 0, canvas.width, canvas.height);
    };

    // Pre-decode every frame. Image.decode() resolves once the bitmap
    // is ready in memory → drawImage is then synchronous & instant.
    const preload = async () => {
      // First frame ASAP for initial paint
      const first = new Image();
      first.decoding = 'async';
      first.src = url(1);
      try { await first.decode(); } catch(_) { await new Promise(r => first.onload = r); }
      cache[0] = first;
      firstReady = true;
      draw(0);

      // Remaining frames in parallel
      const tasks = [];
      for (let i = 2; i <= FRAMES; i++) {
        const im = new Image();
        im.decoding = 'async';
        im.src = url(i);
        const p = (im.decode ? im.decode() : new Promise(r => { im.onload = r; im.onerror = r; }))
          .then(() => { cache[i - 1] = im; decoded++; })
          .catch(() => {});
        tasks.push(p);
      }
      await Promise.all(tasks);
    };

    // Compute scroll progress 0..1 through the section pin
    const progressNow = () => {
      const rect = section.getBoundingClientRect();
      const winH = window.innerHeight || document.documentElement.clientHeight;
      const total = section.offsetHeight - winH;
      if (total <= 0) return 0;
      return Math.max(0, Math.min(1, -rect.top / total));
    };

    // Lerp: displayed frame eases toward the scroll-driven target
    let target = 0;
    let display = 0;
    let running = false;
    let lastDrawn = -1;

    const tick = () => {
      const p = progressNow();
      target = p * (FRAMES - 1);

      // Tight tracking — Animation folgt Scroll fast 1:1, damit beim Verlassen
      // der Sektion die letzten Frames nicht hinterherhinken. Vorher 0.22 ease
      // war zu träge bei schnellem Scroll.
      const diff = target - display;
      const ease = Math.abs(diff) > 4 ? 0.7 : 0.42;
      display += diff * ease;
      if (Math.abs(diff) < 0.05) display = target;

      const idx = Math.max(0, Math.min(FRAMES - 1, Math.round(display)));
      if (firstReady && idx !== lastDrawn) {
        draw(idx);
        lastDrawn = idx;
        if (counter) counter.textContent = `Frame ${pad(idx + 1)} / ${pad(FRAMES)}`;
      }

      if (fill) fill.style.transform = `scaleX(${p.toFixed(4)})`;

      // Hint is visible only while section is actively pinned AND
      // animation hasn't finished. Pinned = section.top <= 1 (slop)
      // and section.bottom is below the viewport bottom.
      const r = section.getBoundingClientRect();
      const winHnow = window.innerHeight || document.documentElement.clientHeight;
      const isPinned = r.top <= 1 && r.bottom > winHnow + 1;
      if (hint) {
        if (isPinned && p < 0.95) hint.classList.add('is-visible');
        else hint.classList.remove('is-visible');
      }

      // Keep ticking while in/near viewport, otherwise idle
      const inView = r.bottom > -300 && r.top < (winHnow + 300);
      if (inView) {
        requestAnimationFrame(tick);
      } else {
        running = false;
      }
    };

    const ensureRunning = () => {
      if (running) return;
      running = true;
      requestAnimationFrame(tick);
    };

    // Kick off preload when section enters extended viewport
    let started = false;
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach(e => {
          if (e.isIntersecting) {
            if (!started) { started = true; preload(); }
            ensureRunning();
          }
        });
      }, { rootMargin: '600px 0px 600px 0px' });
      io.observe(section);
    } else {
      preload();
      ensureRunning();
    }

    // Wake the loop on scroll/resize even if IO missed (e.g. hash jump)
    const wake = () => ensureRunning();
    window.addEventListener('scroll', wake, { passive: true });
    window.addEventListener('resize', wake, { passive: true });
  })();
})();
