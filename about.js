/* Nine drawings that follow the cursor.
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

  /* Simplified coastlines as longitude,latitude. The last one is the Caspian Sea, a hole in the first. */
  const COASTS = [
    "26,71 31,70 41,67 34,66.5 35,64 40,64.7 44,66 44,68.3 54,68.3 60,69 68,68.5 67,72 72,73 73,68 75,72 80,73 87,75 98,76 104,77.6 113,74 128,73 140,72.5 150,71.5 160,69.7 170,69 180,68.8 190,66 186,64.5 180,64.5 177,62.5 170,60 163,59 162,56 157,51 156,57 163,61.5 155,59.3 143,59.3 135,54.7 141,53 140,48.5 135,43.5 130.5,42.5 127.5,39.8 129.4,37 129,35.2 126.5,34.4 126.7,37.5 125,39.7 121.5,40.8 121,39 118,39 119,37.3 122.5,37 119.5,35 121.8,32 121.8,30 120,27 118,24.5 114.2,22.3 110.5,21 108.3,21.6 106,19 109,13 109,11.5 106.8,10.4 105,8.7 105,10.5 102.5,12 100.8,13.4 100,11 99.3,9.3 101,7 103.4,4 104,1.4 101.3,3 100.3,6 98.3,8.5 98.7,12 97.5,16.7 94.3,16 94,19 92,22 90,22 87,21.5 85,19.5 82,16.5 80.2,15 80,12 78,8 76.3,10 74.5,14 73,18 72.7,21 70,21 69,22.5 67,25 61.5,25.1 57,27 54,26.6 51,28 50,30 48,30 48.5,28 50,26.5 51.5,25.5 51.5,24.2 54,24.2 56.3,26.2 57,24 59.8,22.5 57.7,19 55,17 52,15.6 45,12.8 43.4,12.7 42.7,16.5 39,21.5 37,25 35,28 34.9,29.5 34.2,27.8 32.6,29.9 34,26.5 35.7,23.8 37.3,21 37.2,19 39.5,15.5 43,12 43.5,11.3 51,12 49,8 46,3 41.5,-2 39,-5 40.5,-11 40.7,-15 35,-20 35.5,-24 32.8,-26 32.5,-28.5 28,-33 20,-34.8 18.3,-33.8 15,-27 14.5,-22 11.8,-17 13.6,-12 12,-5 9,-1 9.5,3.8 6,4.3 4,6.4 -2,4.8 -7.5,4.4 -13,8.5 -16.7,12.5 -17.3,14.8 -16.3,19 -17,21 -14.5,26 -10,29.5 -9.7,31.5 -6,35.8 -2,35.2 3,36.8 10,37.3 11,34 15,32.3 20,31 20,32.7 25,31.6 31,31.5 34.3,31.3 36,35 36,36.8 30.6,36.7 27.3,37 26.5,39.5 29,41.1 35,42 41.5,41.5 37,45 39,47.2 35,46.3 36.5,45.3 33.5,44.5 31,46.5 28.5,44 28,41.5 26,40.8 23,40.4 24,38 22.8,36.5 21,38.5 19.4,41.5 15,44.2 13.6,45.6 12.4,44.5 14,42.5 18.4,40 16.5,39.5 16,38 15.5,40 12,42 8.8,44.4 4,43.4 3,42 0,39.5 -0.5,37.8 -2,36.8 -5.5,36 -9,37 -9,43 -2,43.4 -1.2,46 -4.6,48.4 -1.5,48.7 -1.5,49.6 1.6,50.8 4,52 8,53.7 8.2,57 10.5,57.6 10,55 12,54.2 18,54.6 21,55.5 21.5,57.5 24,57.2 23.5,59.3 30,59.9 23,60 21.5,61 25,65 22,65.7 17.5,62 18.5,60 16.5,57 14.3,55.5 12.8,55.6 11,59 8,58 5.3,60 6,62.5 13,66 18,69.5",
    "-5.5,50.1 -3,50.7 1.4,51.2 0.5,51.5 1.7,52.6 0.2,53 -0.2,54.2 -1.6,55.5 -3,56 -2,57.5 -4,57.7 -3.1,58.6 -5,58.5 -5.7,56.8 -4.8,55.5 -5,54.8 -3.2,54.9 -3,53.6 -4.5,53.3 -4.2,52.4 -5.2,51.8 -3,51.4 -4.3,51.1",
    "-6,53.3 -6.3,52.2 -9.8,51.6 -9.5,53.4 -10,54.2 -8.4,54.5 -7.5,55.3 -5.6,54.6",
    "-22.5,64 -18.5,63.4 -14,65 -16,66.4 -22.5,66.2 -24,65.5",
    "130,31.5 131.8,33.5 135.8,33.5 140,35 141.8,39.5 141,41.3 140,40 139,38 136.8,37 136,35.7 131,34.4 129.8,33",
    "140,42 143.2,42 145.3,43.3 142,45.4",
    "120.2,23 120.9,22 121.9,25 121,25",
    "108.7,19.2 109.5,18.2 111,19.7 110,20",
    "120.3,16 120.6,14 124,13 122,16 122,18.5 120.7,18.5",
    "122,7 125.5,6 126.4,8 125.5,9.8 123.5,8.5",
    "109,1.5 110,-3 114.5,-4 116.5,-3 117.8,1 119,5 117,7 113,3.2 111,1.5",
    "95.3,5.6 98,4 104,-1 106,-3 105.8,-5.9 102,-4 98.7,1.7",
    "105.2,-6.7 108.5,-6.7 114.4,-7.7 114.3,-8.7 106.5,-7.4",
    "80,9.7 81.8,7.2 80.5,6 79.8,7.5",
    "114,-22 122,-18 129,-15 131,-11.5 136,-12 136,-15.5 140.8,-17.5 142.5,-11 146,-19 153,-26 150,-37.5 146,-39 140.5,-38 138,-33 131,-31.5 124,-33.5 115,-34.3 113.5,-26",
    "44,-20 44,-25 47,-25 50.3,-15.5 49.2,-12 44.5,-16.5",
    "-45,60 -53,66 -55,70 -68,76 -60,82 -32,83.5 -18,80 -20,74 -25,70 -37,65.5",
    "52,71 57,70.7 60,75 68,76.8 58,75.5",
    "14,77 18,77 22,80 12,79.7",
    "47,45 51,47 53,45 51,44.5 52.5,41 54,37 50,37.3 49,40.5 47.5,43"
  ].map(c => c.split(" ").map(p => p.split(",").map(Number)));

  const KINDS = {
    /* A globe seen from far away. The solid line is the great circle from Hong Kong to London, the dashed one keeps a constant bearing. */
    flight(add) {
      const D = Math.PI / 180, unit = ([a, b]) => [Math.cos(b * D) * Math.cos(a * D), Math.cos(b * D) * Math.sin(a * D), Math.sin(b * D)];
      const HK = [114.17, 22.3], UK = [-0.13, 51.5], p = unit(HK), q = unit(UK), whole = Math.acos(p[0] * q[0] + p[1] * q[1] + p[2] * q[2]);
      const great = range(0, 1, 100).map(t => { const a = Math.sin((1 - t) * whole) / Math.sin(whole), b = Math.sin(t * whole) / Math.sin(whole); return [0, 1, 2].map(i => a * p[i] + b * q[i]); });
      const merc = b => Math.log(Math.tan((45 + b / 2) * D)), flat = range(0, 1, 60).map(t => unit([HK[0] + t * (UK[0] - HK[0]), 2 * Math.atan(Math.exp(merc(HK[1]) + t * (merc(UK[1]) - merc(HK[1])))) / D - 90]));
      const grid = [...range(-180, 160, 17).map(a => range(-80, 80, 32).map(b => unit([a, b]))), ...range(-60, 80, 7).map(b => range(-180, 180, 72).map(a => unit([a, b])))];
      const finer = c => c.flatMap((u, i) => { const v = c[(i + 1) % c.length], n = Math.max(1, Math.ceil(Math.hypot(u[0] - v[0], u[1] - v[1]) / 5)); return range(0, n - 1, Math.max(1, n - 1)).slice(0, n).map(k => unit([u[0] + (v[0] - u[0]) * k / n, u[1] + (v[1] - u[1]) * k / n])); });
      const coasts = COASTS.map(finer);
      const rim = add("circle", { "stroke-width": 2 }), lines = add("path", { "stroke-width": 1, opacity: 0.35 }), land = add("path", { class: "tint", "fill-rule": "evenodd" }), shore = add("path", { "stroke-width": 1.2, opacity: 0.8 });
      const dashed = add("path", { "stroke-width": 2.6, "stroke-dasharray": "2 9" }), route = add("path", { "stroke-width": 5 }), ends = add("path", { "stroke-width": 16 });
      const plane = add("path", { class: "ball", d: "M27 0C27 -4 22 -5 17 -5L6 -5L-6 -25L-12 -25L-6 -5L-17 -5L-23 -12L-27 -12L-24 0L-27 12L-23 12L-17 5L-6 5L-12 25L-6 25L6 5L17 5C22 5 27 4 27 0Z" });
      const names = ["Hong Kong", "UK"].map(t => { const e = add("text"); e.textContent = t; return e; });
      let t = 0.45;
      return { home: () => [0, 0], draw(s, x, y, dt) {
        const wide = s.half > 420, R = wide ? 430 : 232, oy = wide ? 74 : 30, lon = (58 + 42 * x / s.half) * D, lat = (40 - (wide ? 11 : 24) * y / H) * D;
        const cl = Math.cos(lon), sl = Math.sin(lon), cb = Math.cos(lat), sb = Math.sin(lat);
        const see = v => { const a = v[0] * cl + v[1] * sl; return [R * (v[1] * cl - v[0] * sl), oy - R * (cb * v[2] - sb * a), sb * v[2] + cb * a]; };
        const front = pts => { let d = "", on = false; for (const v of pts) { const c = see(v); if (c[2] < 0) { on = false; continue; } d += (on ? "L" : "M") + c[0].toFixed(1) + " " + c[1].toFixed(1); on = true; } return d; };
        rim.setAttribute("r", R); rim.setAttribute("cy", oy);
        lines.setAttribute("d", grid.map(front).join(""));
        land.setAttribute("d", coasts.map(c => {      // points round the back slide to the rim, so the shape stays closed
          const out = c.map(see); if (out.every(v => v[2] < 0)) return "";
          return line(out.map(v => { if (v[2] >= 0) return v; const k = R / (Math.hypot(v[0], v[1] - oy) || 1); return [v[0] * k, oy + (v[1] - oy) * k]; })) + "Z";
        }).join(""));
        shore.setAttribute("d", coasts.map(c => front([...c, c[0]])).join(""));
        dashed.setAttribute("d", front(flat)); route.setAttribute("d", front(great));
        if (!still.matches) t = (t + dt / 9) % 1.12;
        const k = clamp(t, 0, 1) * 99.99, i = Math.floor(k), f = k - i, u = see(great[i]), v = see(great[i + 1]);
        plane.setAttribute("opacity", u[2] > 0 ? 1 : 0);
        plane.setAttribute("transform", `translate(${u[0] + (v[0] - u[0]) * f} ${u[1] + (v[1] - u[1]) * f}) rotate(${Math.atan2(v[1] - u[1], v[0] - u[0]) / D}) scale(${wide ? 1.15 : 0.9})`);
        const tips = [see(p), see(q)];
        ends.setAttribute("d", dots(tips.filter(e => e[2] > 0)));
        names.forEach((e, n) => { const c = tips[n]; e.setAttribute("opacity", c[2] > 0.05 ? 1 : 0); e.setAttribute("text-anchor", n ? "end" : wide ? "start" : "middle"); e.setAttribute("x", n ? Math.max(c[0] - 16, 44 - s.half) : wide ? c[0] + 18 : clamp(c[0], 74 - s.half, s.half - 74)); e.setAttribute("y", c[1] + (n ? 8 : wide ? 24 : 34)); });
        return !still.matches;
      } };
    },

    /* A pursuit curve: the dog always runs straight at the treat, wherever it is right now. */
    dog(add) {
      const SPEED = 235, sight = add("path", { "stroke-width": 2.4, "stroke-dasharray": "1 9", opacity: 0.8 }), trail = add("path", { "stroke-width": 4 });
      const treat = add("path", { class: "ball", d: "M-13 -5A8 8 0 1 0 -23 -1A8 8 0 1 0 -13 7L13 7A8 8 0 1 0 23 3A8 8 0 1 0 13 -5Z" }), dog = add("g");
      const on = (tag, attrs) => { const e = add(tag, attrs); dog.append(e); return e; }, TAN = "#bd8156", INK = "#111", none = { stroke: "none" };
      on("path", { ...none, fill: TAN, d: "M-36 -44C-54 -58 -82 -58 -97 -42C-104 -33 -98 -24 -89 -20C-80 -15 -76 -4 -66 -2C-58 0 -50 -2 -44 -6Z" }); on("path", { ...none, fill: "#8a5638", d: "M-48 -38C-60 -47 -78 -46 -86 -37C-88 -31 -80 -27 -76 -21C-71 -13 -64 -10 -50 -14Z" });
      on("path", { ...none, fill: TAN, d: "M36 -46C50 -62 72 -74 88 -70C95 -56 82 -22 46 -8Z" }); on("path", { ...none, fill: "#8a5638", d: "M47 -41C57 -53 71 -61 80 -59C82 -47 70 -28 50 -19Z" });
      on("path", { ...none, fill: TAN, d: "M-52 -14C-55 -52 -30 -72 0 -72C30 -72 55 -52 52 -14C51 8 40 18 29 27C22 40 11 45 0 45C-11 45 -22 40 -29 27C-40 18 -51 8 -52 -14Z" });
      on("path", { ...none, fill: "#fff", d: "M-10 -71C-4 -72 4 -72 10 -71C8 -52 5 -34 3 -18C10 -8 32 2 29 25C22 40 11 45 0 45C-11 45 -22 40 -29 25C-32 2 -10 -8 -3 -18C-5 -34 -8 -52 -10 -71Z" });
      for (const x of [-1, 1]) on("path", { stroke: "#fff", "stroke-width": 5, opacity: 0.75, d: `M${x * 16} -31Q${x * 28} -39 ${x * 41} -29` });
      const eyes = [-28, 28].map(x => { on("circle", { ...none, fill: "#5d3621", r: 18.5, cx: x, cy: -8 }); on("circle", { ...none, fill: "#fff", r: 16.5, cx: x, cy: -8 }); return [x, on("circle", { ...none, fill: INK, r: 13.4 }), on("circle", { ...none, fill: "#fff", r: 3.8 })]; });
      const tongue = on("path", { fill: "#e0566a", stroke: INK, "stroke-width": 1.6 });
      on("path", { ...none, fill: INK, d: "M-11 11C-11 5 11 5 11 11C11 18 4 22 0 22C-4 22 -11 18 -11 11Z" }); on("path", { stroke: INK, "stroke-width": 2.4, d: "M0 21V28M-16 31Q-7 37 0 28Q7 37 16 31" });
      dog.after(treat);
      let at, track, turn = 2.2, half = 0;
      const step = (g, dt) => {
        const dx = g[0] - at[0], dy = g[1] - at[1], d = Math.hypot(dx, dy), stop = half > 420 ? 132 : 92, go = Math.min(Math.max(0, d - stop), SPEED * dt * clamp((d - stop) / 40, 0, 1));
        if (d > 0.01) at = [at[0] + dx / d * go, at[1] + dy / d * go];
        if (go > 0.05) track.push([...at]); if (track.length > 330) track.shift();
        return go;
      };
      const idle = () => [Math.cos(turn) * Math.min(half * 0.6, 430), Math.sin(turn) * 150 - 8];
      return { home: () => [0, 0], draw(s, x, y, dt, active) {
        if (half !== s.half) { half = s.half; at = [0, 60]; track = []; turn = 2.2; for (let i = 0; i < 420; i++) { turn += 0.013; step(idle(), 1 / 60); } }
        if (!active && !still.matches) turn += dt * 0.78;
        const g = active ? [s.gx, s.gy] : idle();
        if (dt && !still.matches) step(g, dt);
        const k = half > 420 ? 1.05 : 0.72, dx = g[0] - at[0], dy = g[1] - at[1], d = Math.hypot(dx, dy) || 1, look = Math.min(1, d / 60) * 3.6, near = clamp(1 - (d - 135) / 160, 0, 1);
        trail.setAttribute("d", track.length > 1 ? line(track) : ""); sight.setAttribute("d", line([at, g]));
        treat.setAttribute("transform", `translate(${g[0]} ${g[1]}) rotate(-24)`);
        dog.setAttribute("transform", `translate(${at[0]} ${at[1]}) rotate(${clamp(dx / 40, -9, 9)}) scale(${k})`);
        for (const [cx, pupil, glint] of eyes) { const px = cx + dx / d * look, py = -8 + dy / d * look; pupil.setAttribute("cx", px); pupil.setAttribute("cy", py); glint.setAttribute("cx", px - 4); glint.setAttribute("cy", py - 4); }
        const L = 8 + 9 * near; tongue.setAttribute("d", `M-14 32Q-7 36 -2 31V${31 + L}A6 6 0 0 1 -14 ${31 + L}Z`);
        return !still.matches;
      } };
    },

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

    /* Voronoi cells: every player owns the part of the pitch closest to them. The cursor is the ball. */
    football(add) {
      const ours = add("path", { class: "tint" }), has = add("path", { class: "tint strong" }), cells = add("path", { "stroke-width": 1.4, opacity: 0.75 });
      const pitch = add("path", { "stroke-width": 2.6 }), solid = add("path", { "stroke-width": 21 }), rings = add("path", { "stroke-width": 21 }), holes = add("path", { "stroke-width": 14, class: "hollow" });
      const ball = add("circle", { r: 8, class: "ball" });
      const TEAM = [[-0.93, 0], [-0.62, -0.7], [-0.68, -0.24], [-0.68, 0.26], [-0.6, 0.72], [-0.3, -0.42], [-0.38, 0.04], [-0.28, 0.5], [0.2, -0.66], [0.3, 0.08], [0.16, 0.7]];
      const BASE = [...TEAM, ...TEAM.map(([x, y]) => [-x * 0.94 + 0.03, -y * 0.88 + 0.07])];
      return { home: s => [Math.min(s.half - 14, 420) * 0.09, -62], draw(s, x, y) {
        const w = Math.min(s.half - 14, 420), h = 208, b = [clamp(x, -w, w), clamp(y, -h, h)];
        const men = BASE.map(p => {
          const q = [p[0] * w, p[1] * h], dx = b[0] - q[0], dy = b[1] - q[1], pull = 0.08 + 0.5 * Math.exp(-(dx * dx + dy * dy) / 9000);
          return [q[0] + dx * pull, q[1] + dy * pull];
        });
        const cell = men.map((p, i) => {
          let poly = [[-w, -h], [w, -h], [w, h], [-w, h]];
          men.forEach((q, j) => {
            if (i === j) return;
            const nx = q[0] - p[0], ny = q[1] - p[1], c = (q[0] * q[0] + q[1] * q[1] - p[0] * p[0] - p[1] * p[1]) / 2, side = v => v[0] * nx + v[1] * ny - c;
            poly = poly.flatMap((v, k) => {
              const u = poly[(k + 1) % poly.length], a = side(v), e = side(u), out = a <= 0 ? [v] : [];
              if (a * e < 0) { const t = a / (a - e); out.push([v[0] + t * (u[0] - v[0]), v[1] + t * (u[1] - v[1])]); }
              return out;
            });
          });
          return poly.length ? line(poly) + "Z" : "";
        });
        let near = 0; men.forEach((p, i) => { if (Math.hypot(p[0] - b[0], p[1] - b[1]) < Math.hypot(men[near][0] - b[0], men[near][1] - b[1])) near = i; });
        ours.setAttribute("d", cell.slice(0, 11).join("")); has.setAttribute("d", cell[near]); cells.setAttribute("d", cell.join(""));
        solid.setAttribute("d", dots(men.slice(0, 11))); rings.setAttribute("d", dots(men.slice(11))); holes.setAttribute("d", dots(men.slice(11)));
        pitch.setAttribute("d", `M${-w} ${-h}H${w}V${h}H${-w}ZM0 ${-h}V${h}M-52 0a52 52 0 1 0 104 0a52 52 0 1 0 -104 0M${-w} -105h${w * 0.27}v210h${-w * 0.27}M${w} -105h${-w * 0.27}v210h${w * 0.27}`);
        ball.setAttribute("cx", b[0]); ball.setAttribute("cy", b[1]);
        return false;
      } };
    },

    /* Each dart misses by a normally distributed amount. Its sideways miss drops into a column, and the columns build a bell curve. */
    darts(add) {
      const ORDER = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5], MM = 1.09, SPREAD = 24, BIN = 12, FULL = 80;
      const board = add("g"), on = (tag, attrs) => { const e = add(tag, attrs); board.append(e); return e; };
      for (const r of [6.35, 15.9, 99, 107, 162, 170]) on("circle", { r: r * MM, "stroke-width": 1.6 });
      on("path", { "stroke-width": 1.6, d: ORDER.map((_, i) => { const t = (i + 0.5) * Math.PI / 10; return line([[15.9 * MM * Math.sin(t), -15.9 * MM * Math.cos(t)], [170 * MM * Math.sin(t), -170 * MM * Math.cos(t)]]); }).join("") });
      ORDER.forEach((n, i) => { const t = i * Math.PI / 10; on("text", { x: 204 * Math.sin(t), y: -204 * Math.cos(t) + 6, style: "font-size:17px", "text-anchor": "middle" }).textContent = n; });
      const stuck = on("path", { "stroke-width": 11 }), target = on("path", { "stroke-width": 3 });
      const heap = add("path"), bell = add("path", { "stroke-width": 3 }), base = add("path", { "stroke-width": 1.6 });
      const words = ["missed left", "spot on", "missed right"].map((t, i) => { const e = add("text", { "text-anchor": ["start", "middle", "end"][i] }); e.textContent = t; return e; });
      const r = random(8);
      let aim = [0, 0], misses = [], hits = [], wait = 0, was = false;
      const toss = drop => { const m = [normal(r) * SPREAD, normal(r) * SPREAD]; misses.push({ bin: clamp(Math.round(m[0] / BIN), -6, 6), fall: drop }); hits.push([aim[0] + m[0] * MM, aim[1] + m[1] * MM]); if (misses.length > FULL) misses.shift(); if (hits.length > FULL) hits.shift(); };
      while (misses.length < FULL) toss(0);
      return { home: () => [0, 0], draw(s, x, y, dt, active) {
        const wide = s.half > 420, k = wide ? 1 : 0.55, cx = wide ? -Math.min(300, s.half - 330) : 0, cy = wide ? 0 : -108;
        const hx = wide ? Math.min(230, s.half - 330) : 0, floor = wide ? 172 : 192, col = Math.min(30, (s.half - 20) / 6.5), row = wide ? 17.5 : 9.2;
        if (active) {
          let ax = (s.gx - cx) / k, ay = (s.gy - cy) / k; const far = Math.hypot(ax, ay) / (170 * MM);
          if (far > 1) { ax /= far; ay /= far; }
          if (!was) { misses = []; hits = []; wait = 0; }
          if (Math.hypot(ax - aim[0], ay - aim[1]) > 25) hits = [];
          if (!hits.length) aim = [ax, ay];
          wait -= dt;
          if (still.matches) while (misses.length < FULL || !hits.length) toss(0);
          else if (wait <= 0) { toss(1); wait = 0.07; }
        }
        was = active;
        board.setAttribute("transform", `translate(${cx} ${cy}) scale(${k})`);
        stuck.setAttribute("d", dots(hits));
        target.setAttribute("d", `M${aim[0] - 19} ${aim[1]}a19 19 0 1 0 38 0a19 19 0 1 0 -38 0`);
        const count = {}; let falling = false;
        heap.setAttribute("stroke-width", wide ? 14 : 8);
        heap.setAttribute("d", dots(misses.map(m => {
          const n = count[m.bin] = (count[m.bin] || 0) + 1, end = floor - (n - 0.35) * row, top = wide ? -190 : 20;
          m.fall = Math.max(0, m.fall - dt * 2.6); if (m.fall) falling = true;
          return [hx + m.bin * col, end + (Math.min(top, end) - end) * (1 - (1 - m.fall) ** 2)];
        })));
        const peak = FULL * BIN / SPREAD / Math.sqrt(2 * Math.PI);
        bell.setAttribute("d", line(range(-6.4, 6.4, 90).map(b => [hx + b * col, floor - (peak * Math.exp(-((b * BIN / SPREAD) ** 2) / 2) + 0.4) * row])));
        base.setAttribute("d", line([[hx - 6.5 * col, floor], [hx + 6.5 * col, floor]]));
        words.forEach((e, i) => { e.setAttribute("x", hx + (i - 1) * 6.4 * col); e.setAttribute("y", floor + (wide ? 30 : 24)); e.setAttribute("style", `font-size:${wide ? 21 : 18}px`); });
        return active && !still.matches || falling;
      } };
    },

    /* A stable matching. Everyone ranks the other side by distance, so pairing off the closest two again and again is stable. */
    love(add) {
      const ties = add("path", { "stroke-width": 3.4 }), solid = add("path", { "stroke-width": 23 }), rings = add("path", { "stroke-width": 23 }), holes = add("path", { "stroke-width": 15, class: "hollow" });
      const heart = add("path", { class: "ball", d: "M0 17C-32 -4 -20 -24 -7 -20Q-1 -18 0 -11Q1 -18 7 -20C20 -24 32 -4 0 17Z" });
      let half = 0, a, b, ends;
      return { home: () => [0, 0], draw(s, x, y, dt) {
        const fresh = half !== s.half;
        if (fresh) {
          half = s.half;
          const r = random(21), n = Math.round(5 + half / 55), w = half - (half > 420 ? 125 : 26), all = [[0, 0]];
          for (let gap = 74; all.length < 2 * n;) { const p = [(r() * 2 - 1) * w, (r() * 2 - 1) * 198]; if (all.every(q => Math.hypot(p[0] - q[0], p[1] - q[1]) > gap)) all.push(p); else gap = Math.max(26, gap * 0.996); }
          a = all.slice(0, n); b = all.slice(n);
        }
        a[0] = [x, y];
        const pairs = a.flatMap((p, i) => b.map((q, j) => [Math.hypot(p[0] - q[0], p[1] - q[1]), i, j])).sort((u, v) => u[0] - v[0]), with_ = [], taken = [];
        for (const [, i, j] of pairs) if (with_[i] === undefined && !taken[j]) { with_[i] = j; taken[j] = true; }
        if (fresh) ends = with_.map(j => [...b[j]]);
        const k = still.matches ? 1 : 1 - Math.exp(-11 * dt); let left = 0;
        ends.forEach((e, i) => { const q = b[with_[i]], dx = q[0] - e[0], dy = q[1] - e[1]; e[0] += dx * k; e[1] += dy * k; left = Math.max(left, Math.hypot(dx, dy)); });
        ties.setAttribute("d", a.map((p, i) => line([p, ends[i]])).join(""));
        solid.setAttribute("d", dots(a.slice(1))); rings.setAttribute("d", dots(b)); holes.setAttribute("d", dots(b));
        heart.setAttribute("transform", `translate(${x} ${y}) scale(1.25)`);
        return left > 0.3;
      } };
    },

    /* Dynamic programming: the cheapest left-to-right path over the ink that also goes through the cursor. */
    wells(add) {
      const STEP = 7, ROWS = 63, REACH = 5, ink = add("path", { "stroke-width": 3.6, opacity: 0.6 }), path = add("path", { "stroke-width": 6 }), pin = add("path", { "stroke-width": 24 }), hole = add("path", { "stroke-width": 13, class: "hollow" });
      let half = 0, edge = 14, cols, cost;
      const Y = j => (j - (ROWS - 1) / 2) * STEP;
      return { home: s => [-0.12 * s.half, -66], draw(s, x, y) {
        const X = i => -half + edge + i * STEP;
        if (half !== s.half) {
          half = s.half; edge = half > 420 ? 118 : 14; cols = Math.floor((2 * half - 2 * edge) / STEP) + 1; cost = new Float32Array(cols * ROWS).fill(1);
          const r = random(4), specks = [], curves = [-128, 0, 126].map((c, n) => range(0, cols - 1, cols - 1).map(i => {
            const t = X(i); return clamp(c + 34 * Math.sin(t / 47 + n * 2) + 22 * Math.sin(t / 19 + n * 4) + 40 * Math.sin(t / 140 + n * 1.7), -208, 208);
          }));
          curves.forEach(c => { let gap = 0; c.forEach((v, i) => {
            if (gap > 0) gap--; else if (r() < 0.035) gap = 5;
            if (gap) return;
            const j = Math.round(v / STEP + (ROWS - 1) / 2); for (let d = -1; d < 2; d++) if (j + d >= 0 && j + d < ROWS) cost[i * ROWS + j + d] = Math.min(cost[i * ROWS + j + d], d ? 0.35 : 0.03);
            for (let n = 0; n < 3; n++) specks.push([X(i) + (r() - 0.5) * 7, v + normal(r) * 3]);
          }); });
          for (let n = 0; n < half * 0.7; n++) specks.push([(r() * 2 - 1) * (half - edge), (r() * 2 - 1) * 218]);
          ink.setAttribute("d", dots(specks));
        }
        const pi = clamp(Math.round((x + half - edge) / STEP), 0, cols - 1), pj = clamp(Math.round(y / STEP + (ROWS - 1) / 2), 0, ROWS - 1);
        const sweep = (from, to, dir) => {      // cheapest way from the cursor's column out to one edge
          const back = []; let best = new Float32Array(ROWS).fill(1e9); best[pj] = 0;
          for (let i = from + dir; dir > 0 ? i <= to : i >= to; i += dir) {
            const next = new Float32Array(ROWS), via = new Int16Array(ROWS);
            for (let j = 0; j < ROWS; j++) {
              let m = 1e9, k = j;
              for (let d = -REACH; d <= REACH; d++) { const q = j + d; if (q < 0 || q >= ROWS) continue; const c = best[q] + 0.045 * d * d; if (c < m) { m = c; k = q; } }
              next[j] = m + cost[i * ROWS + j]; via[j] = k;
            }
            best = next; back.push(via);
          }
          let j = best.indexOf(Math.min(...best)); const out = [];
          for (let n = back.length - 1; n >= 0; n--) { out.push([X(from + dir * (n + 1)), Y(j)]); j = back[n][j]; }
          return out;
        };
        const route = [...sweep(pi, 0, -1), [X(pi), Y(pj)], ...sweep(pi, cols - 1, 1).reverse()];
        path.setAttribute("d", line(route.map((p, i) => i && i < route.length - 1 && p[0] !== X(pi) ? [p[0], (route[i - 1][1] + 2 * p[1] + route[i + 1][1]) / 4] : p)));
        pin.setAttribute("d", dots([[X(pi), Y(pj)]])); hole.setAttribute("d", dots([[X(pi), Y(pj)]]));
        return false;
      } };
    },

    /* Cherenkov radiation: a particle that outruns its own light leaves the wavefronts piled up along a cone. */
    light(add) {
      const LIGHT = 120, FAST = 270, LIFE = 3.4, EVERY = 0.075;
      const waves = range(1, 48, 47).map(() => add("circle", { "stroke-width": 2.4, opacity: 0 })), dot = add("circle", { r: 11, class: "ball" });
      let p, sent = [], wait = 0, half = 0;
      const pass = () => { p = [half * 0.62, 0]; sent = range(1, 45, 44).map(i => ({ x: p[0] - FAST * EVERY * i, y: 0, age: EVERY * i })); };
      return { home: () => [0, 0], draw(s, x, y, dt, active) {
        if (half !== s.half) { half = s.half; pass(); }
        if (still.matches) { if (active) { const d = [s.gx - p[0], s.gy - p[1]]; p = [s.gx, s.gy]; sent.forEach(e => { e.x += d[0]; e.y += d[1]; }); } }
        else {
          sent.forEach(e => { e.age += dt; }); sent = sent.filter(e => e.age < LIFE);
          if (active) {
            const dx = s.gx - p[0], dy = s.gy - p[1], d = Math.hypot(dx, dy), go = Math.min(d, Math.min(d * 7, 620) * dt);
            if (d > 0.01) p = [p[0] + dx / d * go, p[1] + dy / d * go];
          } else {
            p = [p[0] + FAST * dt, p[1] * Math.exp(-1.5 * dt)];
            if (p[0] > half + LIGHT * 1.6) p[0] = -half - 30;
          }
          wait -= dt; if (wait <= 0) { sent.unshift({ x: p[0], y: p[1], age: 0 }); wait = EVERY; }
        }
        waves.forEach((c, i) => {
          const e = sent[i]; if (!e) { c.setAttribute("opacity", 0); return; }
          c.setAttribute("cx", e.x); c.setAttribute("cy", e.y); c.setAttribute("r", LIGHT * e.age); c.setAttribute("opacity", 0.95 * (1 - e.age / LIFE) ** 1.2);
        });
        dot.setAttribute("cx", p[0]); dot.setAttribute("cy", p[1]);
        return !still.matches;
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
      if (!svg.clientHeight) { frame = 0; return; }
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
      if (!svg.clientHeight) { active = false; return; }
      const half = H * svg.clientWidth / svg.clientHeight;
      if (half !== s.half) active = false;      // the old cursor position means nothing at a new size
      s.half = half;
      svg.setAttribute("viewBox", `${-s.half} ${-H} ${2 * s.half} ${2 * H}`);
      if (!active) { [x, y] = [gx, gy] = g.home(s); }
      if (g.draw(s, x, y, 0, active)) wake();
    }).observe(svg);
  }

  const stage = document.querySelector(".stage"), slides = [...stage.querySelectorAll(".graphic")];
  const count = stage.querySelector(".count");
  let at = 0;
  const go = step => { slides[at].hidden = true; at = (at + step + slides.length) % slides.length; slides[at].hidden = false; count.textContent = `${at + 1}/${slides.length}`; };
  stage.querySelector(".prev").addEventListener("click", () => go(-1));
  stage.querySelector(".next").addEventListener("click", () => go(1));
  stage.addEventListener("keydown", e => { if (e.key === "ArrowLeft") go(-1); else if (e.key === "ArrowRight") go(1); });
})();
