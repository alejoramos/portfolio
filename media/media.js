// Media reel. The page is one tall scroll; every piece owns a stretch of it,
// and whatever sits under the playhead plays in the monitor.

const VID = 'assets/video/';
const IMG = 'assets/img/';
const LANES = { film: 'V1 Film', motion: 'V2 Motion', design: 'V3 Design', photo: 'V4 Photo' };

// len = how much scroll a piece gets, in sequence units. Steps split it evenly.
const CLIPS = [
  {
    id: 'deadly-silence', lane: 'film', title: 'Deadly Silence', len: 3, full: 'deadly-silence.mp4',
    props: { Type: 'Short film', Length: '3:14', Sound: 'Yes' },
    text: 'My final film project. The monitor plays a silent preview; the full cut plays with sound.',
    steps: [{ video: 'deadly-silence-loop.mp4', poster: 'deadly-silence-poster' }],
  },
  {
    id: 'nike', lane: 'motion', title: 'Nike Type Spot', len: 2,
    props: { Type: 'Kinetic type', Length: '0:15', Sound: 'No' },
    text: 'A 15 second spot for a Nike sale, made only from type and the swoosh.',
    steps: [{ video: 'nike.mp4', poster: 'nike-poster' }],
  },
  {
    id: 'old-friends', lane: 'design', title: 'Old Friends', len: 5,
    props: { Type: 'Movie poster', Steps: '5' },
    text: 'A movie poster drawn from a photo collage. Keep scrolling to go from reference to sketch, line work, color and colorways.',
    steps: [
      { label: 'Reference', img: 'old-friends-reference', alt: 'Photo collage used as reference: three movie characters in front of an explosion, under the Old Friends title.' },
      { label: 'Sketch', img: 'old-friends-sketch', alt: 'Loose sketch tracing the three characters and the title.' },
      { label: 'Line work', img: 'old-friends-line', alt: 'Clean line art of the poster with heavier outer strokes.' },
      { label: 'Color', img: 'old-friends-final', alt: 'Finished Old Friends poster in orange and red, the three characters in flat color.' },
      { label: 'Colorways', img: 'old-friends-colorways', alt: 'The finished poster repeated in five color schemes: red, green, blue, yellow and purple.' },
    ],
  },
  {
    id: 'missing-note', lane: 'film', title: 'The Missing Note', len: 3, full: 'missing-note.mp4',
    props: { Type: 'Short film', Length: '2:20', Sound: 'Yes' },
    text: 'My first short film. The monitor plays a silent preview; the full film plays with sound.',
    steps: [{ video: 'missing-note-loop.mp4', poster: 'missing-note-poster' }],
  },
  {
    id: 'heartless', lane: 'motion', title: 'Heartless', len: 3, full: 'heartless.mp4',
    props: { Type: 'Animation', Length: '0:55', Sound: 'Yes' },
    text: 'Animated type and simple shapes, timed to the audio. It started as a nine panel storyboard.',
    steps: [
      { label: 'Storyboard', img: 'heartless-storyboard', alt: 'Nine panel storyboard for Heartless, each panel a line of text or a simple drawing.' },
      { label: 'Animation', video: 'heartless.mp4', poster: 'heartless-poster' },
    ],
  },
  {
    id: 'sculpture-walk', lane: 'photo', title: 'Sculpture Walk', len: 4,
    props: { Type: 'Photo series', Photos: '5' },
    text: 'A photo walk around public sculptures and buildings, mostly shot after dark.',
    steps: [
      { label: 'Chapel', img: 'sculpture-1', alt: 'Brick chapel wall with a large cross above a row of stone benches, at dusk.' },
      { label: 'Readers', img: 'sculpture-2', alt: 'Bronze figures bent over a book, lit by a street lamp at night.' },
      { label: 'Stairwell', img: 'sculpture-3', alt: 'Dark bronze figure on a white plinth beside a stairwell.' },
      { label: 'Courts', img: 'sculpture-4', alt: 'Tennis court fence at night under bright floodlights.' },
      { label: 'Arches', img: 'sculpture-5', alt: 'Looking straight up through brick arches into a lit tower at night.' },
    ],
  },
  {
    id: '2fit', lane: 'design', title: '2FIT', len: 4,
    props: { Type: 'Branding', Pieces: 'Logo, business card' },
    text: 'Branding for 2FIT, from rough logo sketches to the final mark and a two-sided business card.',
    steps: [
      { label: 'Sketches', img: '2fit-sketches', alt: 'Page of pencil sketches exploring 2FIT logo ideas.' },
      { label: 'Logo', img: '2fit-logo', alt: 'Final 2FIT logo: white italic letters on a blue oval.' },
      { label: 'Business card', card: true },
    ],
  },
  {
    id: 'soccer-futbol', lane: 'motion', title: 'Soccer Futbol', len: 3, full: 'soccer-futbol.mp4',
    props: { Type: 'Logo and vertical ad', Length: '0:36', Sound: 'Yes' },
    text: 'A logo and a vertical video ad for Soccer Futbol, made to be watched on a phone.',
    steps: [
      { label: 'Logo', img: 'soccer-futbol-logo', alt: 'Soccer Futbol logo: an orange badge with a ball, ringed by the words Soccer Futbol, the only way to go.' },
      { label: 'Ad', video: 'soccer-futbol.mp4', poster: 'soccer-futbol-poster' },
    ],
  },
  {
    id: 'the-comeback', lane: 'design', title: 'The Comeback', len: 2,
    props: { Type: 'Movie poster' },
    text: 'A poster built from black silhouettes and repeated type.',
    steps: [{ img: 'the-comeback', alt: 'The Comeback poster: the title repeated three times above three armed silhouettes on white.' }],
  },
  {
    id: 'sweet-treats', lane: 'motion', title: 'Sweet Treats', len: 2,
    props: { Type: 'Animated ad', Length: '0:20', Sound: 'No' },
    text: 'A short animated ad for a cupcake shop called Sweet Treats.',
    steps: [{ video: 'sweet-treats.mp4', poster: 'sweet-treats-poster' }],
  },
  {
    id: 'then-and-now', lane: 'design', title: 'Then and Now', len: 3,
    props: { Type: 'Photo composite', Tool: 'Photoshop' },
    text: 'A new figure placed into a historical black and white photo. Scroll to wipe from the original to the edit.',
    steps: [{ compare: true }],
  },
  {
    id: 'sukkot', lane: 'photo', title: 'Sukkot', len: 3.5,
    props: { Type: 'Event coverage', Photos: '4' },
    text: 'Photos from a Sukkot celebration, from setting up to the group shot.',
    steps: [
      { label: 'Setup', img: 'sukkot-1', alt: 'People decorating a wooden sukkah on a lawn on a sunny afternoon.' },
      { label: 'Sign', img: 'sukkot-3', alt: 'A Happy Sukkot banner hanging inside the sukkah, with people gathered below.' },
      { label: 'Decorating', img: 'sukkot-4', alt: 'People hanging paper decorations from the roof of the sukkah.' },
      { label: 'Group', img: 'sukkot-2', alt: 'Group photo of about a dozen people in front of the sukkah.' },
    ],
  },
  {
    id: 'portrait', lane: 'photo', title: 'Portrait', len: 2,
    props: { Type: 'Portrait' },
    text: 'A close portrait shot in natural light.',
    steps: [{ img: 'portrait', alt: 'Close portrait of a young man in glasses covering part of his face with his hand.' }],
  },
];

