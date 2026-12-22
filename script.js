(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasFinePointer = window.matchMedia('(pointer: fine)').matches;

  /* ------------------------------------------------------------------------
     0. 1-Time Starting Splash Animation
     ------------------------------------------------------------------------ */
  const pageLoader = document.getElementById('page-loader');

  const markPageReady = () => {
    document.body.classList.remove('is-loading');
    document.body.classList.add('is-ready');
  };

  if (pageLoader) {
    const FADE_DURATION_MS = 420;
    const FALLBACK_TIMEOUT_MS = prefersReducedMotion ? 550 : 2100;
    let dismissed = false;

    const dismissLoader = () => {
      if (dismissed) return;
      dismissed = true;
      pageLoader.classList.add('is-hidden');
      markPageReady();
      window.setTimeout(() => {
        pageLoader.remove();
      }, FADE_DURATION_MS + 40);
    };

    const lastDot = pageLoader.querySelector('.loader-dot:last-child');
    if (lastDot) {
      lastDot.addEventListener('animationend', dismissLoader, { once: true });
    }
    window.setTimeout(dismissLoader, FALLBACK_TIMEOUT_MS);
  } else {
    markPageReady();
  }

  /* ------------------------------------------------------------------------
     1. Accessible Mobile Navigation Toggle
     ------------------------------------------------------------------------ */
  const navToggle = document.getElementById('nav-toggle');
  const primaryNav = document.getElementById('primary-nav');

  function setMenuOpen(isOpen) {
    if (!navToggle || !primaryNav) return;
    primaryNav.classList.toggle('is-open', isOpen);
    navToggle.setAttribute('aria-expanded', String(isOpen));
    navToggle.setAttribute(
      'aria-label',
      isOpen ? 'Close navigation menu' : 'Open navigation menu'
    );
  }

  if (navToggle && primaryNav) {
    navToggle.addEventListener('click', () => {
      const currentlyOpen = navToggle.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!currentlyOpen);
    });

    primaryNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        setMenuOpen(false);
      });
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && primaryNav.classList.contains('is-open')) {
        setMenuOpen(false);
        navToggle.focus();
      }
    });

    document.addEventListener('click', (event) => {
      if (!primaryNav.classList.contains('is-open')) return;
      const target = event.target;
      if (
        target instanceof Node &&
        !primaryNav.contains(target) &&
        !navToggle.contains(target)
      ) {
        setMenuOpen(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. Scroll Progress, Navbar State, Active Link & Back-to-Top
     ------------------------------------------------------------------------ */
  const siteHeader = document.getElementById('site-header');
  const scrollProgress = document.getElementById('scroll-progress');
  const backToTop = document.getElementById('back-to-top');
  const navLinks = document.querySelectorAll('[data-nav-target]');
  const trackedSections = ['street-comics', 'downloads', 'made-by']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  function updateScrollUI() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;

    if (scrollProgress) {
      scrollProgress.style.transform = `scaleX(${progress})`;
    }
    if (siteHeader) {
      siteHeader.classList.toggle('is-scrolled', scrollTop > 18);
    }
    if (backToTop) {
      backToTop.classList.toggle('is-visible', scrollTop > 280);
    }

    let currentId = '';
    const offset = window.innerHeight * 0.35;
    trackedSections.forEach((sec) => {
      if (sec.offsetTop - offset <= scrollTop) {
        currentId = sec.id;
      }
    });

    navLinks.forEach((link) => {
      link.classList.toggle('is-active', link.dataset.navTarget === currentId);
    });
  }

  window.addEventListener('scroll', updateScrollUI, { passive: true });
  updateScrollUI();

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    });
  }

  /* ------------------------------------------------------------------------
     3. Scroll-Triggered Reveal Animations
     ------------------------------------------------------------------------ */
  const revealItems = document.querySelectorAll('[data-reveal]');

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach((el) => el.classList.add('is-revealed'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const delay = Number(el.getAttribute('data-reveal-delay') || 0);
          window.setTimeout(() => {
            el.classList.add('is-revealed');
          }, delay);
          observer.unobserve(el);
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -30px 0px' }
    );

    revealItems.forEach((el) => revealObserver.observe(el));
  }

  /* ------------------------------------------------------------------------
     4. 3D Interactive Card Tilt + Pointer Spotlight
     ------------------------------------------------------------------------ */
  if (!prefersReducedMotion && hasFinePointer) {
    document.querySelectorAll('[data-tilt-card]').forEach((card) => {
      const MAX_TILT = 5;

      card.addEventListener('pointermove', (event) => {
        const rect = card.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        const px = x / rect.width;
        const py = y / rect.height;

        card.style.setProperty('--mx', `${x.toFixed(1)}px`);
        card.style.setProperty('--my', `${y.toFixed(1)}px`);

        const rotateY = (px - 0.5) * (MAX_TILT * 2);
        const rotateX = (0.5 - py) * (MAX_TILT * 2);
        card.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-3px)`;
      });

      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
      });
    });

    /* ----------------------------------------------------------------------
       5. Magnetic CTA Buttons
       ---------------------------------------------------------------------- */
    document.querySelectorAll('[data-magnetic]').forEach((btn) => {
      btn.addEventListener('pointermove', (event) => {
        const rect = btn.getBoundingClientRect();
        const dx = (event.clientX - rect.left - rect.width / 2) * 0.22;
        const dy = (event.clientY - rect.top - rect.height / 2) * 0.22;
        btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      });

      btn.addEventListener('pointerleave', () => {
        btn.style.transform = '';
      });
    });
  }

  /* ------------------------------------------------------------------------
     6. Comic Panel Lightbox Viewer
     ------------------------------------------------------------------------ */
  const lightbox = document.getElementById('comic-lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxBubble1 = document.getElementById('lightbox-bubble-1');
  const lightboxBubble2 = document.getElementById('lightbox-bubble-2');
  const lightboxIssue = document.getElementById('lightbox-issue');
  const lightboxText = document.getElementById('lightbox-text');
  const lightboxClose = document.getElementById('lightbox-close');
  let lastFocusedPanel = null;

  function openComicLightbox(panel) {
    if (!lightbox || !lightboxImg || !lightboxBubble1 || !lightboxBubble2 || !lightboxIssue || !lightboxText) return;
    const img = panel.querySelector('.comic-art');
    const bubbles = panel.querySelectorAll('.comic-bubble');
    const badge = panel.querySelector('.comic-state-badge');
    const mode = panel.getAttribute('data-comic-mode') || 'COMIC';
    const narration = panel.querySelector('.comic-narration-bar');

    if (img) {
      lightboxImg.src = img.getAttribute('src') || '';
      lightboxImg.alt = img.getAttribute('alt') || '';
    }
    lightboxBubble1.textContent = bubbles[0] ? bubbles[0].textContent.trim() : '';
    lightboxBubble1.hidden = !lightboxBubble1.textContent;
    lightboxBubble2.textContent = bubbles[1] ? bubbles[1].textContent.trim() : '';
    lightboxBubble2.hidden = !lightboxBubble2.textContent;

    lightboxIssue.textContent = badge ? badge.textContent.trim() : mode;
    let badgeClass = 'badge-after';
    if (mode === 'BEFORE') badgeClass = 'badge-before';
    else if (mode === 'SAFESENSE') badgeClass = 'badge-action';
    lightboxIssue.className = `comic-state-badge ${badgeClass}`;

    lightboxText.textContent = narration ? narration.textContent.trim() : '';

    lastFocusedPanel = panel;
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    if (lightboxClose) {
      lightboxClose.focus();
    }
  }

  function closeComicLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
    if (lastFocusedPanel instanceof HTMLElement) {
      lastFocusedPanel.focus();
      lastFocusedPanel = null;
    }
  }

  document.querySelectorAll('[data-comic-panel]').forEach((panel) => {
    panel.addEventListener('click', () => openComicLightbox(panel));
    panel.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openComicLightbox(panel);
      }
    });
  });

  if (lightbox) {
    lightbox.querySelectorAll('[data-close-lightbox]').forEach((el) => {
      el.addEventListener('click', closeComicLightbox);
    });
    if (lightboxClose) {
      lightboxClose.addEventListener('click', closeComicLightbox);
    }
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !lightbox.hidden) {
        closeComicLightbox();
      }
    });
  }

  /* ------------------------------------------------------------------------
     7. Button Click Ripple & Download Confetti Burst
     ------------------------------------------------------------------------ */
  function spawnRipple(target, clientX, clientY) {
    const rect = target.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const wave = document.createElement('span');
    wave.className = 'ripple-wave';
    wave.style.width = `${size}px`;
    wave.style.height = `${size}px`;
    wave.style.left = `${clientX - rect.left - size / 2}px`;
    wave.style.top = `${clientY - rect.top - size / 2}px`;
    target.appendChild(wave);
    wave.addEventListener('animationend', () => wave.remove(), { once: true });
  }

  function spawnConfetti(originX, originY) {
    if (prefersReducedMotion) return;
    const colors = ['#f6b95a', '#3cc87a', '#32b6f9', '#ffffff'];
    const count = 18;

    for (let i = 0; i < count; i += 1) {
      const piece = document.createElement('span');
      piece.className = 'confetti-piece';
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const dist = 50 + Math.random() * 85;
      piece.style.left = `${originX}px`;
      piece.style.top = `${originY}px`;
      piece.style.backgroundColor = colors[i % colors.length];
      piece.style.setProperty('--tx', `${(Math.cos(angle) * dist).toFixed(1)}px`);
      piece.style.setProperty('--ty', `${(Math.sin(angle) * dist - 20).toFixed(1)}px`);
      piece.style.setProperty('--rot', `${Math.round(Math.random() * 360 - 180)}deg`);
      document.body.appendChild(piece);
      piece.addEventListener('animationend', () => piece.remove(), { once: true });
    }
  }

  document.querySelectorAll('[data-ripple]').forEach((el) => {
    el.addEventListener('click', (event) => {
      if (el.getAttribute('aria-disabled') === 'true') return;
      const rect = el.getBoundingClientRect();
      const x = event.clientX || rect.left + rect.width / 2;
      const y = event.clientY || rect.top + rect.height / 2;
      spawnRipple(el, x, y);
      if (el.hasAttribute('data-confetti')) {
        spawnConfetti(x, y);
      }
    });
  });

  /* ------------------------------------------------------------------------
     8. Ambient Street-Lamp Particle Constellation & Cursor Spotlight
     ------------------------------------------------------------------------ */
  const cursorGlow = document.getElementById('cursor-glow');
  const pointerState = { x: -999, y: -999, active: false };

  if (cursorGlow && !prefersReducedMotion && hasFinePointer) {
    let glowX = window.innerWidth / 2;
    let glowY = window.innerHeight / 2;

    window.addEventListener('pointermove', (event) => {
      pointerState.x = event.clientX;
      pointerState.y = event.clientY;
      pointerState.active = true;
      cursorGlow.classList.add('is-active');
    });

    document.addEventListener('pointerleave', () => {
      pointerState.active = false;
      cursorGlow.classList.remove('is-active');
    });

    const animateGlow = () => {
      if (pointerState.active) {
        glowX += (pointerState.x - glowX) * 0.14;
        glowY += (pointerState.y - glowY) * 0.14;
        cursorGlow.style.left = `${glowX.toFixed(1)}px`;
        cursorGlow.style.top = `${glowY.toFixed(1)}px`;
      }
      window.requestAnimationFrame(animateGlow);
    };
    window.requestAnimationFrame(animateGlow);
  }

  const canvas = document.getElementById('bg-particles');
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext('2d');
    if (ctx) {
      let width = 0;
      let height = 0;
      let dpr = 1;
      let particles = [];
      let rafId = 0;
      const palette = ['246, 185, 90', '60, 200, 122', '50, 182, 249'];

      const resizeCanvas = () => {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const targetCount = Math.min(44, Math.max(18, Math.floor((width * height) / 30000)));
        particles = Array.from({ length: targetCount }, () => ({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.4,
          vy: (Math.random() - 0.5) * 0.4,
          r: 1.3 + Math.random() * 1.9,
          color: palette[Math.floor(Math.random() * palette.length)],
          alpha: 0.3 + Math.random() * 0.45,
        }));
      };

      const drawFrame = () => {
        ctx.clearRect(0, 0, width, height);

        for (let i = 0; i < particles.length; i += 1) {
          const p = particles[i];
          p.x += p.vx;
          p.y += p.vy;

          if (p.x < -10) p.x = width + 10;
          if (p.x > width + 10) p.x = -10;
          if (p.y < -10) p.y = height + 10;
          if (p.y > height + 10) p.y = -10;

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${p.color}, ${p.alpha})`;
          ctx.fill();

          for (let j = i + 1; j < particles.length; j += 1) {
            const q = particles[j];
            const dx = p.x - q.x;
            const dy = p.y - q.y;
            const distSq = dx * dx + dy * dy;
            if (distSq < 15000) {
              const lineAlpha = (1 - distSq / 15000) * 0.14;
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(q.x, q.y);
              ctx.strokeStyle = `rgba(246, 185, 90, ${lineAlpha.toFixed(3)})`;
              ctx.lineWidth = 1;
              ctx.stroke();
            }
          }

          if (pointerState.active) {
            const mx = p.x - pointerState.x;
            const my = p.y - pointerState.y;
            const mDistSq = mx * mx + my * my;
            if (mDistSq < 26000) {
              const mAlpha = (1 - mDistSq / 26000) * 0.28;
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(pointerState.x, pointerState.y);
              ctx.strokeStyle = `rgba(60, 200, 122, ${mAlpha.toFixed(3)})`;
              ctx.lineWidth = 1;
              ctx.stroke();
            }
          }
        }

        rafId = window.requestAnimationFrame(drawFrame);
      };

      resizeCanvas();
      rafId = window.requestAnimationFrame(drawFrame);

      window.addEventListener('resize', resizeCanvas, { passive: true });
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          window.cancelAnimationFrame(rafId);
        } else {
          rafId = window.requestAnimationFrame(drawFrame);
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     9. Package Availability Checks (apk-files/ & ipa-files/)
     ------------------------------------------------------------------------ */
  async function checkPackageExists(path) {
    try {
      let response = await fetch(path, { method: 'HEAD', cache: 'no-store' });
      if (response.status === 405) {
        response = await fetch(path, { method: 'GET', cache: 'no-store' });
      }
      const contentType = (response.headers.get('content-type') || '').toLowerCase();
      return response.ok && !contentType.includes('text/html');
    } catch {
      return false;
    }
  }

  function setButtonDisabled(links, labelSelector, activeClasses, noteEl, noteText) {
    links.forEach((link) => {
      link.removeAttribute('href');
      link.removeAttribute('download');
      link.setAttribute('aria-disabled', 'true');
      link.setAttribute('role', 'status');
      activeClasses.forEach((cls) => link.classList.remove(cls));
      link.classList.add('btn-disabled');

      const label = link.querySelector(labelSelector);
      if (label && !label.textContent.toLowerCase().includes('coming soon')) {
        label.textContent = 'Coming soon 🕒 💤';
      }
    });

    if (noteEl) {
      noteEl.textContent = noteText;
    }
  }

  function setButtonAvailable(links, labelSelector, path, filename, activeClass, noteEl, noteText) {
    links.forEach((link) => {
      link.setAttribute('href', path);
      link.setAttribute('download', filename);
      link.removeAttribute('aria-disabled');
      link.removeAttribute('role');
      link.classList.remove('btn-disabled', 'btn-sleeping');
      if (!link.classList.contains('btn-primary') && !link.classList.contains('btn-green') && !link.classList.contains('btn-blue')) {
        link.classList.add(activeClass);
      }

      const label = link.querySelector(labelSelector);
      if (label && label.textContent.trim().toLowerCase().startsWith('coming soon')) {
        label.textContent = `Download ${filename}`;
      }
    });

    if (noteEl) {
      noteEl.textContent = noteText;
    }
  }

  async function verifyDownloads() {
    if (window.location.protocol !== 'http:' && window.location.protocol !== 'https:') {
      return;
    }

    const apkPath = 'apk-files/SafeSense_Street.apk';
    const apkFilename = 'SafeSense_Street.apk';
    const apkLinks = document.querySelectorAll('[data-apk-link]');
    const apkNote = document.getElementById('android-status-note');

    const ipaPath = 'ipa-files/SafeSense_Street.ipa';
    const ipaFilename = 'SafeSense_Street.ipa';
    const ipaLinks = document.querySelectorAll('[data-ipa-link]');
    const ipaNote = document.getElementById('ios-status-note');

    const [apkAvailable, ipaAvailable] = await Promise.all([
      checkPackageExists(apkPath),
      checkPackageExists(ipaPath),
    ]);

    if (apkAvailable) {
      setButtonAvailable(
        apkLinks,
        '[data-apk-label]',
        apkPath,
        apkFilename,
        'btn-green',
        apkNote,
        `Ready to download: ${apkFilename}`
      );
    } else {
      setButtonDisabled(
        apkLinks,
        '[data-apk-label]',
        ['btn-primary', 'btn-green', 'btn-shimmer'],
        apkNote,
        'Android APK coming soon.'
      );
    }

    if (ipaAvailable) {
      setButtonAvailable(
        ipaLinks,
        '[data-ipa-label]',
        ipaPath,
        ipaFilename,
        'btn-blue',
        ipaNote,
        `Ready to download: ${ipaFilename}`
      );
    } else {
      setButtonDisabled(
        ipaLinks,
        '[data-ipa-label]',
        ['btn-blue'],
        ipaNote,
        'iOS IPA coming soon.'
      );
    }
  }

  verifyDownloads();
})();
