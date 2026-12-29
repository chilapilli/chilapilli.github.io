(() => {
  const $ = (q, el = document) => el.querySelector(q), $$ = (q, el = document) => [...el.querySelectorAll(q)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const seen = (el, fn) => new IntersectionObserver(es => es.forEach(e => fn(e.isIntersecting)), {threshold: .45}).observe(el);

  // ---------- football: five minutes of a match, one row of labels per frame (25 a second)
  const DATA = {"truth": "A0H166A368H439A1480D1666H1804A2519H2600A3661H4161A4180H4581A4614D4704A5215H6108D6195A6653D6842H7204", "ours": "A0H291A1492D1661H1795A2496H2620A3662D4707A5227H6119D6167A6642D6840H7237", "base": "A0H283A519H616A1442H1566D1696H1744A2472H2606A3022H3068A3663H4464A4527H4656A5092H5443A5484D5511A5543D5912H6044A6178H6188A6197H6265D6325A6591H6812", "p": "=;996422212222213?DKA:721118GXcjijkjfa[OZbcbfhklllkjjkllkkllllkkkllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllcPdhklllllllllllllkf_^V]HHH733326545>NL[G@7:L^eiijkkkjkkklllllllllkljjjkjjijkklllllllllllllllllllllllllllllllllllllllllkkjhaSB51237<::=BHQ[`afhkiijklllkkllkkkkkhggfgjkjgghkllkkh_gbecdgihjkjjjijllllllllllkkjjkkjkkllllllllllllllllllllllllllkjiKB=71000112785><A?7222443211100013331000014753224:<R[S[@84646311121000011122112342101122124:=>35:CE<744556675:EINRTOILMP`hhjigedcdeefffghiiiijf_O93222000011224310000000000000111111002220123454223221000000110111123512111062668A;94556A?H@CI>E97<?BHYWVT]gifXQFAEIQLJJQ^]]PU]UBRUG=F;D=HCECCCAG?J3:>KGBA=;87<7==QU[Y;2138=<<BBDHHQXbhkjjjkkkkkllllllllllllllllllllllllllllllllllllllllllllllll"};
  const N = 7500, FPS = 25, COL = {H: '#4d8dff', A: '#ff5a4f', D: '#8d929c'};
  const SAY = {H: 'Barcelona have the ball', A: 'Athletic Club have the ball', D: 'The ball is out of play'};
  const unpack = s => { const out = new Array(N), m = [...s.matchAll(/([HAD])(\d+)/g)];
    m.forEach((r, i) => out.fill(r[1], +r[2], i + 1 < m.length ? +m[i + 1][2] : N)); return out; };
  const rows = [['Correct answer', unpack(DATA.truth)], ['Our model', unpack(DATA.ours)], ['Baseline', unpack(DATA.base)]];
  const prob = [...DATA.p].map(c => (c.charCodeAt(0) - 48) / 60);
  const fb = $('#football'), cv = $('canvas', fb), g = cv.getContext('2d'), slide = $('input', fb), play = $('button', fb), say = $('.say', fb), clock = $('.clock', fb);
  let f = 0, playing = false, last = 0, W = 0, H = 0, dpr = 1;
  const RH = 34, GAP = 10, TOP = 4;
  function size() { dpr = Math.min(3, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; draw(); }
  function draw() {
    if (!W) return;
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    g.textBaseline = 'alphabetic'; let y = TOP; const x = f / (N - 1) * W;
    rows.forEach(([name, lab], i) => {
      const ok = lab[f] === rows[0][1][f];
      g.font = '700 15px "Helvetica Neue",Helvetica,Arial,sans-serif'; g.fillStyle = '#fff'; g.fillText(name, 0, y + 13);
      if (i) { g.textAlign = 'right'; g.fillStyle = ok ? '#7ee0a0' : '#ffb3ad'; g.fillText(ok ? '✓ right' : '✗ wrong', W, y + 13); g.textAlign = 'left'; }
      y += 21;
      for (let s = 0; s < N;) { let e = s; while (e < N && lab[e] === lab[s]) e++;
        const a = s / N * W, b = e / N * W; g.globalAlpha = 1; g.fillStyle = COL[lab[s]]; g.fillRect(a, y, b - a, RH); s = e; }
      y += RH + GAP;
    });
    g.fillStyle = '#fff'; g.font = '700 15px "Helvetica Neue",Helvetica,Arial,sans-serif'; g.fillText('Who the model thinks has it', 0, y + 13); y += 21;
    const h = H - y - 6, py = v => y + (1 - v) * h;
    g.fillStyle = 'rgba(77,141,255,.2)'; g.fillRect(0, y, W, h / 2); g.fillStyle = 'rgba(255,90,79,.2)'; g.fillRect(0, y + h / 2, W, h / 2);
    g.font = '13px "Helvetica Neue",Helvetica,Arial,sans-serif'; g.fillStyle = 'rgba(255,255,255,.8)';
    g.beginPath(); prob.forEach((v, i) => g[i ? 'lineTo' : 'moveTo']((i + .5) / prob.length * W, py(v))); g.strokeStyle = '#fff'; g.lineWidth = 1.6; g.lineJoin = 'round'; g.stroke();
    g.fillStyle = '#fff'; g.fillRect(Math.min(W - 3, Math.max(0, x - 1.5)), TOP + 19, 3, H - TOP - 19);
    const l = rows[1][1][f]; say.textContent = SAY[l]; say.style.color = l === 'D' ? '#c4c8cf' : l === 'H' ? '#86b2ff' : '#ff8d85';
    const t = Math.floor(f / FPS); clock.textContent = `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
    slide.value = f; slide.setAttribute('aria-valuetext', clock.textContent + ', ' + SAY[l]);
  }
  function set(on) { playing = on; play.textContent = on ? 'Pause' : 'Play'; if (on) { if (f >= N - 1) f = 0; last = performance.now(); requestAnimationFrame(tick); } }
  function tick(t) { if (!playing) return; f = Math.min(N - 1, f + Math.max(0, Math.min(1500, t - last)) / 1000 * FPS * 12); last = t; const k = f; f = Math.round(f); draw(); f = k; if (f >= N - 1) { f = N - 1; set(false); } else requestAnimationFrame(tick); }
  let touched = false;
  play.onclick = () => { touched = true; f = Math.round(f); set(!playing); };
  slide.oninput = () => { touched = true; set(false); f = +slide.value; draw(); };
  const at = e => { const r = cv.getBoundingClientRect(); f = Math.round(Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * (N - 1)); draw(); };
  cv.onpointerdown = e => { touched = true; set(false); cv.setPointerCapture(e.pointerId); at(e); };
  cv.onpointermove = e => { if (cv.hasPointerCapture(e.pointerId)) at(e); };
  new ResizeObserver(() => { f = Math.round(f); size(); }).observe(cv);
  if (!calm) seen(cv, on => { if (!touched) { f = Math.round(f); if (on !== playing) set(on); } });

  // ---------- well logs: drag across a scan to trace it
  const wells = $('#wells');
  $$('.scan', wells).forEach((s, i) => {
    const r = $('input', s); let mine = false;
    const put = v => { s.style.setProperty('--x', v + '%'); r.value = v; };
    r.oninput = () => { mine = true; put(+r.value); };
    put(50);
    if (!calm) seen(s, on => { if (!on || mine) return; const t0 = performance.now() + i * 180;
      const go = t => { if (mine) return; const k = Math.max(0, Math.min(1, (t - t0) / 1500)); put(50 + 38 * Math.sin(k * Math.PI * 2) * (1 - k * .3)); if (k < 1) requestAnimationFrame(go); else { put(50); } }; requestAnimationFrame(go); });
  });
  const pick = (box, fn) => $$('button', box).forEach((b, i, all) => b.onclick = () => { all.forEach(o => o.setAttribute('aria-pressed', o === b)); fn(i); });
  pick($('.pick', wells), i => $$('.scan', wells).forEach((s, n) => { $('.top', s).src = `projects/well${n + 1}-${i + 1}.webp`; $('b', s).textContent = s.dataset.score.split(' ')[i]; }));

  // ---------- the bus app: a working mini version, then screens of the real one
  $$('.shots').forEach(box => { const im = $$('.screen > *', box), cap = $('figcaption', box), bs = $$('.pick button', box);
    const show = i => { im.forEach((m, n) => m.classList.toggle('on', n === i)); bs.forEach((b, n) => b.setAttribute('aria-pressed', n === i)); cap.textContent = im[i].dataset.say; };
    bs.forEach((b, i) => b.onclick = () => show(i)); show(0); });

  const app = $('#mini'), API = 'https://api.tfl.gov.uk';
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const list = $('.buses', app), stopName = $('.stop b', app), stopMore = $('.stop small', app), near = $('.near', app), form = $('form', app);
  let stops = [], nth = 0, buses = [], open = null, route = [], job = 0, timer = 0, live = false;
  const get = async u => { const r = await fetch(u); if (!r.ok) throw Object.assign(new Error('bad'), {status: r.status}); return r.json(); };
  const mins = iso => { const s = (new Date(iso) - Date.now()) / 1000; return s < 45 ? 'Due' : Math.round(s / 60) + ' min'; };
  const hhmm = iso => new Date(iso).toLocaleTimeString('en-GB', {hour: '2-digit', minute: '2-digit', timeZone: 'Europe/London'});
  const note = t => list.replaceChildren(el('p', 'note', t));
  const place = s => s.commonName + (s.stopLetter && !/^->/.test(s.stopLetter) ? ` (${s.stopLetter})` : '');
  function paint() {
    const due = buses.filter(b => new Date(b.expectedArrival) - Date.now() > -30000);
    if (!due.length) return note('No buses due here soon. Try the next stop.');
    const keep = list.scrollTop;
    list.replaceChildren(...due.slice(0, 8).flatMap(b => {
      const row = el('button', 'bus'); row.type = 'button'; row.setAttribute('aria-expanded', open === b.vehicleId);
      row.append(el('b', '', b.lineName), el('span', '', b.destinationName || b.towards || ''), el('strong', '', mins(b.expectedArrival)));
      row.onclick = () => ride(b);
      if (open !== b.vehicleId) return [row];
      const ol = el('ol'); if (!route.length) ol.append(el('li', '', 'Finding its next stops…'));
      route.slice(0, 7).forEach(s => { const li = el('li', s.naptanId === stops[nth].naptanId ? 'here' : ''); li.append(el('span', '', s.stationName), el('time', '', hhmm(s.expectedArrival))); ol.append(li); });
      return [row, ol]; }));
    list.scrollTop = keep;
  }
  async function ride(b) { if (open === b.vehicleId) { open = null; return paint(); }
    open = b.vehicleId; route = []; paint();
    try { const r = await get(`${API}/Vehicle/${encodeURIComponent(b.vehicleId)}/Arrivals`); if (open !== b.vehicleId) return;
      route = r.filter(s => s.lineName === b.lineName).sort((x, y) => new Date(x.expectedArrival) - new Date(y.expectedArrival)); if (!route.length) open = null; } catch { if (open === b.vehicleId) open = null; }
    paint(); }
  async function load(quiet) { const id = ++job, s = stops[nth]; if (!s) return;
    $('.stop span', app).textContent = nth ? 'Nearby stop' : 'Closest stop'; stopName.textContent = place(s); stopMore.textContent = `${Math.round(s.distance)} m away, ${nth + 1} of ${stops.length} nearby`;
    if (!quiet) { open = null; note('Finding buses…'); }
    try { const r = await get(`${API}/StopPoint/${encodeURIComponent(s.naptanId)}/Arrivals`); if (id !== job) return;
      buses = r.sort((x, y) => new Date(x.expectedArrival) - new Date(y.expectedArrival)); paint(); }
    catch { if (id === job && !quiet) note('Couldn’t reach TfL just now. Try again in a minute.'); } }
  async function find(pc) { const id = ++job; stops = []; buses = []; stopName.textContent = 'Looking…'; stopMore.textContent = ''; note('Asking TfL for the stops nearby…');
    try { const p = /^wc1e ?6bt$/i.test(pc) ? {postcode: 'WC1E 6BT', latitude: 51.523571, longitude: -0.132398} : (await get('https://api.postcodes.io/postcodes/' + encodeURIComponent(pc))).result; if (id !== job) return;
      near.textContent = p.postcode;
      const r = await get(`${API}/StopPoint?stopTypes=NaptanPublicBusCoachTram&modes=bus&radius=500&lat=${p.latitude}&lon=${p.longitude}`); if (id !== job) return;
      stops = r.stopPoints.filter(s => s.lines.length).sort((a, b) => a.distance - b.distance).slice(0, 8); nth = 0;
      if (stops.length) return load();
      stopName.textContent = 'No stops nearby'; note('This mini version only knows London buses. The real app covers the rest of the UK too.'); }
    catch (e) { if (id !== job) return; stopName.textContent = 'No luck'; note(e.status === 404 ? 'That postcode doesn’t exist. Try WC1E 6BT.' : 'Couldn’t look that up just now. Try again in a minute.'); } }
  form.onsubmit = e => { e.preventDefault(); const v = $('input', form).value.trim(); if (v) { $('input', form).blur(); find(v); } };
  $$('.stop button', app).forEach((b, i) => b.onclick = () => { if (stops.length) { nth = (nth + (i ? 1 : -1) + stops.length) % stops.length; load(); } });
  seen(app, on => { live = on; clearInterval(timer); if (!on) return; if (!stops.length && !job) find($('input', form).value); else load(true);
    let n = 0; timer = setInterval(() => { if (document.hidden) return; if (++n % 3) { if (buses.length) paint(); } else load(true); }, 10000); });

  // ---------- darts: tap a photo, and the camera's geometry turns the pixel into a score
  const CAMS = [[-0.114826, 0.712671, -0.03829, 0.516248, 0.124584, -0.352815, -0.316303, -0.023897, -0.047563], [-0.656072, -0.116097, 0.066816, -0.07197, 0.434223, -0.144687, 0.041434, -0.335624, 0.011142], [0.102077, -0.672096, 0.046479, -0.4494, -0.008841, -0.194217, 0.320791, 0.034269, -0.08234]], NUM = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
  const inv = m => { const [a, b, c, d, e, f, g, h, i] = m, A = e * i - f * h, B = f * g - d * i, C = d * h - e * g, D = a * A + b * B + c * C;
    return [A, c * h - b * i, b * f - c * e, B, a * i - c * g, c * d - a * f, C, b * g - a * h, a * e - b * d].map(v => v / D); };
  const mul = (m, x, y) => { const w = m[6] * x + m[7] * y + m[8]; return [(m[0] * x + m[1] * y + m[2]) / w, (m[3] * x + m[4] * y + m[5]) / w]; };
  const cams = CAMS.map(p => { const H = [...p.slice(0, 8), 1]; return {H, I: inv(H), k: p[8]}; });
  // the photos were cropped by 4 px and stretched back to 930 x 700 after the fit
  const toBoard = (c, u, v) => { const x = (4 + u * 922 - 465) / 465, y = (4 + v * 692 - 350) / 465, s = 1 + c.k * (x * x + y * y); return mul(c.I, x * s, y * s); };
  const toPhoto = (c, X, Y) => { const [x, y] = mul(c.H, X, Y); let a = x, b = y; for (let i = 0; i < 12; i++) { const s = 1 + c.k * (a * a + b * b); a = x / s; b = y / s; } return [(a * 465 + 461) / 922, (b * 465 + 346) / 692]; };
  function score(X, Y) { const r = Math.hypot(X, Y) * 170, n = NUM[((Math.round(Math.atan2(X, Y) / Math.PI * 10) % 20) + 20) % 20];
    return r <= 6.35 ? ['Bullseye', 50] : r <= 15.9 ? ['Outer bull', 25] : r > 170 ? ['Miss', 0] : r >= 162 ? ['Double ' + n, 2 * n] : r >= 99 && r <= 107 ? ['Treble ' + n, 3 * n] : ['Single ' + n, n]; }
  const darts = $('#darts'), views = $$('.cam', darts), told = $('.say', darts), sum = $('.sum', darts); let thrown = [];
  function mark() { views.forEach((v, i) => { $$('i', v).forEach(n => n.remove()); thrown.forEach((d, n) => { const [a, b] = toPhoto(cams[i], ...d.at), m = el('i', '', n + 1); m.style.left = a * 100 + '%'; m.style.top = b * 100 + '%'; v.append(m); }); });
    const t = thrown.reduce((s, d) => s + d.pts, 0), d = thrown.at(-1); told.textContent = d ? (d.pts ? `${d.name}, ${d.pts} point${d.pts === 1 ? '' : 's'}` : d.name) : 'Tap the board';
    sum.textContent = thrown.length === 3 ? `Three darts: ${t}. ` + (t === 180 ? 'One hundred and eighty!' : t >= 100 ? 'Very nice.' : t < 10 ? 'Oh dear.' : 'Tap again for a new turn.') : thrown.length ? `${t} so far` : 'You get three darts.'; }
  views.forEach((v, i) => v.onclick = e => { if (!v.classList.contains('main')) { views.forEach(o => o.classList.toggle('main', o === v)); return; }
    const r = v.getBoundingClientRect(), p = toBoard(cams[i], (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height), [name, pts] = score(...p);
    if (thrown.length === 3) thrown = []; thrown.push({at: p, name, pts}); mark(); });
  mark();

  // ---------- football clip: plays while you can see it, unless you paused it
  const clip = $('#clip video'); let auto = false, stopped = matchMedia('(prefers-reduced-motion: reduce)').matches;
  clip.onpause = () => { if (!auto && !clip.seeking) stopped = true; auto = false; }; clip.onplay = () => { stopped = false; };
  seen(clip, on => { if (on) { if (!stopped) clip.play().catch(() => {}); } else if (!clip.paused) { auto = true; clip.pause(); } });

  // ---------- bus stops: drag through five elections
  const ST = $('#stops'), YEARS = [1997, 2001, 2005, 2010, 2015], COUNT = [12757, 17180, 34957, 7630, 1629];
  const BARS = [[6, 328, 28, 259], [224, 549, 82, 186], [475, 984, 160, 114], [108, 134, 36, 234], [29, 16, 1, 43]];   // Conservative, Labour, Lib Dem, SNP and Plaid; read off the report's chart
  const maps = $$('.maps img', ST), sl = $('input', ST), big = $('.say', ST), bar = $$('.party i', ST), go = $('button', ST); let hop = 0;
  const year = i => { maps.forEach((m, n) => m.classList.toggle('on', n === i)); big.textContent = YEARS[i]; $('.count', ST).textContent = COUNT[i].toLocaleString('en-GB') + ' new stops';
    BARS[i].forEach((v, n) => bar[n].style.width = Math.max(.6, v / 9.84) + '%'); sl.value = i; sl.setAttribute('aria-valuetext', YEARS[i]); };
  const halt = () => { clearInterval(hop); hop = 0; go.textContent = 'Play'; };
  sl.oninput = () => { halt(); year(+sl.value); };
  go.onclick = () => { if (hop) return halt(); go.textContent = 'Pause'; year(+sl.value === 4 ? 0 : +sl.value + 1); hop = setInterval(() => { if (+sl.value === 4) return halt(); year(+sl.value + 1); }, 1300); };
  year(2);
})();
