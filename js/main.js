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

  /* -- 2b. Design canvas ---------------------------------------------------- */
  /* The page reads like an open design file: rulers that follow the mouse, a
     selection box with the real size of what you point at, spacing measured on
     the live layout, comment pins, and a second cursor that edits the hero. */

  var hero = document.getElementById('top');
  var masthead = document.getElementById('masthead');
  var mouseMQ = window.matchMedia('(min-width: 961px) and (hover: hover) and (pointer: fine)');

  // position of el inside host, ignoring transforms (the reveal animation moves things)
  function offsetIn(el, host) {
    var x = 0;
    var y = 0;
    while (el && el !== host) {
      x += el.offsetLeft;
      y += el.offsetTop;
      el = el.offsetParent;
    }
    return { x: x, y: y };
  }

  // Selection box
  var selectBox = document.createElement('div');
  selectBox.className = 'select';
  selectBox.setAttribute('aria-hidden', 'true');
  selectBox.innerHTML = '<i></i><i></i><i></i><i></i><span></span>';
  document.body.appendChild(selectBox);

  var selectable = '.hero-title, .lede, .lede-secondary, .hero-actions .btn, .hero-media, .window, ' +
    '.section-title, .section-note, .about-body > p, .about-facts > div, .about-portrait img, .toolkit > div, .cert, .contact-direct';
  var selected = hero ? hero.querySelector('.hero-title') : null;
  var rulerQueued = false;

  function placeSelection() {
    if (!selected) return;
    var r = selected.getBoundingClientRect();
    selectBox.style.translate = (r.left + window.scrollX) + 'px ' + (r.top + window.scrollY) + 'px';
    selectBox.style.width = r.width + 'px';
    selectBox.style.height = r.height + 'px';
    selectBox.lastChild.textContent = Math.round(r.width) + ' × ' + Math.round(r.height);
  }

  document.addEventListener('pointerover', function (event) {
    if (!mouseMQ.matches || !event.target.closest) return;
    var target = event.target.closest(selectable);
    if (!target || target === selected) return;
    selected = target;
    placeSelection();
    requestRulers();
  });

  // Rulers: drawn on two canvases, zero at the left edge of the content column
  var rulerX = document.createElement('canvas');
  var rulerY = document.createElement('canvas');
  rulerX.className = 'ruler ruler-x';
  rulerY.className = 'ruler ruler-y';
  rulerX.setAttribute('aria-hidden', 'true');
  rulerY.setAttribute('aria-hidden', 'true');
  if (masthead) masthead.appendChild(rulerX);
  document.body.appendChild(rulerY);

  var pointer = null;
  var column = document.querySelector('.hero .shell') || document.body;

  function drawRuler(canvas, horizontal, origin, band, mark, colors) {
    var dpr = window.devicePixelRatio || 1;
    var w = canvas.clientWidth;
    var h = canvas.clientHeight;
    var length = horizontal ? w : h;
    var depth = horizontal ? h : w;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    var ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = colors.bg;
    ctx.fillRect(0, 0, w, h);

    function label(text, at, color) {
      ctx.fillStyle = color;
      ctx.save();
      if (horizontal) {
        ctx.translate(at + 3, 8);
      } else {
        ctx.translate(8, at - 3);
        ctx.rotate(-Math.PI / 2);
      }
      ctx.fillText(text, 0, 0);
      ctx.restore();
    }

    function line(at, size, color) {
      ctx.fillStyle = color;
      if (horizontal) ctx.fillRect(Math.round(at), depth - size, 1, size);
      else ctx.fillRect(depth - size, Math.round(at), size, 1);
    }

    ctx.font = '9px ui-monospace, Consolas, monospace';
    ctx.textBaseline = 'middle';

    if (band) {
      ctx.fillStyle = colors.wash;
      if (horizontal) ctx.fillRect(band[0], 0, band[1] - band[0], depth);
      else ctx.fillRect(0, band[0], depth, band[1] - band[0]);
    }

    for (var v = Math.floor(-origin / 10) * 10; origin + v <= length; v += 10) {
      var at = origin + v;
      if (v % 100 === 0) {
        line(at, depth, colors.tick);
        label(String(v), at, colors.text);
      } else {
        line(at, v % 50 === 0 ? 7 : 4, colors.tick);
      }
    }

    if (band) {
      line(band[0], depth, colors.accent);
      line(band[1], depth, colors.accent);
    }

    if (mark !== null) {
      line(mark, depth, colors.accent);
      label(String(Math.round(mark - origin)), mark, colors.accent);
    }

    // the edge next to the page
    ctx.fillStyle = colors.tick;
    if (horizontal) ctx.fillRect(0, depth - 1, length, 1);
    else ctx.fillRect(depth - 1, 0, 1, length);
  }

  function drawRulers() {
    rulerQueued = false;
    if (!mouseMQ.matches) return;

    var style = getComputedStyle(root);
    var colors = {
      bg: style.getPropertyValue('--paper-raised'),
      tick: style.getPropertyValue('--rule'),
      text: style.getPropertyValue('--ink-muted'),
      accent: style.getPropertyValue('--accent'),
      wash: style.getPropertyValue('--accent-wash')
    };
    var originX = column.getBoundingClientRect().left + parseFloat(getComputedStyle(column).paddingLeft);
    var rect = selected ? selected.getBoundingClientRect() : null;

    drawRuler(rulerX, true, originX, rect && [rect.left, rect.right], pointer ? pointer.x : null, colors);
    drawRuler(rulerY, false, -window.scrollY, rect && [rect.top, rect.bottom], pointer ? pointer.y : null, colors);

    // a blank corner where the two rulers meet
    var ctx = rulerX.getContext('2d');
    ctx.fillStyle = colors.bg;
    ctx.fillRect(0, 0, 20, 20);
    ctx.fillStyle = colors.tick;
    ctx.fillRect(19, 0, 1, 20);
  }

  function requestRulers() {
    if (rulerQueued) return;
    rulerQueued = true;
    window.requestAnimationFrame(drawRulers);
  }

  document.addEventListener('pointermove', function (event) {
    if (event.pointerType !== 'mouse') return;
    pointer = { x: event.clientX, y: event.clientY };
    requestRulers();
  }, { passive: true });
  root.addEventListener('pointerleave', function () {
    pointer = null;
    requestRulers();
  });
  window.addEventListener('scroll', requestRulers, { passive: true });
  new MutationObserver(requestRulers).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

  // Measurements and comment pins, placed on the live layout
  var measures = [
    // the gap between the About heading and the text below it
    { host: '.section-about', a: '.section-head', b: '.about-grid', axis: 'y' },
    // the width of the label column in the toolkit
    { host: '.section-toolkit', a: '.toolkit dt', axis: 'x' }
  ];

  measures.forEach(function (m) {
    m.host = document.querySelector(m.host);
    if (!m.host) return;
    m.a = m.host.querySelector(m.a);
    m.b = m.b ? m.host.querySelector(m.b) : null;
    m.el = document.createElement('div');
    m.el.className = 'redline redline-' + m.axis;
    m.el.setAttribute('aria-hidden', 'true');
    m.el.innerHTML = '<span></span>';
    m.host.appendChild(m.el);
  });

  var pins = Array.prototype.slice.call(document.querySelectorAll('.pin[data-at]'));

  function placeMarks() {
    measures.forEach(function (m) {
      if (!m.el || !m.a) return;
      var a = offsetIn(m.a, m.host);
      var size;
      if (m.axis === 'y') {
        var b = offsetIn(m.b, m.host);
        size = b.y - (a.y + m.a.offsetHeight);
        m.el.style.left = (a.x - 4) + 'px';
        m.el.style.top = (a.y + m.a.offsetHeight) + 'px';
        m.el.style.height = size + 'px';
      } else {
        size = m.a.offsetWidth;
        m.el.style.left = a.x + 'px';
        m.el.style.top = (a.y - 14) + 'px';
        m.el.style.width = size + 'px';
      }
      m.el.firstChild.textContent = Math.round(size);
    });

    pins.forEach(function (pin) {
      var at = pin.getAttribute('data-at').split('|');
      var target = pin.closest('section').querySelector(at[0]);
      if (!target || !pin.offsetParent) return;
      var p = offsetIn(target, pin.offsetParent);
      pin.style.left = (p.x + target.offsetWidth * at[1] + Number(at[3])) + 'px';
      pin.style.top = (p.y + target.offsetHeight * at[2] + Number(at[4])) + 'px';
    });
  }

  // one note open at a time, and a click elsewhere closes it
  pins.forEach(function (pin) {
    pin.addEventListener('toggle', function () {
      if (!pin.open) return;
      pins.forEach(function (other) { if (other !== pin) other.open = false; });
    });
  });
  document.addEventListener('click', function (event) {
    pins.forEach(function (pin) { if (pin.open && !pin.contains(event.target)) pin.open = false; });
  });

  function layoutCanvas() {
    placeSelection();
    placeMarks();
    requestRulers();
  }

  window.addEventListener('resize', layoutCanvas);
  if (mouseMQ.addEventListener) mouseMQ.addEventListener('change', layoutCanvas);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layoutCanvas);
  window.addEventListener('load', layoutCanvas);
  layoutCanvas();
  // only animate the box once it has its first position, or it slides in from the corner
  window.requestAnimationFrame(function () { selectBox.classList.add('is-ready'); });

  // The second cursor: Eddy recolours "click.", drags a window, then wanders off
  var mate = document.getElementById('mate');
  var word = hero ? hero.querySelector('.hero-title em') : null;
  var frontWindow = hero ? hero.querySelector('.window-front') : null;
  var workButton = hero ? hero.querySelector('.hero-actions .btn') : null;

  if (mate && word && frontWindow && workButton) {
    var matePos = { x: 0, y: 0 };
    var heroInView = true;
    var dragged = false;
    var swatch = 0;

    var pointAt = function (el, fx, fy) {
      var h = hero.getBoundingClientRect();
      var r = el.getBoundingClientRect();
      return { x: r.left - h.left + r.width * fx, y: r.top - h.top + r.height * fy };
    };

    var setMate = function (p) {
      matePos = p;
      mate.style.transform = 'translate(' + p.x + 'px, ' + p.y + 'px)';
    };

    var wait = function (ms) {
      return new Promise(function (resolve) { window.setTimeout(resolve, ms); });
    };

    var glide = function (p, ms) {
      var from = 'translate(' + matePos.x + 'px, ' + matePos.y + 'px)';
      var to = 'translate(' + p.x + 'px, ' + p.y + 'px)';
      setMate(p);
      return mate.animate([{ transform: from }, { transform: to }], {
        duration: ms,
        easing: 'cubic-bezier(0.45, 0, 0.25, 1)'
      }).finished;
    };

    var press = function () {
      var ring = document.createElement('span');
      ring.className = 'mate-ring';
      ring.style.left = matePos.x + 'px';
      ring.style.top = matePos.y + 'px';
      hero.appendChild(ring);
      ring.animate([{ opacity: 1, scale: 0.4 }, { opacity: 0, scale: 1.5 }], { duration: 600, easing: 'ease-out' })
        .finished.then(function () { ring.remove(); });
      return mate.firstElementChild.animate([{ scale: 1 }, { scale: 0.8 }, { scale: 1 }], { duration: 260 }).finished;
    };

    var steps = [
      function () { return glide(pointAt(word, 0.78, 0.62), 1300); },
      function () {
        swatch = (swatch + 1) % 3;
        word.setAttribute('data-swatch', String(swatch));
        return press().then(function () { return wait(900); });
      },
      function () { return glide(pointAt(frontWindow, 0.42, 0.04), 1100); },
      function () {
        // drag the window by its title bar, then let go
        var start = dragged ? [-34, -20] : [0, 0];
        var end = dragged ? [0, 0] : [-34, -20];
        dragged = !dragged;
        frontWindow.animate([
          { transform: 'translate(' + start[0] + 'px, ' + start[1] + 'px)' },
          { transform: 'translate(' + end[0] + 'px, ' + end[1] + 'px)' }
        ], { duration: 900, easing: 'cubic-bezier(0.45, 0, 0.25, 1)', fill: 'forwards' });
        return glide({ x: matePos.x + end[0] - start[0], y: matePos.y + end[1] - start[1] }, 900)
          .then(function () { return wait(700); });
      },
      function () { return glide(pointAt(workButton, 0.7, 0.6), 1200).then(function () { return wait(1100); }); },
      function () {
        var h = hero.getBoundingClientRect();
        return glide({ x: h.width * 0.62, y: h.height * 0.92 }, 1400).then(function () { return wait(1600); });
      }
    ];

    var run = function (i) {
      if (!heroInView || document.hidden) {
        wait(500).then(function () { run(i); });
        return;
      }
      steps[i % steps.length]().then(function () { run(i + 1); }, function () { run(i + 1); });
    };

    if (reducedMotion.matches || !mate.animate) {
      // no motion: Eddy just stays parked next to the word
      var park = function () { setMate(pointAt(word, 0.82, 0.7)); };
      park();
      window.addEventListener('resize', park);
      window.addEventListener('load', park);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(park);
    } else {
      setMate(pointAt(frontWindow, 0.9, 0.9));
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (entries) {
          heroInView = entries[0].isIntersecting;
        }).observe(hero);
      }
      wait(1200).then(function () { run(0); });
    }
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
