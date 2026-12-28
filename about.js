/* Three drawings that follow the cursor: k-means, darts and a cooling cup of coffee.
   Drawing units: the height is always 460, the width varies. */
(() => {
  const NS = "http://www.w3.org/2000/svg", H = 230;
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const line = pts => "M" + pts.map(p => p[0].toFixed(1) + " " + p[1].toFixed(1)).join("L");
  const dots = pts => pts.map(p => `M${p[0].toFixed(1)} ${p[1].toFixed(1)}h0`).join("");
  const range = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);
  const random = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const normal = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());

  const KINDS = {
    /* k-means. Every stop joins its nearest centre and every centre moves to the middle of its stops, except the one under the cursor. */
    buses(add) {
      const spokes = add("path", { "stroke-width": 1.6, opacity: 0.6 }), stops = add("path", { "stroke-width": 7 });
      const rings = add("path", { "stroke-width": 26 }), holes = add("path", { "stroke-width": 19, class: "hollow" }), mine = add("path", { "stroke-width": 26 });
      let half = 0, points, centres;
      const nearest = p => { let b = 0, m = Infinity; centres.forEach((c, i) => { const d = (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2; if (d < m) { m = d; b = i; } }); return b; };
      const settle = (rate, held) => {
        const sum = centres.map(() => [0, 0, 0]), of = points.map(nearest);
        points.forEach((p, i) => { const s = sum[of[i]]; s[0] += p[0]; s[1] += p[1]; s[2]++; });
        let moved = 0;
        centres.forEach((c, i) => {
          if (!sum[i][2] || held && !i) return;
          const dx = sum[i][0] / sum[i][2] - c[0], dy = sum[i][1] / sum[i][2] - c[1];
          c[0] += dx * rate; c[1] += dy * rate; moved = Math.max(moved, Math.hypot(dx, dy));
        });
        return moved;
      };
      return { home: () => [0, 0], draw(s, x, y, dt, active) {
        if (half !== s.half) {
          half = s.half;
          const r = random(11), w = half - 24, towns = range(1, Math.round(4 + half / 75), Math.round(3 + half / 75)).map(() => [(r() * 2 - 1) * w * 0.9, (r() * 2 - 1) * 170, 18 + 40 * r()]);
          points = range(1, Math.round(70 + half * 0.3), Math.round(69 + half * 0.3)).map(() => {
            if (r() < 0.2) return [(r() * 2 - 1) * w, (r() * 2 - 1) * 205];
            const t = towns[Math.floor(r() * towns.length)]; return [clamp(t[0] + normal(r) * t[2], -w, w), clamp(t[1] + normal(r) * t[2], -208, 208)];
          });
          const k = Math.round(4 + half / 130);
          centres = range(0, k - 1, k - 1).map(i => [...points[Math.floor((i + 0.5) * points.length / k)]]);
          for (let i = 0; i < 40; i++) settle(1, false);
        }
        if (active) centres[0] = [s.gx, s.gy];
        const moved = settle(still.matches ? 1 : 1 - Math.exp(-6 * dt), active), of = points.map(nearest);
        spokes.setAttribute("d", points.map((p, i) => line([p, centres[of[i]]])).join(""));
        stops.setAttribute("d", dots(points));
        const others = dots(centres.slice(1));
        rings.setAttribute("d", others); holes.setAttribute("d", others); mine.setAttribute("d", dots([centres[0]]));
        return moved > 0.2;
      } };
    },

    /* Darts thrown at the cursor, each landing a normally distributed distance away in x and y. */
    darts(add) {
      const MM = 1.09, ORDER = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5], SPREAD = 20, KEEP = 45;
      for (const r of [6.35, 15.9, 99, 107, 162, 170]) add("circle", { r: r * MM, "stroke-width": 1.8 });
      add("path", { "stroke-width": 1.8, d: ORDER.map((_, i) => { const t = (i + 0.5) * Math.PI / 10; return line([[15.9 * MM * Math.sin(t), 15.9 * MM * Math.cos(t)], [170 * MM * Math.sin(t), 170 * MM * Math.cos(t)]]); }).join("") });
      ORDER.forEach((n, i) => { const t = i * Math.PI / 10; add("text", { x: 204 * Math.sin(t), y: -204 * Math.cos(t) + 6, style: "font-size:17px", "text-anchor": "middle" }).textContent = n; });
      const old = add("path", { "stroke-width": 10 }), value = add("text"), label = add("text", { style: "font-size:20px;font-weight:400" });
      const r = random(5), aim = [0, -103 * MM];
      const throwAt = (x, y) => [x + normal(r) * SPREAD * MM, y + normal(r) * SPREAD * MM];
      const score = p => {
        const d = Math.hypot(...p) / MM;
        if (d > 170) return 0; if (d < 6.35) return 50; if (d < 15.9) return 25;
        const n = ORDER[Math.round((Math.atan2(p[0], -p[1]) / (Math.PI / 10) + 20)) % 20];
        return d > 162 ? 2 * n : d > 99 && d < 107 ? 3 * n : n;
      };
      let thrown = range(1, KEEP, KEEP - 1).map(() => throwAt(...aim)), wait = 0, last = aim;
      return { home: () => aim, draw(s, x, y, dt, active) {
        if (active) {
          if (Math.hypot(s.gx - last[0], s.gy - last[1]) > 30) { last = [s.gx, s.gy]; thrown = thrown.slice(-6); }
          wait -= dt;
          if (still.matches) thrown.push(...range(1, KEEP, KEEP - 1).map(() => throwAt(s.gx, s.gy)));
          else if (wait <= 0) { thrown.push(throwAt(s.gx, s.gy)); wait = 0.09; }
          thrown = thrown.slice(-KEEP);
        }
        old.setAttribute("d", dots(thrown));
        const wide = s.half > 420, mean = thrown.reduce((t, p) => t + score(p), 0) / thrown.length;
        value.textContent = mean.toFixed(1); label.textContent = "points a dart";
        value.setAttribute("style", `font-size:${wide ? 84 : 34}px;letter-spacing:-.04em`);
        value.setAttribute("x", wide ? 290 : -s.half + 14); value.setAttribute("y", wide ? 14 : -H + 40);
        label.setAttribute("x", wide ? 294 : -9999); label.setAttribute("y", 48);
        return active && !still.matches;
      } };
    },

    /* Newton's law of cooling, T = 20 + 73 exp(-kt), with k chosen so that the curve goes through the cursor. */
    coffee(add) {
      const ROOM = 20, START = 93, END = 40;
      const band = add("rect", { class: "tint" }), axis = add("path", { "stroke-width": 1.6 }), room = add("path", { "stroke-dasharray": "2 9" });
      const curve = add("path", { "stroke-width": 5 }), dot = add("path", { "stroke-width": 22 }), read = add("text"), drink = add("text", { "text-anchor": "middle", style: "font-size:19px" });
      const hot = add("text", { style: "font-size:19px;font-weight:400" }), cold = add("text", { "text-anchor": "end", style: "font-size:19px;font-weight:400" });
      hot.textContent = "93°C"; cold.textContent = "room temperature";
      const Y = T => 172 - (T - ROOM) / (START - ROOM) * 340;
      return { home: s => [-0.35 * s.half, Y(58)], draw(s, x, y) {
        const m = s.half > 420 ? 125 : 24, w = 2 * (s.half - m), X = t => -s.half + m + t / END * w;
        const T = clamp(ROOM + (172 - y) / 340 * (START - ROOM), 23, 91), t = clamp((x + s.half - m) / w * END, 1, END - 0.5);
        const k = -Math.log((T - ROOM) / (START - ROOM)) / t, when = T => -Math.log((T - ROOM) / (START - ROOM)) / k;
        const a = Math.min(when(65), END), b = Math.min(when(50), END);
        band.setAttribute("x", X(a)); band.setAttribute("y", Y(START)); band.setAttribute("width", Math.max(0, X(b) - X(a))); band.setAttribute("height", Y(ROOM) - Y(START));
        drink.textContent = X(b) - X(a) > 100 ? "drink it now" : ""; drink.setAttribute("x", (X(a) + X(b)) / 2); drink.setAttribute("y", Y(START) + 26);
        axis.setAttribute("d", line([[X(0), Y(START)], [X(0), 200], [X(END), 200]]) + range(0, END, 8).map(t => line([[X(t), 200], [X(t), 208]])).join(""));
        room.setAttribute("d", line([[X(0), Y(ROOM)], [X(END), Y(ROOM)]]));
        curve.setAttribute("d", line(range(0, END, 160).map(t => [X(t), Y(ROOM + (START - ROOM) * Math.exp(-k * t))])));
        dot.setAttribute("d", dots([[X(t), Y(T)]]));
        const left = X(t) > s.half - 290;
        read.textContent = `${Math.round(T)}°C after ${Math.round(t)} min`;
        read.setAttribute("text-anchor", left ? "end" : "start"); read.setAttribute("x", X(t) + (left ? -20 : 20)); read.setAttribute("y", Math.max(-150, Y(T) + (left ? 40 : -18)));
        hot.setAttribute("x", X(0) + 8); hot.setAttribute("y", Y(START) - 12);
        cold.setAttribute("x", X(END)); cold.setAttribute("y", Y(ROOM) + 21);
        return false;
      } };
    }
  };

  for (const box of document.querySelectorAll("[data-graphic]")) {
    const svg = document.createElementNS(NS, "svg"), s = { half: 300 };
    svg.setAttribute("aria-hidden", "true");
    const g = KINDS[box.dataset.graphic]((tag, attrs = {}) => {
      const e = document.createElementNS(NS, tag);
      for (const k in attrs) e.setAttribute(k, attrs[k]);
      svg.append(e); return e;
    });
    box.prepend(svg);
    let x = 0, y = 0, gx = 0, gy = 0, active = false, frame = 0, last = 0;
    const tick = t => {
      const dt = clamp((t - last) / 1000, 0, 0.05), k = still.matches ? 1 : 1 - Math.exp(-8 * dt);
      last = t; x += (gx - x) * k; y += (gy - y) * k;
      const near = Math.hypot(gx - x, gy - y) < 0.2;
      if (near) { x = gx; y = gy; }
      const busy = g.draw(s, x, y, dt, active);
      frame = !near || busy ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => { if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); } };
    const move = e => {
      const r = svg.getBoundingClientRect();
      s.gx = gx = clamp((e.clientX - r.left) / r.width * 2 - 1, -1, 1) * s.half; s.gy = gy = clamp((e.clientY - r.top) / r.height * 2 - 1, -1, 1) * H;
      active = true; wake();
    };
    const leave = () => { [gx, gy] = g.home(s); active = false; wake(); };
    svg.addEventListener("pointerdown", move); svg.addEventListener("pointermove", move);
    svg.addEventListener("pointerleave", leave); svg.addEventListener("pointercancel", leave);
    new ResizeObserver(() => {
      if (!svg.clientHeight) return;
      const half = H * svg.clientWidth / svg.clientHeight;
      if (half !== s.half) active = false;      // the old cursor position means nothing at a new size
      s.half = half;
      svg.setAttribute("viewBox", `${-s.half} ${-H} ${2 * s.half} ${2 * H}`);
      if (!active) { [x, y] = [gx, gy] = g.home(s); }
      g.draw(s, x, y, 0, active);
    }).observe(svg);
  }

  const stage = document.querySelector(".stage"), slides = [...stage.querySelectorAll(".graphic")];
  let at = 0;
  const go = step => { slides[at].hidden = true; at = (at + step + slides.length) % slides.length; slides[at].hidden = false; };
  stage.querySelector(".prev").addEventListener("click", () => go(-1));
  stage.querySelector(".next").addEventListener("click", () => go(1));
  stage.addEventListener("keydown", e => { if (e.key === "ArrowLeft") go(-1); else if (e.key === "ArrowRight") go(1); });
})();