const INTRO = 1.6;
const OUTRO = 2.2;
let END = INTRO;
for (const c of CLIPS) { c.start = END; END += c.len; }
const TOTAL = END + OUTRO;

const $ = (id) => document.getElementById(id);
const reel = $('reel');
const strip = $('strip');
const tracks = $('tracks');
const playheadEl = tracks.querySelector('.playhead');
const monImg = $('mon-img');
const monVid = $('mon-vid');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');

let scrollUnit = 1; // page px per sequence unit
let laneUnit = 1;   // timeline px per sequence unit
let current = null; // 'intro', 'outro' or a clip index
let currentStep = -1;
let autoplay = false;

// 24 fps timecode; one sequence unit counts as four seconds of "tape".
function timecode(t) {
  const f = Math.floor(t * 4 * 24);
  return [Math.floor(f / 86400), Math.floor(f / 1440) % 60, Math.floor(f / 24) % 60, f % 24]
    .map((n) => String(n).padStart(2, '0')).join(':');
}

// -- Build the timeline ----------------------------------------------------

function buildTimeline() {
  laneUnit = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--unit')) || 132;
  strip.style.width = `${(TOTAL + 4) * laneUnit}px`;

  const ruler = $('ruler');
  ruler.textContent = '';
  for (let k = 0; k <= TOTAL + 3; k += 2) {
    const s = document.createElement('span');
    s.style.left = `${k * laneUnit}px`;
    s.textContent = timecode(k).slice(3, 8);
    ruler.append(s);
  }

  for (const lane of strip.querySelectorAll('.lane')) lane.textContent = '';
  CLIPS.forEach((c, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'clip';
    b.textContent = c.title;
    b.setAttribute('aria-label', `${c.title}, ${c.props.Type}`);
    b.style.left = `${c.start * laneUnit}px`;
    b.style.width = `${c.len * laneUnit - 3}px`;
    b.style.setProperty('--c', `var(--${c.lane})`);
    const first = c.steps[0];
    b.style.setProperty('--thumb', `url("${IMG}thumb/${first.poster || first.img || (first.card ? '2fit-card-front' : 'then-and-now-after')}.webp")`);
    for (let k = 1; k < c.steps.length; k++) {
      const cut = document.createElement('i');
      cut.style.left = `${(k / c.steps.length) * 100}%`;
      b.append(cut);
    }
    b.addEventListener('click', () => goTo(c.start + 0.02));
    c.button = b;
    strip.querySelector(`[data-lane="${c.lane}"]`).append(b);
  });
}

