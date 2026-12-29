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

  // ---------- the bus app and the three cameras: buttons change the picture
  $$('.shots').forEach(box => { const im = $$('img', box), cap = $('figcaption', box), bs = $$('.pick button', box);
    const show = i => { im.forEach((m, n) => m.classList.toggle('on', n === i)); bs.forEach((b, n) => b.setAttribute('aria-pressed', n === i)); if (im[i].dataset.say) cap.textContent = im[i].dataset.say; box.at = i; };
    bs.forEach((b, i) => b.onclick = () => show(i)); $('.screen', box).onclick = () => show(((box.at || 0) + 1) % im.length); show(0); });

  // ---------- k-means: both runs at their true relative speed
  const race = $('#race'), [slow, fast] = $$('i', race), out = $$('b', race), go = $('button', race);
  const SLOW = 19.2 * 60, FAST = 20; let t0 = 0, run = 0;
  go.onclick = () => { const id = ++run; t0 = performance.now(); go.textContent = 'Start again';
    const step = t => { if (id !== run) return; const m = Math.max(0, t - t0) / 1000 * 20;            // 20 minutes pass every second
      const s = Math.min(1, m / SLOW), q = Math.min(1, m / FAST);
      slow.style.width = s * 100 + '%'; fast.style.width = q * 100 + '%';
      out[0].textContent = s < 1 ? `${(m / 60).toFixed(1)} hours` : '19.2 hours. Finally.'; out[1].textContent = q < 1 ? `${Math.round(m)} minutes` : 'Done in 20 minutes';
      if (s < 1) requestAnimationFrame(step); else go.textContent = 'Race again'; };
    requestAnimationFrame(step); };
})();
