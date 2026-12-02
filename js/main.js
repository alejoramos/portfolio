/* Eddy Ramos, portfolio. Plain JavaScript, one job per block below. */

(function () {
  'use strict';

  var root = document.documentElement;
  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* -- 1. Theme toggle --------------------------------------------------- */
  /* The theme is set in <head> so it never flashes; this only switches it. */

  var themeToggle = document.getElementById('theme-toggle');

  function describeTheme() {
    if (!themeToggle) return;

    var isDark = root.dataset.theme === 'dark';
    themeToggle.setAttribute('aria-pressed', String(isDark));
    themeToggle.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
  }

  if (themeToggle) {
    describeTheme();

    themeToggle.addEventListener('click', function () {
      root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';

      try {
        localStorage.setItem('theme', root.dataset.theme);
      } catch (error) {
        // Private browsing can block storage. The toggle still works for this visit.
      }

      describeTheme();
    });
  }

  /* -- 2. Mobile menu ---------------------------------------------------- */

  var menuToggle = document.getElementById('menu-toggle');
  var mobileMenu = document.getElementById('mobile-menu');

  function openMenu() {
    mobileMenu.hidden = false;
    menuToggle.setAttribute('aria-expanded', 'true');
    menuToggle.setAttribute('aria-label', 'Close menu');
    document.body.style.overflow = 'hidden';

    var firstLink = mobileMenu.querySelector('a');
    if (firstLink) firstLink.focus();
  }

  function closeMenu(returnFocus) {
    mobileMenu.hidden = true;
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open menu');
    document.body.style.overflow = '';

    if (returnFocus) menuToggle.focus();
  }

  function menuIsOpen() {
    return mobileMenu && !mobileMenu.hidden;
  }

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', function () {
      if (menuIsOpen()) {
        closeMenu(true);
      } else {
        openMenu();
      }
    });

    // Tapping a link should navigate and close the menu.
    mobileMenu.addEventListener('click', function (event) {
      if (event.target.closest('a')) closeMenu(false);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && menuIsOpen()) closeMenu(true);
    });

    // Keep tabbing inside the menu while it covers the page.
    mobileMenu.addEventListener('keydown', function (event) {
      if (event.key !== 'Tab') return;

      var links = mobileMenu.querySelectorAll('a');
      var first = links[0];
      var last = links[links.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });

    // If the window grows past the breakpoint the desktop nav is back, so close.
    window.matchMedia('(min-width: 961px)').addEventListener('change', function (event) {
      if (event.matches && menuIsOpen()) closeMenu(false);
    });
  }

  /* -- 2b. Hero builder ---------------------------------------------------- */
  /* On a first visit the hero is raw HTML (classes set in <head>). Each click
     removes one raw-* class; scrolling past the hero finishes it for you. */

  var builder = document.getElementById('builder');

  if (builder) {
    var layers = ['layout', 'type', 'color', 'images', 'motion'];
    var stepItems = builder.querySelectorAll('.builder-steps li');
    var buildBtn = document.getElementById('builder-click');
    var skipBtn = document.getElementById('builder-skip');
    var buildNote = document.getElementById('builder-note');
    var buildLive = document.getElementById('builder-live');
    var built = root.classList.contains('raw-layout') ? 0 : layers.length;
    var audio = null;

    // A short tick made on the spot, so there is no sound file to load.
    var tick = function () {
      try {
        audio = audio || new (window.AudioContext || window.webkitAudioContext)();
        var now = audio.currentTime;
        var osc = audio.createOscillator();
        var gain = audio.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(1600, now);
        osc.frequency.exponentialRampToValueAtTime(380, now + 0.03);
        gain.gain.setValueAtTime(0.05, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
        osc.connect(gain);
        gain.connect(audio.destination);
        osc.start(now);
        osc.stop(now + 0.06);
      } catch (error) {
        // No Web Audio: the click still builds, just silently.
      }
    };

    var renderBuilder = function () {
      var finished = built === layers.length;
      for (var i = 0; i < stepItems.length; i++) stepItems[i].classList.toggle('is-done', i < built);
      builder.classList.toggle('is-done', finished);
      buildBtn.hidden = finished;
      if (!finished) buildBtn.textContent = 'Click to add ' + layers[built];
      skipBtn.textContent = finished ? 'Rebuild' : 'Skip';
      buildNote.textContent = finished ? 'Built in five clicks.' : 'This part of the page isn\'t built yet.';
    };

    var buildTo = function (count) {
      for (var i = built; i < count; i++) root.classList.remove('raw-' + layers[i]);
      built = count;
      if (built === layers.length) {
        try { localStorage.setItem('built', '1'); } catch (error) { /* stays built for this visit */ }
      }
      renderBuilder();
    };

    buildBtn.addEventListener('click', function () {
      tick();
      buildTo(built + 1);
      buildLive.textContent = layers[built - 1].charAt(0).toUpperCase() + layers[built - 1].slice(1) + ' added.' +
        (built === layers.length ? ' The page is built.' : '');
      if (built === layers.length) skipBtn.focus(); // the click button is gone now
    });

    skipBtn.addEventListener('click', function () {
      if (built < layers.length) {
        buildTo(layers.length);
        buildLive.textContent = 'The page is built.';
        skipBtn.focus();
        return;
      }
      // Rebuild: back to raw HTML so the steps can be clicked again.
      layers.forEach(function (layer) { root.classList.add('raw-' + layer); });
      built = 0;
      renderBuilder();
      buildBtn.focus();
      buildLive.textContent = 'Back to raw HTML.';
    });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        if (!entries[0].isIntersecting && built < layers.length) buildTo(layers.length);
      }).observe(document.getElementById('top'));
    }

    renderBuilder();
    builder.hidden = false;
  }

  /* -- 3. Scroll driven UI ----------------------------------------------- */
  /* One rAF throttled listener for the progress rule, back to top and nav. */

  var progressBar = document.getElementById('scroll-progress');
  var toTopButton = document.getElementById('to-top');
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.primary-nav a[href^="#"]'));
  var watchedSections = navLinks
    .map(function (link) { return document.querySelector(link.getAttribute('href')); })
    .filter(Boolean);

  var ticking = false;

  function updateOnScroll() {
    var scrolled = window.scrollY;
    var scrollable = document.documentElement.scrollHeight - window.innerHeight;

    if (progressBar) {
      var progress = scrollable > 0 ? Math.min(scrolled / scrollable, 1) : 0;
      progressBar.style.transform = 'scaleX(' + progress + ')';
    }

    if (toTopButton) {
      toTopButton.classList.toggle('is-visible', scrolled > window.innerHeight * 0.75);
    }

    if (watchedSections.length) {
      var current = null;

      watchedSections.forEach(function (section) {
        // a section counts as current once its top passes the header line
        if (section.getBoundingClientRect().top <= 120) current = section.id;
      });

      navLinks.forEach(function (link) {
        var isCurrent = link.getAttribute('href') === '#' + current;
        link.classList.toggle('is-current', isCurrent);

        if (isCurrent) {
          link.setAttribute('aria-current', 'true');
        } else {
          link.removeAttribute('aria-current');
        }
      });
    }

    ticking = false;
  }

  function requestScrollUpdate() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(updateOnScroll);
  }

  window.addEventListener('scroll', requestScrollUpdate, { passive: true });
  window.addEventListener('resize', requestScrollUpdate);
  updateOnScroll();

  if (toTopButton) {
    toTopButton.addEventListener('click', function () {
      window.scrollTo({
        top: 0,
        behavior: reducedMotion.matches ? 'auto' : 'smooth'
      });
    });
  }

  /* -- 4. Reveal on scroll ----------------------------------------------- */

  var revealTargets = document.querySelectorAll('[data-reveal]');

  if (!('IntersectionObserver' in window) || reducedMotion.matches) {
    // No observer or the visitor asked for less motion: show everything now.
    revealTargets.forEach(function (target) { target.classList.add('is-visible'); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      });
    }, {
      rootMargin: '0px 0px -8% 0px',
      threshold: 0.08
    });

    revealTargets.forEach(function (target) { revealObserver.observe(target); });
  }

  /* -- 5. Cartridge console ---------------------------------------------- */
  /* The chosen cartridge flies into the monitor's slot, the screen boots in the
     site's colours, then its recording plays. Without JS every project is listed. */

  var consoleEl = document.getElementById('console');

  if (consoleEl) {
    var carts = Array.prototype.slice.call(consoleEl.querySelectorAll('.shelf .cart'));
    var docked = document.getElementById('docked');
    var screenVideo = document.getElementById('monitor-video');
    var onScreen = false;

    if (reducedMotion.matches) screenVideo.controls = true;

    var playScreen = function () {
      if (!onScreen || reducedMotion.matches) return;
      var attempt = screenVideo.play();
      if (attempt) attempt.catch(function () {});
    };

    var insert = function (cart, animate) {
      var name = cart.getAttribute('aria-label');
      var id = cart.getAttribute('data-cart');
      var from = cart.getBoundingClientRect();

      carts.forEach(function (other) {
        var isIt = other === cart;
        other.setAttribute('aria-pressed', isIt ? 'true' : 'false');
        document.getElementById(other.getAttribute('aria-controls')).hidden = !isIt;
      });

      var copy = document.createElement('div');
      copy.className = 'cart';
      copy.style.cssText = cart.style.cssText;
      copy.innerHTML = cart.innerHTML;
      docked.replaceChildren(copy);

      consoleEl.style.setProperty('--cart', cart.style.getPropertyValue('--cart'));
      consoleEl.style.setProperty('--cart-ink', cart.style.getPropertyValue('--cart-ink'));
      document.getElementById('boot-name').textContent = name;
      document.getElementById('monitor-url').textContent = cart.getAttribute('data-url');
      screenVideo.poster = '../images/carts/' + id + '.webp';
      screenVideo.src = '../images/carts/' + id + '.mp4';
      screenVideo.setAttribute('aria-label', 'Recording of ' + name + ' in use');

      if (!animate || reducedMotion.matches) {
        playScreen();
        return;
      }

      // fly from the shelf, lift over the slot, then drop in
      var to = copy.getBoundingClientRect();
      copy.animate([
        { transform: 'translate(' + (from.left - to.left) + 'px, ' + (from.top - to.top) + 'px) scale(' + from.width / to.width + ')' },
        { transform: 'translate(0, -55%) rotate(5deg)', offset: 0.62 },
        { transform: 'none' }
      ], { duration: 720, easing: 'cubic-bezier(0.3, 0.7, 0.2, 1)' });

      consoleEl.classList.remove('is-booting');
      void consoleEl.offsetWidth; // restart the boot animation
      consoleEl.classList.add('is-booting');

      var article = document.getElementById(cart.getAttribute('aria-controls'));
      article.classList.remove('is-entering');
      void article.offsetWidth;
      article.classList.add('is-entering');

      window.setTimeout(playScreen, 650);
    };

    carts.forEach(function (cart) {
      cart.addEventListener('click', function () {
        if (cart.getAttribute('aria-pressed') !== 'true') insert(cart, true);
      });
    });

    // only spend CPU on the recording while the monitor is on screen
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        onScreen = entries[0].isIntersecting;
        if (onScreen) playScreen(); else screenVideo.pause();
      }).observe(screenVideo);
    }

    insert(carts[0], false);
  }

  /* -- 6. Contact form --------------------------------------------------- */
  /* Sent with fetch to Formspree; without JS the form action still submits. */

  var form = document.getElementById('contact-form');
  var status = document.getElementById('form-status');
  var submitButton = document.getElementById('submit-btn');

  if (form && status && submitButton) {
    var checks = [
      {
        field: 'name',
        isValid: function (value) { return value.trim().length > 0; }
      },
      {
        field: 'email',
        isValid: function (value) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim()); }
      },
      {
        field: 'message',
        isValid: function (value) { return value.trim().length > 1; }
      }
    ];

    function showFieldState(check) {
      var input = document.getElementById(check.field);
      var error = document.getElementById(check.field + '-error');
      var wrapper = input.closest('.field');
      var valid = check.isValid(input.value);

      error.hidden = valid;
      input.setAttribute('aria-invalid', String(!valid));

      if (valid) {
        wrapper.removeAttribute('data-invalid');
        input.removeAttribute('aria-describedby');
      } else {
        wrapper.setAttribute('data-invalid', '');
        input.setAttribute('aria-describedby', check.field + '-error');
      }

      return valid;
    }

    // Once a field has been flagged, re-check it as the visitor types.
    checks.forEach(function (check) {
      var input = document.getElementById(check.field);

      input.addEventListener('input', function () {
        if (input.closest('.field').hasAttribute('data-invalid')) showFieldState(check);
      });
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();

      if (submitButton.disabled) return; // guard against a double click

      var firstInvalid = null;

      checks.forEach(function (check) {
        var valid = showFieldState(check);
        if (!valid && !firstInvalid) firstInvalid = document.getElementById(check.field);
      });

      if (firstInvalid) {
        status.textContent = 'Please check the highlighted fields.';
        status.dataset.state = 'error';
        firstInvalid.focus();
        return;
      }

      submitButton.disabled = true;
      status.dataset.state = 'sending';
      status.textContent = 'Sending your message.';

      fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' }
      })
        .then(function (response) {
          if (!response.ok) throw new Error('Formspree returned ' + response.status);

          form.reset();
          status.dataset.state = 'success';
          status.textContent = 'Thanks, your message is on its way. I will get back to you soon.';
          submitButton.disabled = false;
        })
        .catch(function () {
          status.dataset.state = 'error';
          status.textContent = 'Something went wrong sending that. You can email me directly at eddyalejramos@gmail.com.';
          submitButton.disabled = false;
        });
    });
  }

  /* -- 7. Certificate lightbox ------------------------------------------- */
  /* Thumbnails are real buttons: without JS they do nothing rather than fail. */

  var lightbox = document.getElementById('lightbox');
  var lightboxImg = document.getElementById('lightbox-img');
  var lightboxClose = document.getElementById('lightbox-close');
  var certButtons = document.querySelectorAll('[data-cert]');

  if (lightbox && lightboxImg && certButtons.length) {
    var lastFocused = null;

    var openLightbox = function (button) {
      var full = button.getAttribute('data-full');
      var thumb = button.querySelector('img');
      if (!full) return;

      lastFocused = button;
      lightboxImg.src = full;
      // The thumbnail's alt already describes the certificate, so reuse it
      // rather than writing the same thing twice in the markup.
      lightboxImg.alt = thumb ? thumb.getAttribute('alt') || '' : '';
      lightbox.hidden = false;
      document.body.style.overflow = 'hidden';
      if (lightboxClose) lightboxClose.focus();
    };

    var closeLightbox = function () {
      lightbox.hidden = true;
      lightboxImg.src = '';
      document.body.style.overflow = '';
      if (lastFocused) lastFocused.focus();
    };

    Array.prototype.forEach.call(certButtons, function (button) {
      button.addEventListener('click', function () { openLightbox(button); });
    });

    if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);

    // Clicking the backdrop closes it, clicking the image itself does not.
    lightbox.addEventListener('click', function (event) {
      if (event.target === lightbox) closeLightbox();
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && !lightbox.hidden) closeLightbox();
    });
  }
})();
