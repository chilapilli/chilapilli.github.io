(() => {
  const $ = (q, el = document) => el.querySelector(q), $$ = (q, el = document) => [...el.querySelectorAll(q)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const seen = (el, fn) => new IntersectionObserver(es => es.forEach(e => fn(e.isIntersecting)), {threshold: .45}).observe(el);

  // ---------- football: one label per frame (25 a second) for five minutes of a match
  const DATA = {"truth": "A0H166A368H439A1480D1666H1804A2519H2600A3661H4161A4180H4581A4614D4704A5215H6108D6195A6653D6842H7204", "ours": "A0H291A1492D1661H1795A2496H2620A3662D4707A5227H6119D6167A6642D6840H7237", "base": "A0H283A519H616A1442H1566D1696H1744A2472H2606A3022H3068A3663H4464A4527H4656A5092H5443A5484D5511A5543D5912H6044A6178H6188A6197H6265D6325A6591H6812", "p": "=;996422212222213?DKA:721118GXcjijkjfa[OZbcbfhklllkjjkllkkllllkkkllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllcPdhklllllllllllllkf_^V]HHH733326545>NL[G@7:L^eiijkkkjkkklllllllllkljjjkjjijkklllllllllllllllllllllllllllllllllllllllllkkjhaSB51237<::=BHQ[`afhkiijklllkkllkkkkkhggfgjkjgghkllkkh_gbecdgihjkjjjijllllllllllkkjjkkjkkllllllllllllllllllllllllllkjiKB=71000112785><A?7222443211100013331000014753224:<R[S[@84646311121000011122112342101122124:=>35:CE<744556675:EINRTOILMP`hhjigedcdeefffghiiiijf_O93222000011224310000000000000111111002220123454223221000000110111123512111062668A;94556A?H@CI>E97<?BHYWVT]gifXQFAEIQLJJQ^]]PU]UBRUG=F;D=HCECCCAG?J3:>KGBA=;87<7==QU[Y;2138=<<BBDHHQXbhkjjjkkkkkllllllllllllllllllllllllllllllllllllllllllllllll"};
  const N = 7500, FPS = 25, COL = {H: '#4d8dff', A: '#ff5a4f', D: '#8d929c'};
  const SAY = {H: 'Barcelona have the ball', A: 'Athletic Club have the ball', D: 'The ball is out of play'};
  const unpack = s => { const out = new Array(N), m = [...s.matchAll(/([HAD])(\d+)/g)];
    m.forEach((r, i) => out.fill(r[1], +r[2], i + 1 < m.length ? +m[i + 1][2] : N)); return out; };
  const rows = [['Correct answer', unpack(DATA.truth)], ['Our model', unpack(DATA.ours)], ['Baseline', unpack(DATA.base)]];
  const prob = [...DATA.p].map(c => (c.charCodeAt(0) - 48) / 60);
  // three ten-second moments, joined into one video. The video is the clock: the slider and the chart both follow it.
  const STARTS = [1425, 4500, 5900], LEN = 250, ALL = STARTS.length * LEN, FONT = '"Helvetica Neue",Helvetica,Arial,sans-serif';
  const real = f => STARTS[Math.floor(f / LEN)] + f % LEN;
  const chance = n => { const u = Math.max(0, Math.min(prob.length - 1, n / 10 - .5)), i = Math.floor(u); return prob[i] + ((prob[i + 1] ?? prob[i]) - prob[i]) * (u - i); };
  const fb = $('#football'), film = $('video', fb), cv = $('canvas', fb), g = cv.getContext('2d'), slide = $('input', fb), play = $('.ctl button', fb), say = $('.say', fb), tabs = $$('.pick button', fb);
  let f = 0, W = 0, H = 0, held = false, want = null, stopped = calm, inView = false;
  const RH = 34, GAP = 10, TOP = 4;
  function size() { const dpr = Math.min(3, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); draw(); }
  function draw() {
    if (!W) return;
    g.clearRect(0, 0, W, H); g.textBaseline = 'alphabetic';
    const now = real(f), X = i => i / ALL * W, words = t => { g.font = '700 15px ' + FONT; g.fillStyle = '#fff'; g.fillText(t, 0, y + 13); };
    let y = TOP;
    rows.forEach(([name, lab], i) => {
      const ok = lab[now] === rows[0][1][now]; words(name);
      if (i) { g.textAlign = 'right'; g.fillStyle = ok ? '#7ee0a0' : '#ffb3ad'; g.fillText(ok ? '✓ right' : '✗ wrong', W, y + 13); g.textAlign = 'left'; }
      y += 21;
      for (let s = 0; s < ALL;) { let e = s; while (e < ALL && lab[real(e)] === lab[real(s)]) e++; g.fillStyle = COL[lab[real(s)]]; g.fillRect(X(s), y, X(e) - X(s), RH); s = e; }
      y += RH + GAP;
    });
    words('Who the model thinks has it'); y += 21;
    const h = H - y - 6;
    g.fillStyle = 'rgba(77,141,255,.2)'; g.fillRect(0, y, W, h / 2); g.fillStyle = 'rgba(255,90,79,.2)'; g.fillRect(0, y + h / 2, W, h / 2);
    g.strokeStyle = '#fff'; g.lineWidth = 2; g.lineJoin = 'round';
    STARTS.forEach((_, k) => { g.beginPath(); for (let i = 0; i < LEN; i += 2) g[i ? 'lineTo' : 'moveTo'](X(k * LEN + i), y + (1 - chance(STARTS[k] + i)) * h); g.stroke(); });
    g.fillStyle = '#111'; for (let k = 1; k < STARTS.length; k++) for (let r = 0, t = TOP + 21; r < 4; r++, t += RH + GAP + 21) g.fillRect(X(k * LEN) - 4, t, 8, r < 3 ? RH : h);
    g.fillStyle = '#fff'; for (let r = 0, t = TOP + 21; r < 4; r++, t += RH + GAP + 21) g.fillRect(Math.min(W - 4, Math.max(0, f / (ALL - 1) * W - 2)), t - 3, 4, (r < 3 ? RH : h) + 6);
    const l = rows[1][1][now], part = Math.floor(f / LEN); say.textContent = SAY[l]; say.style.color = l === 'D' ? '#c4c8cf' : l === 'H' ? '#86b2ff' : '#ff8d85';
    tabs.forEach((b, k) => b.setAttribute('aria-pressed', k === part));
    slide.value = f; slide.setAttribute('aria-valuetext', `Moment ${part + 1}, second ${Math.floor(f % LEN / FPS)}, ${SAY[l]}`);
  }
  // while you drag, only ask the video for a new picture once it has shown the last one
  const seek = () => { if (want === null || film.seeking) return; if (!film.readyState) { film.load(); return; } const t = want; want = null; film.currentTime = t; };
  film.addEventListener('seeked', seek); film.addEventListener('loadedmetadata', seek);
  const to = n => { f = Math.max(0, Math.min(ALL - 1, Math.round(n))); want = (f + .5) / FPS; seek(); draw(); };
  const sync = () => { if (held || want !== null || film.seeking) return; const n = Math.min(ALL - 1, Math.floor(film.currentTime * FPS + .01)); if (n !== f) { f = n; draw(); } };
  const follow = () => { if (film.paused) return; sync(); requestAnimationFrame(follow); };
  const start = () => film.play().catch(() => {});
  film.onplay = () => { play.textContent = 'Pause'; requestAnimationFrame(follow); }; film.onpause = () => { play.textContent = 'Play'; sync(); };
  const toggle = () => { if (film.paused) { stopped = false; start(); } else { stopped = true; film.pause(); } };
  play.onclick = toggle; film.onclick = toggle;
  const grab = () => { held = true; film.pause(); }, drop = () => { if (!held) return; held = false; if (!stopped && inView) start(); };
  slide.onpointerdown = grab; slide.oninput = () => { if (!held) { stopped = true; film.pause(); } to(+slide.value); };
  const at = e => { const r = cv.getBoundingClientRect(); to((e.clientX - r.left) / r.width * (ALL - 1)); };
  cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); grab(); at(e); }; cv.onpointermove = e => { if (cv.hasPointerCapture(e.pointerId)) at(e); };
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  tabs.forEach((b, k) => b.onclick = () => { to(k * LEN); if (!calm) { stopped = false; start(); } });
  new ResizeObserver(size).observe(cv);
  seen(film, on => { inView = on; if (!on) film.pause(); else if (!stopped && !held) start(); });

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
  // the real darts: outlined by comparing each photo with one of the empty board. [score, tip, outline], in 930 x 700 pixels
  const FOUND = [[[15,[217,330],"M135 0L134 2L136 8L147 24L157 44L166 79L167 95L172 104L171 120L175 138L178 168L196 276L198 281L203 289L210 325L213 329L218 330L220 329L221 326L220 306L217 289L221 277L220 270L215 250L205 180L201 160L195 146L189 120L184 104L182 93L182 79L180 68L181 47L185 28L192 19L194 14L193 3L190 0Z"],[16,[411,140],"M368 0L365 3L364 10L369 19L369 29L393 115L401 126L406 138L408 140L411 141L413 139L414 136L414 127L412 112L405 101L403 76L397 61L392 35L385 25L383 17L383 7L381 2L378 0Z"],[4,[465,215],"M438 22L436 23L435 28L441 67L440 79L443 95L443 107L447 122L446 142L447 169L449 179L454 188L460 212L462 215L465 216L467 214L469 212L467 190L471 175L466 154L467 141L459 90L452 72L447 30L442 23Z"],[1,[663,283],"M762 0L709 0L707 1L715 15L726 39L733 48L733 54L730 65L724 74L717 90L709 120L705 129L706 142L703 146L694 153L679 200L678 216L673 232L670 239L670 248L662 277L661 281L663 284L667 283L669 281L672 271L681 258L695 225L698 213L700 203L707 184L713 162L716 142L720 130L721 122L742 52L747 46L782 25L792 16L792 14L790 12L771 6Z"],[20,[769,243],"M927 33L896 16L891 16L890 22L892 34L889 42L825 148L808 167L792 195L783 202L781 214L769 236L768 241L769 243L773 243L785 234L794 220L800 213L815 194L821 181L828 174L842 152L860 118L869 107L881 87L890 77L896 65L905 53L913 46L921 44L927 45L929 45L929 37Z"],[16,[338,69],"M348 0L342 0L339 1L334 15L331 42L334 56L335 66L338 69L341 69L342 66L353 35L354 11L351 2Z"]],[[16,[563,265],"M675 32L618 15L614 16L610 19L600 31L594 52L601 61L601 66L596 74L587 80L581 89L583 90L598 90L603 92L607 98L608 107L596 137L591 155L591 164L586 178L580 189L577 210L570 223L559 259L559 262L562 265L565 266L568 265L572 259L575 251L575 239L582 220L592 203L603 162L607 145L618 112L625 101L629 96L649 84L659 79L661 76L661 67L670 61L673 56L678 38L677 34Z"],[4,[456,289],"M467 6L438 7L416 19L410 25L405 34L403 42L404 47L409 52L415 54L425 54L429 57L430 60L428 62L414 66L411 69L410 73L414 79L422 86L430 96L440 105L443 111L446 120L445 138L448 151L444 176L444 183L447 192L446 201L444 211L445 234L450 249L451 286L453 289L455 290L459 288L461 283L458 230L462 212L462 192L458 167L458 153L455 143L456 119L458 109L470 93L488 77L493 63L495 50L492 38L474 20L472 16L472 8Z"],[16,[672,219],"M739 16L674 7L668 10L660 23L653 63L654 67L657 68L668 63L680 63L686 66L690 72L685 110L676 132L677 146L672 155L670 164L668 181L671 191L667 215L668 218L670 219L676 219L678 214L680 204L680 195L685 182L683 169L685 158L690 139L692 125L691 115L695 89L699 75L702 71L706 68L722 65L723 63L724 56L735 49L738 45L741 40L743 24L742 18Z"],[1,[356,409],"M339 90L336 91L331 106L326 115L319 123L315 133L311 140L310 162L316 175L314 184L316 190L325 202L337 207L341 213L341 218L338 227L338 244L341 268L340 279L341 286L340 294L346 303L346 306L341 312L340 316L341 345L343 354L347 362L347 380L350 405L352 409L355 410L358 408L360 403L360 382L358 352L364 338L363 310L355 299L356 295L362 286L362 250L360 220L363 207L366 204L376 200L382 191L377 179L381 170L382 161L380 136L383 129L384 115L380 104L374 98L366 96L354 95Z"],[20,[397,501],"M340 200L337 202L336 204L341 214L337 224L337 231L343 281L346 287L362 292L364 294L366 298L365 301L363 304L349 309L346 313L353 377L355 380L358 382L362 382L365 379L367 374L359 363L358 351L360 347L364 344L371 342L374 343L377 346L379 352L376 365L379 377L378 386L379 398L377 418L378 423L384 436L381 450L387 462L389 471L392 498L394 501L397 502L401 499L404 490L401 463L405 451L405 445L401 408L395 394L396 375L387 359L385 344L386 339L389 335L408 324L410 316L408 303L405 299L400 297L390 300L385 296L385 293L387 291L396 288L399 285L400 266L397 260L385 255L381 250L383 246L385 244L394 243L397 241L398 232L396 222L394 217L390 214L386 213L377 216L372 214L370 208L374 200L373 197Z"]],[[20,[210,233],"M57 1L51 7L37 16L36 20L38 27L42 30L49 31L53 34L53 45L58 51L66 54L75 60L98 66L106 73L128 107L137 125L144 133L145 145L161 162L170 186L177 195L190 201L192 205L193 211L205 231L208 233L210 233L211 227L206 210L195 192L189 185L184 173L173 153L161 138L153 131L148 125L142 112L134 101L113 64L112 59L114 51L114 43L122 18L121 1L118 0L59 0Z"],[1,[311,206],"M227 0L220 7L219 10L221 13L229 18L236 25L252 33L255 37L259 45L275 99L275 124L284 142L286 158L294 170L302 192L308 205L311 206L313 203L311 194L312 186L310 177L304 164L303 151L295 129L295 121L291 110L282 96L267 35L268 30L276 17L281 1L279 0Z"],[4,[469,241],"M518 0L451 0L448 2L448 9L451 15L461 28L474 40L478 48L474 109L465 140L463 160L465 172L461 187L461 196L465 206L464 236L465 240L468 242L473 241L475 238L474 207L476 197L476 186L481 176L482 170L481 156L483 130L482 97L484 87L483 80L484 68L489 48L507 33L518 20L520 3Z"],[16,[529,300],"M632 12L629 12L625 18L621 20L609 15L602 16L578 29L571 36L562 56L560 65L564 85L566 89L576 94L581 100L581 103L578 112L578 117L588 131L589 137L587 145L558 217L551 230L549 239L539 257L525 290L524 297L529 301L533 301L535 299L550 265L561 253L568 235L567 223L575 215L578 209L604 147L607 144L611 143L632 150L638 149L652 133L658 119L659 115L655 106L656 103L662 99L671 97L674 96L685 70L685 63L681 57L662 42L649 37L644 34L642 30L642 24L637 20Z"],[16,[652,387],"M580 0L579 2L582 4L607 5L610 6L611 10L608 13L578 29L568 37L565 41L562 47L560 56L560 64L563 84L566 89L576 94L581 100L581 103L578 112L578 117L586 128L595 135L600 142L611 144L615 146L616 149L622 194L622 207L626 227L625 239L629 270L629 281L633 323L640 334L645 383L648 387L653 388L655 386L657 384L657 371L653 332L657 317L653 300L650 275L644 258L642 244L637 196L637 185L643 176L644 170L643 165L636 158L635 155L642 143L652 133L658 119L659 115L655 106L656 103L662 99L673 97L678 94L684 84L688 71L687 65L681 57L662 42L648 36L640 32L635 26L634 19L636 9L641 5L678 4L682 3L683 1L681 0Z"]]];
  const darts = $('#darts'), views = $$('.cam', darts), told = $('.say', darts), sum = $('.sum', darts); let thrown = [];
  function mark() { views.forEach((v, i) => { $$('i', v).forEach(n => n.remove()); thrown.forEach((d, n) => { const [a, b] = toPhoto(cams[i], ...d.at), m = el('i', '', n + 1); m.style.left = a * 100 + '%'; m.style.top = b * 100 + '%'; v.append(m); }); });
    const t = thrown.reduce((s, d) => s + d.pts, 0), d = thrown.at(-1); told.textContent = d ? (d.pts ? `${d.name}, ${d.pts} point${d.pts === 1 ? '' : 's'}` : d.name) : 'Tap the board';
    sum.textContent = thrown.length === 3 ? `Three darts: ${t}. ` + (t === 180 ? 'One hundred and eighty!' : t >= 100 ? 'Very nice.' : t < 10 ? 'Oh dear.' : 'Tap again for a new turn.') : thrown.length ? `${t} so far` : 'You get three darts.'; }
  views.forEach((v, i) => v.onclick = e => { if (!v.classList.contains('main')) { views.forEach(o => o.classList.toggle('main', o === v)); return; }
    const r = v.getBoundingClientRect(), p = toBoard(cams[i], (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height), [name, pts] = score(...p);
    if (darts.classList.contains('found')) uncover(false); if (thrown.length === 3) thrown = []; thrown.push({at: p, name, pts}); mark(); });
  views.forEach((v, i) => { const s = (t, a, text) => { const n = document.createElementNS('http://www.w3.org/2000/svg', t); for (const k in a) n.setAttribute(k, a[k]); if (text) n.textContent = text; return n; }, g = s('svg', {viewBox: '4 4 922 692', 'aria-hidden': 'true'});
    FOUND[i].forEach(([, , d]) => g.append(s('path', {d}))); FOUND[i].forEach(([n, [x, y]]) => g.append(s('circle', {cx: x, cy: y, r: 9}), s('text', {x: x + 14, y: y + 26}, n))); v.append(g); });
  const ways = $$('.pick button', darts), uncover = on => { darts.classList.toggle('found', on); ways.forEach((b, i) => b.setAttribute('aria-pressed', on === !!i)); if (on) { thrown = []; mark(); told.textContent = 'Six darts, 72 points'; sum.textContent = 'Only camera 1 can see all six.'; } else mark(); };
  ways.forEach((b, i) => b.onclick = () => uncover(!!i));
  mark();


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

  // ---------- support vector machine: the line that splits two groups best, and gradient descent rolling downhill
  {
    const box = $('#svm'), cv = $('canvas', box), g = cv.getContext('2d'), tabs = $$('.pick button', box), slide = $('input', box), go = $('.ctl button', box), say = $('.say', box), label = $('label', box), note = $('figcaption', box), strip = $('.strip', box), c2 = strip.getContext('2d'), FACE = '"Helvetica Neue",Helvetica,Arial,sans-serif';
    const RED = '#ff5a4f', BLUE = '#4d8dff', LAMBDA = .01, N = 20, put = (v, a, b) => Math.max(a, Math.min(b, v));
    let W = 0, H = 0, S = 1, mode = 0, drag = -1, frame = 0, live = false;

    // the same loss as the project, lambda |w|^2 + the average of max(0, 1 - y (w.x - b)), minimised by Newton's method on a corner that is rounded less and less
    const solve = pts => {
      let v = [0, 0, 0]; const n = pts.length;
      const cost = (q, m) => { let t = LAMBDA * (q[1] * q[1] + q[2] * q[2]); for (const p of pts) { const z = (1 - p.y * (q[1] * p.u + q[2] * p.v - q[0])) / m; t += m * (z > 30 ? z : Math.log1p(Math.exp(z))) / n; } return t; };
      for (let m = .5; m > 5e-4; m *= .45) for (let k = 0; k < 12; k++) {
        const G = [0, 2 * LAMBDA * v[1], 2 * LAMBDA * v[2]], A = [[1e-9, 0, 0], [0, 2 * LAMBDA, 0], [0, 0, 2 * LAMBDA]];
        for (const p of pts) {
          const z = put((1 - p.y * (v[1] * p.u + v[2] * p.v - v[0])) / m, -40, 40), s = 1 / (1 + Math.exp(-z)), d = [p.y, -p.y * p.u, -p.y * p.v], c = s * (1 - s) / m / n;
          for (let i = 0; i < 3; i++) { G[i] += s * d[i] / n; for (let j = 0; j < 3; j++) A[i][j] += c * d[i] * d[j]; }
        }
        const M = A.map((r, i) => [...r, -G[i]]);
        for (let i = 0; i < 3; i++) { let b = i; for (let r = i + 1; r < 3; r++) if (Math.abs(M[r][i]) > Math.abs(M[b][i])) b = r; [M[i], M[b]] = [M[b], M[i]]; for (let r = 0; r < 3; r++) if (r !== i) { const q = M[r][i] / M[i][i]; for (let c = i; c < 4; c++) M[r][c] -= q * M[i][c]; } }
        const D = M.map((r, i) => r[3] / r[i]), slope = D[0] * G[0] + D[1] * G[1] + D[2] * G[2], was = cost(v, m); let a = 1, next = v;
        for (; a > 1e-6; a /= 2) { next = v.map((x, i) => x + a * D[i]); if (cost(next, m) <= was + 1e-4 * a * slope) break; }
        if (a <= 1e-6) break; v = next; if (-slope < 1e-12) break;
      }
      return v;
    };

    // the chart under the picture: a title, then something on the right, then room to draw
    const chart = (title, right) => {
      const w = strip.clientWidth, t = strip.clientHeight; c2.clearRect(0, 0, w, t); c2.font = `700 ${w < 480 ? 13 : 15}px ${FACE}`; c2.textBaseline = 'alphabetic'; c2.textAlign = 'left'; c2.fillStyle = '#fff'; c2.fillText(title, 0, 14);
      c2.textAlign = 'right'; let x = w; for (const [text, col] of [...right].reverse()) { c2.fillStyle = col; c2.fillText(text, x, 14); x -= c2.measureText(text).width + 12; }
      c2.fillStyle = 'rgba(255,255,255,.08)'; c2.fillRect(0, 24, w, t - 24); return [w, 24, t - 24];
    };

    // ----- split the dots
    let dots = [], spread = .5, line = [0, 0, 0], moved = false;
    const deal = () => { dots = Array.from({length: 2 * N}, (_, i) => ({y: i < N ? 1 : -1, a: Math.random() * 2 - 1, b: Math.random() * 2 - 1})); };
    const place = () => { for (const d of dots) { d.u = (d.y > 0 ? 0 : 1) + d.a * spread; d.v = (d.y > 0 ? 1 : 0) + d.b * spread; } };
    const X = u => W / 2 + (u - .5) * S, Y = v => H / 2 - (v - .5) * S;
    const split = () => {
      place(); line = solve(dots); const [b, p, q] = line, len = Math.hypot(p, q) || 1e-9;
      g.fillStyle = '#111'; g.fillRect(0, 0, W, H);
      const far = 2 * (W + H), ang = -Math.atan2(q, p), at = c => [X(p * (b + c) / len / len), Y(q * (b + c) / len / len)];
      const half = (c, dir, fill) => { const [x, y] = at(c); g.save(); g.translate(x, y); g.rotate(ang); g.fillStyle = fill; g.fillRect(dir > 0 ? 0 : -far, -far, far, 2 * far); g.restore(); };
      half(0, 1, 'rgba(255,90,79,.16)'); half(0, -1, 'rgba(77,141,255,.18)'); half(1, 1, 'rgba(255,90,79,.16)'); half(-1, -1, 'rgba(77,141,255,.18)');
      for (const c of [-1, 0, 1]) { const [x, y] = at(c); g.save(); g.translate(x, y); g.rotate(ang); g.strokeStyle = '#fff'; g.lineWidth = c ? 1.6 : 4; g.setLineDash(c ? [7, 7] : []); g.beginPath(); g.moveTo(0, -far); g.lineTo(0, far); g.stroke(); g.restore(); }
      let wrong = 0; const r = W < 480 ? 7 : 9;
      dots.forEach((d, i) => {
        const bad = d.y * (p * d.u + q * d.v - b) < 0, x = X(d.u), y = Y(d.v); if (bad) wrong++;
        g.beginPath(); g.arc(x, y, i === drag ? r * 1.5 : r, 0, 7); g.fillStyle = d.y > 0 ? RED : BLUE; g.fill(); g.lineWidth = bad || i === drag ? 3 : 1.5; g.strokeStyle = bad || i === drag ? '#fff' : '#111'; g.stroke();
        if (bad) { g.beginPath(); g.moveTo(x - 3, y - 3); g.lineTo(x + 3, y + 3); g.moveTo(x + 3, y - 3); g.lineTo(x - 3, y + 3); g.lineWidth = 2; g.stroke(); }
      });
      say.textContent = wrong ? `${wrong} on the wrong side` : 'A clean split'; say.style.color = wrong ? '#ffb3ad' : '#7ee0a0';
      const each = dots.map(d => Math.max(0, 1 - d.y * (p * d.u + q * d.v - b))), total = LAMBDA * (p * p + q * q) + each.reduce((s, x) => s + x, 0) / dots.length;
      const [w, top, room] = chart(W < 480 ? 'Hinge loss per dot' : 'Hinge loss for each dot', [[`Total loss ${total.toFixed(3)}`, '#fff']]), most = Math.max(2, ...each), wide = w / dots.length;
      each.forEach((x, i) => { c2.fillStyle = dots[i].y > 0 ? RED : BLUE; const z = Math.max(2, x / most * (room - 4)); c2.fillRect(i * wide + 1, top + room - z, wide - 2, z); });
    };

    // ----- roll downhill, on the landscape from the project
    const land = (x, y) => (x * x + y - 11) ** 2 + (x + y * y - 6) ** 2, h = 1e-4, LAST = 200;
    let start = [0, -3], step = .003, due = 0, end = true, map = null, turn = 0;
    const slope = ([x, y]) => { const z = land(x, y); return [(land(x + h, y) - z) / h, (land(x, y + h) - z) / h]; };
    const px = x => W / 2 + x * H / 10, py = y => H / 2 - y * H / 10;
    const paint = () => {
      const w = Math.round(W), t = Math.round(H), im = new ImageData(w, t), C = [[10, 20, 42], [30, 62, 110], [77, 141, 255], [214, 229, 255]];
      for (let j = 0, k = 0; j < t; j++) for (let i = 0; i < w; i++, k += 4) {
        const v = Math.min(1, Math.sqrt(land((i - w / 2) * 10 / t, (t / 2 - j) * 10 / t)) / 34), c = Math.floor(v * 16) / 16 * 2.999, n = Math.floor(c), f = c - n;
        for (let q = 0; q < 3; q++) im.data[k + q] = C[n][q] + (C[n + 1][q] - C[n][q]) * f; im.data[k + 3] = 255;
      }
      map = document.createElement('canvas'); map.width = w; map.height = t; map.getContext('2d').putImageData(im, 0, 0);
    };
    // plain is the project's own gradient descent. Momentum and AdamW are the textbook updates; AdamW moves by about its step size every time, so its steps are 40 times bigger
    const RACE = [['Plain', RED, (o, d) => o.p.map((x, i) => x - step * d[i])],
      ['Momentum', '#ffd23f', (o, d) => { o.m = o.m.map((q, i) => .9 * q + d[i]); return o.p.map((x, i) => x - step * o.m[i]); }],
      ['AdamW', '#3dff8b', (o, d) => { const rate = step * 40, n = o.path.length; o.m = o.m.map((q, i) => .9 * q + .1 * d[i]); o.s = o.s.map((q, i) => .999 * q + .001 * d[i] * d[i]);
        return o.p.map((x, i) => x * (1 - .01 * rate) - rate * (o.m[i] / (1 - .9 ** n)) / (Math.sqrt(o.s[i] / (1 - .999 ** n)) + 1e-8)); }]];
    let runners = [];
    const roll = p => { start = p; turn = 0; runners = RACE.map(([name, col, move]) => ({name, col, move, p, m: [0, 0], s: [0, 0], path: [p], loss: [land(...p)], end: ''})); end = false; due = 0; if (calm) while (!end) take(); wake(); };
    const take = () => {
      turn++; for (const o of runners) { if (o.end) continue; o.p = o.move(o, slope(o.p)); o.path.push(o.p); o.loss.push(land(...o.p)); if (!(Math.hypot(...o.p) < 25)) o.end = 'off'; else if (o.loss[turn] < .02) o.end = 'found'; }
      if (turn >= LAST || runners.every(o => o.end)) end = true;
    };
    const hill = () => {
      if (!map) paint(); g.drawImage(map, 0, 0, W, H); g.lineJoin = g.lineCap = 'round';
      for (const o of runners) { g.beginPath(); o.path.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](px(p[0]), py(p[1]))); g.strokeStyle = o.col; g.lineWidth = 3; g.stroke(); g.fillStyle = o.col; for (const p of o.path) { g.beginPath(); g.arc(px(p[0]), py(p[1]), 3, 0, 7); g.fill(); } }
      g.beginPath(); g.arc(px(start[0]), py(start[1]), 5, 0, 7); g.fillStyle = '#fff'; g.fill();
      for (const o of runners) { g.beginPath(); g.arc(px(o.p[0]), py(o.p[1]), 10, 0, 7); g.fillStyle = o.col; g.fill(); g.lineWidth = 3; g.strokeStyle = '#fff'; g.stroke(); }
      const home = runners.filter(o => o.end === 'found').sort((a, b) => a.path.length - b.path.length), first = home.filter(o => o.path.length === home[0].path.length);
      say.textContent = first.length > 1 ? `A tie in ${first[0].path.length - 1} steps` : first.length ? `${first[0].name} wins in ${first[0].path.length - 1} steps` : end ? 'Nobody made it' : `Step ${turn}`;
      say.style.color = first.length === 1 ? first[0].col : '#fff';
      const [w, top, room] = chart('Loss', runners.map(o => [o.end === 'off' ? o.name + ' flew off' : o.name, o.col])), long = Math.max(60, turn), y = v => top + 3 + (1 - put((Math.log10(Math.max(v, 1e-9)) + 2) / 5, 0, 1)) * (room - 6);
      for (const o of runners) { c2.beginPath(); o.loss.forEach((v, i) => c2[i ? 'lineTo' : 'moveTo'](i / long * w, y(v))); c2.strokeStyle = o.col; c2.lineWidth = 2.5; c2.lineJoin = 'round'; c2.stroke(); }
    };

    const draw = () => { if (W) (mode ? hill : split)(); };
    const tick = t => { frame = 0; if (!mode || end || !live) return; if (t >= due) { take(); due = t + Math.max(34, 170 - turn * 8); draw(); } wake(); };
    const wake = () => { draw(); if (!frame && mode && !end && live) frame = requestAnimationFrame(tick); };
    const size = () => { const r = Math.min(3, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; if (!W) return; cv.width = W * r; cv.height = H * r; g.setTransform(r, 0, 0, r, 0, 0); strip.width = strip.clientWidth * r; strip.height = strip.clientHeight * r; c2.setTransform(r, 0, 0, r, 0, 0); S = Math.min(W, H) / 3.35; map = null; draw(); };
    const show = m => {
      mode = m; drag = -1; tabs.forEach((b, i) => b.setAttribute('aria-pressed', i === m));
      if (m) { label.textContent = 'Step size'; slide.min = 1; slide.max = 18; slide.step = .5; slide.value = step * 1000; go.textContent = 'Race again'; note.textContent = 'Tap anywhere to start a race. The dark parts are the dips.'; cv.style.cursor = 'crosshair'; roll(start); }
      else { label.textContent = 'How mixed up the dots are'; slide.min = 20; slide.max = 110; slide.step = 1; slide.value = spread * 100; go.textContent = 'New dots'; note.textContent = 'Drag any dot. The line moves to keep the gap as wide as it can.'; cv.style.cursor = 'grab'; draw(); }
    };
    tabs.forEach((b, i) => b.onclick = () => { moved = true; show(i); });
    slide.oninput = () => { moved = true; if (mode) { step = slide.value / 1000; roll(start); } else { spread = slide.value / 100; draw(); } };
    go.onclick = () => { moved = true; if (mode) roll([(Math.random() * 2 - 1) * Math.min(5, W / H * 4.6), Math.random() * 9 - 4.5]); else { deal(); draw(); } };
    const spot = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const near = ([x, y], reach) => { let best = -1, d = reach; dots.forEach((p, i) => { const q = Math.hypot(X(p.u) - x, Y(p.v) - y); if (q < d) { d = q; best = i; } }); return best; };
    let lift = 0;
    cv.addEventListener('touchstart', e => { if (!mode && near(spot(e.touches[0]), 28) >= 0) e.preventDefault(); }, {passive: false});
    cv.onpointerdown = e => { const p = spot(e); if (mode) return; drag = near(p, e.pointerType === 'touch' ? 28 : 18); if (drag < 0) return; moved = true; lift = 0; cv.setPointerCapture(e.pointerId); cv.style.cursor = 'grabbing'; draw(); };
    cv.onpointermove = e => {
      if (mode) return; const [x, y] = spot(e); if (drag < 0) { cv.style.cursor = near([x, y], 18) >= 0 ? 'grab' : 'default'; return; }
      if (e.pointerType === 'touch') lift = Math.min(44, lift + 5);      // float above the finger so you can see it
      const d = dots[drag], u = (put(x, 10, W - 10) - W / 2) / S + .5, v = (H / 2 - put(y - lift, 10, H - 10)) / S + .5;
      d.a = (u - (d.y > 0 ? 0 : 1)) / spread; d.b = (v - (d.y > 0 ? 1 : 0)) / spread; draw();
    };
    cv.onpointerup = cv.onpointercancel = () => { if (drag >= 0) { drag = -1; cv.style.cursor = 'grab'; draw(); } };
    cv.onclick = e => { if (!mode) return; moved = true; const [x, y] = spot(e); roll([(x - W / 2) * 10 / H, (H / 2 - y) * 10 / H]); };
    deal(); show(0); new ResizeObserver(size).observe(cv);
    // the first time you see it, the dots mix and separate once so it is clear what the slider does
    let shown = false;
    seen(cv, on => { live = on; if (!on) return; wake(); if (shown || moved || calm) return; shown = true; const t0 = performance.now();
      const sway = t => { if (moved || mode) return; const k = put((t - t0) / 2600, 0, 1); spread = .5 + .32 * Math.sin(k * Math.PI) ** 2; slide.value = spread * 100; draw(); if (k < 1) requestAnimationFrame(sway); }; requestAnimationFrame(sway); });
  }
})();
