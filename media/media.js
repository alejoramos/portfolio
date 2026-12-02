// Eddy Ramos, media portfolio: loops that play while on screen, one shared
// viewer, the before/after slider, the card flip and the thin scroll timeline.
// Every tile is a plain link to its file, so the page still works without JS.

(() => {
  const $ = (id) => document.getElementById(id);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // -- Muted loops (and the hero montage) play only while on screen ----------

  if (!reduce) {
    const io = new IntersectionObserver((entries) => {
      for (const { target: v, isIntersecting } of entries) {
        if (!isIntersecting) { v.pause(); continue; }
        if (v.dataset.src && !v.getAttribute('src')) v.src = v.dataset.src;
        v.play().catch(() => {});
      }
    }, { threshold: 0.25 });
    io.observe($('hero-video'));
    document.querySelectorAll('video[data-loop]').forEach((v) => io.observe(v));
  }

  // -- Viewer: every image and video opens in the same dialog ----------------

  const viewer = $('viewer');
  const vImg = $('viewer-img');
  const vVid = $('viewer-vid');
  const prev = $('viewer-prev');
  const next = $('viewer-next');
  let group = [];
  let index = 0;

  function stopVideo() {
    vVid.pause();
    vVid.removeAttribute('src');
    vVid.load(); // stops the download of a long film
  }

  function show(link) {
    const isVideo = link.dataset.view === 'video';
    $('viewer-title').textContent = link.dataset.title;
    vImg.hidden = isVideo;
    vVid.hidden = !isVideo;
    if (isVideo) {
      const preview = link.querySelector('video') || link.closest('.film').querySelector('video');
      vVid.poster = preview.poster;
      vVid.src = link.getAttribute('href');
    } else {
      stopVideo();
      vImg.src = link.getAttribute('href');
      vImg.alt = link.querySelector('img').alt;
    }
    group = link.dataset.group ? [...document.querySelectorAll(`a[data-group="${link.dataset.group}"]`)] : [link];
    index = group.indexOf(link);
    prev.hidden = next.hidden = group.length < 2;
    $('viewer-count').textContent = group.length > 1 ? `${index + 1} / ${group.length}` : '';
  }

  function step(d) {
    index = (index + d + group.length) % group.length;
    show(group[index]);
  }

  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[data-view]');
    if (!link || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    show(link);
    viewer.showModal();
    if (!vVid.hidden) vVid.play().catch(() => {});
  });

  prev.addEventListener('click', () => step(-1));
  next.addEventListener('click', () => step(1));
  $('viewer-close').addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', (e) => { if (e.target === viewer) viewer.close(); });
  viewer.addEventListener('close', stopVideo);
  viewer.addEventListener('keydown', (e) => {
    if (next.hidden || !vVid.hidden) return;
    if (e.key === 'ArrowRight') step(1);
    if (e.key === 'ArrowLeft') step(-1);
  });

  // -- Then and Now: the range input moves the wipe ---------------------------

  const compare = $('compare');
  compare.querySelector('input').addEventListener('input', (e) => {
    compare.style.setProperty('--w', e.target.value / 100);
  });

  // -- 2FIT business card turns over -------------------------------------------

  const card = $('card');
  const turn = $('card-turn');
  turn.addEventListener('click', () => {
    turn.setAttribute('aria-pressed', card.classList.toggle('is-flipped'));
  });

  // -- Scroll timeline and the active topic -------------------------------------

  const secs = ['films', 'animation', 'design', 'photography', 'sketchbook'].map($);
  const segs = [...document.querySelectorAll('.scrub span')];
  const links = [...document.querySelectorAll('.topics a')];
  const topics = $('topics');
  const scrub = $('scrub');
  const top = document.querySelector('.top');
  let active = -1;
  let queued = false;

  // a section counts as "now playing" once it crosses 40% down the screen
  const readLine = () => innerHeight * 0.4;

  function update() {
    queued = false;
    const line = readLine();
    const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
    let sum = 0;
    let cur = -1;
    secs.forEach((s, i) => {
      const r = s.getBoundingClientRect();
      const f = atEnd ? 1 : Math.min(1, Math.max(0, (line - r.top) / r.height));
      segs[i].style.setProperty('--f', f.toFixed(3));
      sum += f;
      if (r.top <= line && r.bottom > line) cur = i;
    });
    scrub.style.setProperty('--p', (sum / secs.length).toFixed(4));

    if (cur === active) return;
    active = cur;
    links.forEach((a, i) => {
      if (i === cur) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
    // on phones the menu scrolls sideways: keep the current topic in view
    if (cur >= 0 && topics.scrollWidth > topics.clientWidth) {
      const a = links[cur];
      topics.scrollTo({ left: a.offsetLeft - topics.offsetLeft - (topics.clientWidth - a.offsetWidth) / 2 });
    }
  }

  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  update();

  scrub.addEventListener('click', (e) => {
    const x = (e.clientX / innerWidth) * secs.length;
    const i = Math.min(secs.length - 1, Math.floor(x));
    const s = secs[i];
    const docTop = s.getBoundingClientRect().top + scrollY;
    scrollTo({ top: Math.max(docTop - top.offsetHeight, docTop + (x - i) * s.offsetHeight - readLine()) });
  });
})();