// -- Layout ------------------------------------------------------------------

function layout() {
  const t = scrollY / scrollUnit;
  scrollUnit = Math.max(240, innerHeight * 0.42);
  reel.style.height = `${TOTAL * scrollUnit + innerHeight}px`;
  buildTimeline();
  if (t > 0) scrollTo(0, t * scrollUnit);
  render();
}

// -- Monitor ----------------------------------------------------------------

function showLayer(name) {
  for (const el of document.querySelectorAll('[data-layer]')) el.classList.toggle('on', el.dataset.layer === name);
  if (name !== 'video') monVid.pause();
}

function preload(clip) {
  if (!clip) return;
  for (const s of clip.steps) if (s.img) new Image().src = `${IMG}${s.img}.webp`;
}

function setStep(clip, k) {
  const step = clip.steps[k];
  const n = clip.steps.length;
  $('mon-tag').textContent = n > 1 ? `${String(k + 1).padStart(2, '0')}/${String(n).padStart(2, '0')}  ${step.label}` : '';
  $('insp-stages').querySelectorAll('button').forEach((b, j) => {
    if (j === k) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
  });

  if (step.video) {
    const src = VID + step.video;
    if (!monVid.src.endsWith(src)) {
      monVid.poster = `${IMG}${step.poster}.webp`;
      monVid.src = src;
    }
    showLayer('video');
    if (!reduce.matches) monVid.play().catch(() => {});
  } else if (step.img) {
    monImg.src = `${IMG}${step.img}.webp`;
    monImg.alt = step.alt;
    showLayer('img');
  } else {
    showLayer(step.card ? 'card' : 'compare');
  }
}

