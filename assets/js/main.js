/* ==========================================================================
   Main Portfolio Interactions
   - Theme toggle persistence
   - Accessible mobile drawer (aria-expanded, Escape, outside click, tap close)
   - Scroll spy active nav indicator
   - Non-blocking section reveal observer
   - Email copy-to-clipboard with feedback
   - Lazy-loaded EmailJS contact form submission (preserving live keys/fields)
   ========================================================================== */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* --------------------------------------------------------------------------
     1. Theme Toggle
     -------------------------------------------------------------------------- */
  const root = document.documentElement;
  const themeToggleBtn = document.getElementById('theme-toggle');

  function applyTheme(theme, animate) {
    if (animate && !prefersReducedMotion) {
      root.classList.add('theme-switching');
      window.setTimeout(() => root.classList.remove('theme-switching'), 260);
    }
    root.dataset.theme = theme;
    if (themeToggleBtn) {
      themeToggleBtn.setAttribute(
        'aria-label',
        theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
      );
    }
  }

  if (themeToggleBtn) {
    applyTheme(root.dataset.theme || 'dark', false);
    themeToggleBtn.addEventListener('click', () => {
      const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      applyTheme(next, true);
      try {
        localStorage.setItem('theme', next);
      } catch (err) {
        // Storage may be unavailable in restricted contexts
      }
    });
  }

  /* --------------------------------------------------------------------------
     2. Accessible Mobile Navigation Drawer
     -------------------------------------------------------------------------- */
  const hamburger = document.getElementById('hamburger');
  const mobileNav = document.getElementById('mobile-nav');
  const header = document.getElementById('site-header');

  function setDrawerOpen(isOpen, restoreFocus) {
    if (!hamburger || !mobileNav) return;
    hamburger.setAttribute('aria-expanded', String(isOpen));
    hamburger.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
    mobileNav.hidden = !isOpen;
    if (!isOpen && restoreFocus) {
      hamburger.focus();
    }
  }

  if (hamburger && mobileNav) {
    hamburger.addEventListener('click', () => {
      const currentlyOpen = hamburger.getAttribute('aria-expanded') === 'true';
      setDrawerOpen(!currentlyOpen, false);
    });

    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        setDrawerOpen(false, false);
      });
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && hamburger.getAttribute('aria-expanded') === 'true') {
        setDrawerOpen(false, true);
      }
    });

    document.addEventListener('click', (event) => {
      if (
        hamburger.getAttribute('aria-expanded') === 'true' &&
        header &&
        !header.contains(event.target)
      ) {
        setDrawerOpen(false, false);
      }
    });
  }

  /* --------------------------------------------------------------------------
     3. Active Section Scroll-Spy
     -------------------------------------------------------------------------- */
  const navLinkMap = new Map();
  document
    .querySelectorAll('.nav-links a[href^="#"], .mobile-nav-list a[href^="#"]')
    .forEach((anchor) => {
      const id = anchor.getAttribute('href').slice(1);
      if (!navLinkMap.has(id)) {
        navLinkMap.set(id, []);
      }
      navLinkMap.get(id).push(anchor);
    });

  if ('IntersectionObserver' in window && navLinkMap.size > 0) {
    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          navLinkMap.forEach((anchors) => {
            anchors.forEach((a) => a.classList.remove('is-active'));
          });
          const activeAnchors = navLinkMap.get(entry.target.id);
          if (activeAnchors) {
            activeAnchors.forEach((a) => a.classList.add('is-active'));
          }
        });
      },
      { rootMargin: '-40% 0px -55% 0px' }
    );

    document.querySelectorAll('main section[id]').forEach((section) => {
      spyObserver.observe(section);
    });
  }

  /* --------------------------------------------------------------------------
     4. Non-Blocking Scroll Reveal
     -------------------------------------------------------------------------- */
  const revealEls = Array.from(document.querySelectorAll('.reveal'));
  if (!prefersReducedMotion && 'IntersectionObserver' in window && revealEls.length > 0) {
    root.classList.add('has-motion');

    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.02, rootMargin: '0px 0px -12px 0px' }
    );

    function revealPassedElements() {
      const vh = window.innerHeight || document.documentElement.clientHeight;
      revealEls.forEach((el) => {
        if (el.classList.contains('visible')) return;
        const rect = el.getBoundingClientRect();
        if (rect.top <= vh * 0.98) {
          el.classList.add('visible');
          revealObserver.unobserve(el);
        }
      });
    }

    revealEls.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top <= window.innerHeight * 0.98) {
        el.classList.add('visible');
      } else {
        revealObserver.observe(el);
      }
    });

    window.addEventListener('hashchange', () => window.setTimeout(revealPassedElements, 60));
    window.addEventListener('scroll', revealPassedElements, { passive: true });
  } else {
    revealEls.forEach((el) => el.classList.add('visible'));
  }

  /* --------------------------------------------------------------------------
     4a. Project card details: open on desktop (and without JS), collapsed on
         phones to keep cards short. Content always stays in the HTML.
     -------------------------------------------------------------------------- */
  const phoneQuery = window.matchMedia('(max-width: 767px)');
  const cardDetails = Array.from(document.querySelectorAll('details.card-more'));
  function syncCardDetails() {
    cardDetails.forEach((d) => { d.open = !phoneQuery.matches; });
  }
  syncCardDetails();
  if (phoneQuery.addEventListener) {
    phoneQuery.addEventListener('change', syncCardDetails);
  }

  /* --------------------------------------------------------------------------
     4b. Header scroll-edge state (fade appears only when content is beneath)
     -------------------------------------------------------------------------- */
  if (header) {
    let ticking = false;
    const syncHeader = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 8);
      ticking = false;
    };
    window.addEventListener('scroll', () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(syncHeader);
      }
    }, { passive: true });
    syncHeader();
  }

  /* --------------------------------------------------------------------------
     4c. Sync Ring (hero WebGL) — capable desktops only, after load + idle.
         Everything else keeps the static SVG fallback already in the HTML.
     -------------------------------------------------------------------------- */
  const ringStage = document.getElementById('ring-stage');
  const ringModuleUrl = (document.currentScript && document.currentScript.src)
    ? new URL('hero-ring.js', document.currentScript.src).href
    : './assets/js/hero-ring.js';

  function canRunRing() {
    if (!ringStage || prefersReducedMotion) return false;
    if (!window.matchMedia('(min-width: 1024px) and (hover: hover)').matches) return false;
    const conn = navigator.connection;
    if (conn && conn.saveData) return false;
    try {
      const test = document.createElement('canvas');
      return !!(test.getContext('webgl'));
    } catch (err) {
      return false;
    }
  }

  function loadRing() {
    if (!canRunRing()) return;
    import(ringModuleUrl)
      .then((mod) => mod.initSyncRing(ringStage))
      .catch(() => { /* static fallback remains */ });
  }

  const scheduleRing = () => {
    if ('requestIdleCallback' in window) {
      window.requestIdleCallback(loadRing, { timeout: 2000 });
    } else {
      window.setTimeout(loadRing, 400);
    }
  };

  if (document.readyState === 'complete') {
    scheduleRing();
  } else {
    window.addEventListener('load', scheduleRing, { once: true });
  }

  /* --------------------------------------------------------------------------
     5. Copy Email Button
     -------------------------------------------------------------------------- */
  const copyBtn = document.getElementById('copy-email-btn');
  const EMAIL_ADDRESS = 'ankitraj5309@gmail.com';

  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(EMAIL_ADDRESS);
        } else {
          const temp = document.createElement('textarea');
          temp.value = EMAIL_ADDRESS;
          temp.setAttribute('readonly', '');
          temp.style.position = 'absolute';
          temp.style.left = '-9999px';
          document.body.appendChild(temp);
          temp.select();
          document.execCommand('copy');
          document.body.removeChild(temp);
        }
        copyBtn.textContent = 'Copied';
        copyBtn.classList.add('is-copied');
        window.setTimeout(() => {
          copyBtn.textContent = 'Copy';
          copyBtn.classList.remove('is-copied');
        }, 2500);
      } catch (err) {
        copyBtn.textContent = 'Failed';
        window.setTimeout(() => {
          copyBtn.textContent = 'Copy';
        }, 2500);
      }
    });
  }

  /* --------------------------------------------------------------------------
     6. Contact Form with Lazy-Loaded EmailJS SDK
     -------------------------------------------------------------------------- */
  const EMAILJS_CDN = 'https://cdn.jsdelivr.net/npm/@emailjs/browser@3/dist/email.min.js';
  const EMAILJS_PUBLIC_KEY = 'sClbtIbRLSqMfXO_f';
  const EMAILJS_SERVICE_ID = 'service_bugas7m';
  const EMAILJS_TEMPLATE_ID = 'template_2o1fnde';

  let emailJsPromise = null;

  function loadEmailJs() {
    if (window.emailjs) {
      return Promise.resolve(window.emailjs);
    }
    if (emailJsPromise) {
      return emailJsPromise;
    }
    emailJsPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = EMAILJS_CDN;
      script.async = true;
      script.onload = () => {
        if (window.emailjs) {
          window.emailjs.init(EMAILJS_PUBLIC_KEY);
          resolve(window.emailjs);
        } else {
          reject(new Error('EmailJS SDK loaded without global emailjs object.'));
        }
      };
      script.onerror = () => {
        emailJsPromise = null;
        reject(new Error('Unable to load email delivery service.'));
      };
      document.head.appendChild(script);
    });
    return emailJsPromise;
  }

  const contactForm = document.getElementById('contact-form');
  const submitBtn = document.getElementById('contact-submit');
  const formStatus = document.getElementById('form-status');

  function setStatus(type, htmlMessage) {
    if (!formStatus) return;
    formStatus.hidden = false;
    formStatus.className = 'form-status ' + (type === 'success' ? 'is-success' : type === 'error' ? 'is-error' : '');
    formStatus.innerHTML = htmlMessage;
  }

  if (contactForm) {
    contactForm.setAttribute('novalidate', '');
    // Preload EmailJS cleanly when visitor interacts with contact section
    contactForm.addEventListener('focusin', () => {
      loadEmailJs().catch(() => {});
    }, { once: true });

    contactForm.addEventListener('submit', async (event) => {
      event.preventDefault();

      const nameEl = document.getElementById('contact-name');
      const emailEl = document.getElementById('contact-email');
      const subjectEl = document.getElementById('contact-subject');
      const messageEl = document.getElementById('contact-message');

      const fields = [nameEl, emailEl, subjectEl, messageEl];
      fields.forEach((f) => f && f.removeAttribute('aria-invalid'));

      const nameVal = nameEl ? nameEl.value.trim() : '';
      const emailVal = emailEl ? emailEl.value.trim() : '';
      const subjectVal = subjectEl ? subjectEl.value.trim() : '';
      const messageVal = messageEl ? messageEl.value.trim() : '';

      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!nameVal) {
        if (nameEl) { nameEl.setAttribute('aria-invalid', 'true'); nameEl.focus(); }
        setStatus('error', 'Please enter your name.');
        return;
      }
      if (!emailPattern.test(emailVal)) {
        if (emailEl) { emailEl.setAttribute('aria-invalid', 'true'); emailEl.focus(); }
        setStatus('error', 'Please enter a valid email address.');
        return;
      }
      if (!subjectVal) {
        if (subjectEl) { subjectEl.setAttribute('aria-invalid', 'true'); subjectEl.focus(); }
        setStatus('error', 'Please add a subject line.');
        return;
      }
      if (!messageVal) {
        if (messageEl) { messageEl.setAttribute('aria-invalid', 'true'); messageEl.focus(); }
        setStatus('error', 'Please include a short message.');
        return;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.querySelector('span').textContent = 'Sending…';
      }
      setStatus('info', 'Delivering your message…');

      const templateParams = {
        name: nameVal,
        email: emailVal,
        title: subjectVal,
        message: messageVal
      };

      try {
        const sdk = await loadEmailJs();
        await sdk.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, templateParams);
        contactForm.reset();
        setStatus('success', 'Message sent successfully. Thank you — I will reply within 24 hours.');
      } catch (err) {
        setStatus(
          'error',
          'Could not send automatically right now. Please email directly at <a href="mailto:ankitraj5309@gmail.com">ankitraj5309@gmail.com</a>.'
        );
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.querySelector('span').textContent = 'Send message';
        }
      }
    });
  }
})();
