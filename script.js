(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     0. Refresh Splash Loading Animation (3 loops)
     ------------------------------------------------------------------------ */
  const pageLoader = document.getElementById('page-loader');
  if (pageLoader) {
    const FADE_DURATION_MS = 280;
    const FALLBACK_TIMEOUT_MS = 5200;
    let dismissed = false;

    const dismissLoader = () => {
      if (dismissed) return;
      dismissed = true;
      pageLoader.classList.add('is-hidden');
      window.setTimeout(() => {
        pageLoader.remove();
      }, FADE_DURATION_MS + 40);
    };

    const lastDot = pageLoader.querySelector('.loader-dot:last-child');
    if (lastDot) {
      lastDot.addEventListener('animationend', dismissLoader, { once: true });
    }
    window.setTimeout(dismissLoader, FALLBACK_TIMEOUT_MS);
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
     2. Package Availability Checks (apk-files/ & ipa-files/)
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
      if (label) {
        label.textContent = 'Coming soon';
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
      link.classList.remove('btn-disabled');
      if (!link.classList.contains('btn-primary') && !link.classList.contains('btn-green') && !link.classList.contains('btn-blue')) {
        link.classList.add(activeClass);
      }

      const label = link.querySelector(labelSelector);
      if (label && label.textContent.trim().toLowerCase() === 'coming soon') {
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
        ['btn-primary', 'btn-green'],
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