function setClip(i) {
  const c = CLIPS[i];
  const insp = $('inspector');
  insp.style.setProperty('--c', `var(--${c.lane})`);
  $('insp-lane').textContent = LANES[c.lane];
  $('insp-title').textContent = c.title;
  $('insp-text').textContent = c.text;

  const props = $('insp-props');
  props.textContent = '';
  for (const [k, v] of Object.entries(c.props)) {
    const row = document.createElement('div');
    row.style.display = 'contents';
    row.innerHTML = '<dt></dt><dd></dd>';
    row.firstChild.textContent = k;
    row.lastChild.textContent = v;
    props.append(row);
  }

  const list = $('insp-stages');
  list.textContent = '';
  if (c.steps.length > 1) {
    c.steps.forEach((s, k) => {
      const li = document.createElement('li');
      const b = document.createElement('button');
      b.type = 'button';
      b.innerHTML = `<span>${String(k + 1).padStart(2, '0')}</span>`;
      b.append(s.label);
      b.addEventListener('click', () => goTo(c.start + (c.len * k) / c.steps.length + 0.02));
      li.append(b);
      list.append(li);
    });
  }

  const watch = $('watch');
  watch.hidden = !c.full;
  if (c.full) $('watch-label').textContent = `Watch with sound, ${c.props.Length}`;

  for (const other of CLIPS) other.button.classList.toggle('is-active', other === c);
  $('status').textContent = `${c.title}, ${c.props.Type}`;
  preload(CLIPS[i + 1]);
}

function setSlate(name) {
  showLayer(name);
  $('mon-tag').textContent = '';
  $('watch').hidden = true;
  for (const c of CLIPS) c.button.classList.remove('is-active');
  const insp = $('inspector');
  insp.style.removeProperty('--c');
  $('insp-props').textContent = '';
  $('insp-stages').textContent = '';
  $('insp-lane').textContent = name === 'intro' ? 'Start' : 'End';
  $('insp-title').textContent = name === 'intro' ? 'Ready' : "That's the reel";
  $('insp-text').textContent = name === 'intro'
    ? 'Thirteen pieces on four tracks: film, motion, design and photo. Scroll and the playhead moves through them, or pick any clip on the timeline.'
    : 'Thanks for watching. My web development work lives in a separate portfolio.';
  if (name === 'intro') preload(CLIPS[0]);
}

// -- Render: runs on every scroll frame --------------------------------------

function render() {
  const t = Math.min(TOTAL, Math.max(0, scrollY / scrollUnit));
  strip.style.transform = `translate3d(${playheadEl.offsetLeft - t * laneUnit}px, 0, 0)`;
  $('tc').textContent = timecode(t);

  if (t < INTRO) {
    if (current !== 'intro') { current = 'intro'; currentStep = -1; setSlate('intro'); }
    const p = t / INTRO;
    $('leader-num').textContent = String(3 - Math.min(2, Math.floor(p * 3)));
    $('frame').style.setProperty('--sweep', ((p * 3) % 1).toFixed(3));
    return;
  }
  if (t >= END) {
    if (current !== 'outro') { current = 'outro'; currentStep = -1; setSlate('outro'); }
    return;
  }

  const i = CLIPS.findIndex((c) => t < c.start + c.len);
  const c = CLIPS[i];
  if (current !== i) { current = i; currentStep = -1; setClip(i); }

  const n = c.steps.length;
  const s = (t - c.start) / c.len * n;
  const k = Math.min(n - 1, Math.floor(s));
  const local = s - k;
  if (k !== currentStep) { currentStep = k; setStep(c, k); }

  const step = c.steps[k];
  if (step.compare) {
    const w = Math.min(1, Math.max(0, (local - 0.15) / 0.7));
    $('compare').style.setProperty('--w', w.toFixed(3));
  }
  if (step.card) {
    const f = Math.min(1, Math.max(0, (local - 0.3) / 0.4));
    const flip = reduce.matches ? (f < 0.5 ? 0 : 180) : f * 180;
    const card = $('card3d');
    card.style.setProperty('--flip', `${flip}deg`);
    card.style.setProperty('--tilt', `${Math.sin(f * Math.PI) * 10}deg`);
  }
}

let ticking = false;
addEventListener('scroll', () => {
  if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; render(); }); }
}, { passive: true });

// -- Navigation ----------------------------------------------------------------

function goTo(t) {
  stopAutoplay();
  scrollTo({ top: t * scrollUnit, behavior: reduce.matches ? 'auto' : 'smooth' });
}

function jump(dir) {
  const t = scrollY / scrollUnit;
  const marks = [0, ...CLIPS.map((c) => c.start), END];
  if (dir > 0) {
    const next = marks.find((m) => m > t + 0.05);
    goTo(next === undefined ? TOTAL : next + 0.02);
  } else {
    // like an editor: the first press goes to the start of this clip, the next to the one before
    const prev = [...marks].reverse().find((m) => m < t - 0.3);
    goTo(prev === undefined ? 0 : prev + 0.02);
  }
}

$('prev').addEventListener('click', () => jump(-1));
$('next').addEventListener('click', () => jump(1));

// Play scrolls the page at a steady rate, like a playing timeline.
let lastFrame = 0;
function tick(now) {
  if (!autoplay) return;
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  const y = scrollY + scrollUnit * 0.45 * dt;
  scrollTo(0, y);
  if (y >= TOTAL * scrollUnit - 1) { stopAutoplay(); return; }
  requestAnimationFrame(tick);
}

function startAutoplay() {
  if (scrollY >= TOTAL * scrollUnit - 2) scrollTo(0, 0);
  autoplay = true;
  $('play').setAttribute('aria-pressed', 'true');
  $('play').setAttribute('aria-label', 'Pause the reel');
  lastFrame = performance.now();
  requestAnimationFrame(tick);
}

function stopAutoplay() {
  if (!autoplay) return;
  autoplay = false;
  $('play').setAttribute('aria-pressed', 'false');
  $('play').setAttribute('aria-label', 'Play the reel');
}

$('play').addEventListener('click', () => (autoplay ? stopAutoplay() : startAutoplay()));
addEventListener('wheel', stopAutoplay, { passive: true });
addEventListener('touchstart', stopAutoplay, { passive: true });

addEventListener('keydown', (e) => {
  if ($('player').open || e.altKey || e.ctrlKey || e.metaKey) return;
  const onControl = e.target instanceof Element && e.target.closest('button, a, input, textarea, select');
  if (e.key === ' ' && !onControl) { e.preventDefault(); autoplay ? stopAutoplay() : startAutoplay(); }
  else if (e.key === 'ArrowRight') { e.preventDefault(); jump(1); }
  else if (e.key === 'ArrowLeft') { e.preventDefault(); jump(-1); }
  else if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End'].includes(e.key)) stopAutoplay();
});

// -- Full player with sound --------------------------------------------------------

const player = $('player');
const playerVid = $('player-vid');

$('watch').addEventListener('click', () => {
  const c = CLIPS[current];
  if (!c || !c.full) return;
  stopAutoplay();
  monVid.pause();
  $('player-title').textContent = c.title;
  playerVid.poster = `${IMG}${c.id}-poster.webp`;
  playerVid.src = VID + c.full;
  player.showModal();
  playerVid.play().catch(() => {});
});

$('player-close').addEventListener('click', () => player.close());
player.addEventListener('click', (e) => { if (e.target === player) player.close(); });
player.addEventListener('close', () => {
  playerVid.pause();
  playerVid.removeAttribute('src');
  playerVid.load(); // stops the download of a long film
  if (typeof current === 'number' && CLIPS[current].steps[currentStep]?.video && !reduce.matches) monVid.play().catch(() => {});
});

// -- Start -------------------------------------------------------------------

layout();
let resizeTimer;
let lastSize = [innerWidth, innerHeight];
addEventListener('resize', () => {
  // mobile browsers resize while the URL bar slides; relayout only for real changes
  if (innerWidth === lastSize[0] && Math.abs(innerHeight - lastSize[1]) < 150) return;
  lastSize = [innerWidth, innerHeight];
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(layout, 150);
});

const hashClip = CLIPS.find((c) => `#${c.id}` === location.hash);
if (hashClip) scrollTo(0, (hashClip.start + 0.02) * scrollUnit);
