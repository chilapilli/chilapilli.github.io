/* Twelve drawings and games that follow the cursor, and a matching game acted out by little people.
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

  /* Presses on a drawing, in drawing units, queued up for its next frame. */
  const presses = (e, on = "pointerdown") => {
    const svg = e.ownerSVGElement, list = [];
    svg.addEventListener(on, p => { const q = svg.getBoundingClientRect(); list.push([((p.clientX - q.left) / q.width * 2 - 1) * H * q.width / q.height, ((p.clientY - q.top) / q.height * 2 - 1) * H]); });
    return list;
  };

  /* A layer over the whole page, for things that escape the black box. at(x, y) turns drawing units into page pixels. */
  const pageLayer = svg => {
    const page = document.documentElement, q = svg.getBoundingClientRect(), k = q.height / (2 * H), ox = q.left + q.width / 2 + scrollX, oy = q.top + q.height / 2 + scrollY, wide = page.clientWidth, tall = page.scrollHeight;
    const over = document.createElementNS(NS, "svg"); over.setAttribute("aria-hidden", "true");
    over.style.cssText = `position:absolute;left:0;top:0;width:${wide}px;height:${tall}px;overflow:hidden;pointer-events:none;z-index:8;fill:none;stroke-linecap:round;stroke-linejoin:round`;
    document.body.append(over);
    return { over, k, wide, tall, at: (x, y) => [ox + x * k, oy + y * k], stale: () => page.clientWidth !== wide };
  };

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
    /* A globe seen from far away, with the great circle from Hong Kong to Luton. The cursor is a storm cloud:
       the plane follows the route, but steers away from the cloud and loops the loop if it gets caught.
       Chase it for too long and the tank runs dry: it falls out of the sky and has a little cry.
       It also cries if it lands, because then it is in Luton. */
    flight(add) {
      const D = Math.PI / 180, unit = ([a, b]) => [Math.cos(b * D) * Math.cos(a * D), Math.cos(b * D) * Math.sin(a * D), Math.sin(b * D)];
      const p = unit([114.17, 22.3]), q = unit([-0.37, 51.87]), whole = Math.acos(p[0] * q[0] + p[1] * q[1] + p[2] * q[2]);
      const great = range(0, 1, 100).map(t => { const a = Math.sin((1 - t) * whole) / Math.sin(whole), b = Math.sin(t * whole) / Math.sin(whole); return [0, 1, 2].map(i => a * p[i] + b * q[i]); });
      const grid = [...range(-180, 160, 17).map(a => range(-80, 80, 32).map(b => unit([a, b]))), ...range(-60, 80, 7).map(b => range(-180, 180, 72).map(a => unit([a, b])))];
      const finer = c => c.flatMap((u, i) => { const v = c[(i + 1) % c.length], n = Math.max(1, Math.ceil(Math.hypot(u[0] - v[0], u[1] - v[1]) / 5)); return range(0, n - 1, Math.max(1, n - 1)).slice(0, n).map(k => unit([u[0] + (v[0] - u[0]) * k / n, u[1] + (v[1] - u[1]) * k / n])); });
      const coasts = COASTS.map(finer);
      const rim = add("circle", { "stroke-width": 2 }), lines = add("path", { "stroke-width": 1, opacity: 0.35 }), land = add("path", { class: "tint", "fill-rule": "evenodd" }), shore = add("path", { "stroke-width": 1.2, opacity: 0.8 });
      const route = add("path", { "stroke-width": 2.6, "stroke-dasharray": "2 9" }), trail = add("path", { "stroke-width": 4 }), ends = add("path", { "stroke-width": 16 });
      const names = ["Hong Kong", "Luton"].map(t => { const e = add("text"); e.textContent = t; return e; });
      const plane = add("path", { class: "ball", d: "M27 0C27 -4 22 -5 17 -5L6 -5L-6 -25L-12 -25L-6 -5L-17 -5L-23 -12L-27 -12L-24 0L-27 12L-23 12L-17 5L-6 5L-12 25L-6 25L6 5L17 5C22 5 27 4 27 0Z" });
      const storm = add("g"), bolt = add("path", { d: "M4 16L-10 38H1L-6 58L16 31H5L13 16Z", fill: "#ffd84d", stroke: "#111", "stroke-width": 2.5 }), cloud = add("path", { d: "M-34 20C-54 20 -54 -6 -36 -8C-36 -30 -8 -36 2 -20C16 -32 38 -20 34 -4C52 -4 52 20 34 20Z", fill: "#aeb4bd", stroke: "#111", "stroke-width": 3 });
      const face = add("path", { d: "M-15 -4L-7 0M15 -4L7 0M-10 5h0M10 5h0M-6 14Q0 9 6 14", stroke: "#111", "stroke-width": 3 }); storm.append(bolt, cloud, face);
      // until someone plays, a hand shows how: it pinches the cloud and drags it at the plane
      const hand = add("g", { opacity: 0 }), limbs = ["#111", "#fff"].flatMap((stroke, n) => [[42, "M84 84L122 138"], [50, "M70 60L82 76"], [21, ""], [20, ""]].map(([w, d]) => { const e = add("path", { d, fill: "none", stroke, "stroke-width": w + (n ? 0 : 8), "stroke-linecap": "round", "stroke-linejoin": "round" }); hand.append(e); return e; }));
      hand.append(add("path", { d: "M72 42Q88 40 94 52M84 58Q98 57 102 68M92 74Q104 74 106 84", fill: "none", stroke: "#111", "stroke-width": 3.5, "stroke-linecap": "round" }));
      const index = [limbs[2], limbs[6]], thumb0 = [limbs[3], limbs[7]], TURN = 6; let played = false, demo = 0, from = null, ghost = null;
      const say = add("text", { "text-anchor": "middle", y: 206, style: "stroke:#111;stroke-width:9px;paint-order:stroke;font-size:24px" });
      const smoke = add("g"), puffs = range(0, 11, 11).map(n => { const e = add("circle", { fill: n % 3 ? "#8d9198" : "#c9ccd1", stroke: "none", opacity: 0 }); smoke.append(e); return { e, x: 0, y: 0, age: 9 }; });
      const sad = add("g", { opacity: 0 }), on = (tag, a) => { const e = add(tag, { stroke: "#111", "stroke-width": 3, ...a }); sad.append(e); return e; };      // the same plane from the side, feeling sorry for itself
      on("ellipse", { cx: 0, cy: 34, rx: 70, ry: 7, fill: "#000", stroke: "none", opacity: 0.45 }); on("path", { d: "M-50 -8L-68 -42L-48 -40L-26 -14Z", fill: "#c8372d" }); on("path", { d: "M-62 4C-62 -20 -20 -28 14 -26C48 -24 62 -8 60 6C58 24 30 30 0 30C-34 30 -62 22 -62 4Z", fill: "#fff" });
      on("path", { d: "M-46 -2h0M-30 -5h0M-14 -7h0", stroke: "#5ab1ff", "stroke-width": 9 }); on("path", { d: "M-18 12L-44 40L-26 42L10 14Z", fill: "#d9dde3" });
      on("circle", { cx: 20, cy: -6, r: 9, fill: "#fff", "stroke-width": 2.5 }); on("circle", { cx: 43, cy: -5, r: 8, fill: "#fff", "stroke-width": 2.5 }); on("path", { d: "M21 -2h0M43 -1h0", "stroke-width": 9 }); on("path", { d: "M8 -16L24 -22M54 -15L41 -21" }); const lip = on("path", { d: "M24 19Q33 9 42 19" });
      on("path", { d: "M-8 -26L6 -12M6 -26L-8 -12", stroke: "#f0c9a4", "stroke-width": 7 });
      const tears = [18, 45].map(x => { const e = on("path", { d: "M0 -7C3 -2 5 0 5 3A5 5 0 0 1 -5 3C-5 0 -3 -2 0 -7Z", fill: "#5ab1ff", "stroke-width": 1.5 }); return { e, x }; });
      const gauge = add("path", { "stroke-width": 9, opacity: 0.25 }), tank = add("path", { "stroke-width": 9 }), fuel = add("text"); fuel.textContent = "fuel";
      const TANK = 14000; let again = 0, cloudAt = null, chased = false, half = 0, path, km, at, head, been, flown, loop, landed = 0, clock = 0, fall = null, crashed = 0, puff = 0, arrival = "";
      const depart = () => { at = [...path[0]]; head = Math.atan2(path[6][1] - at[1], path[6][0] - at[0]); been = [[...at]]; flown = loop = 0; fall = null; crashed = 0; chased = false; };
      return { home: () => [0, 0], draw(s, x, y, dt, active) {
        const wide = s.half > 420;
        if (half !== s.half) {
          half = s.half;
          const R = wide ? 430 : 232, oy = wide ? 74 : 30, cl = Math.cos(58 * D), sl = Math.sin(58 * D), cb = Math.cos(40 * D), sb = Math.sin(40 * D);
          const see = v => { const a = v[0] * cl + v[1] * sl; return [R * (v[1] * cl - v[0] * sl), oy - R * (cb * v[2] - sb * a), sb * v[2] + cb * a]; };
          const front = pts => { let d = "", on = false; for (const v of pts) { const c = see(v); if (c[2] < 0) { on = false; continue; } d += (on ? "L" : "M") + c[0].toFixed(1) + " " + c[1].toFixed(1); on = true; } return d; };
          rim.setAttribute("r", R); rim.setAttribute("cy", oy); lines.setAttribute("d", grid.map(front).join(""));
          land.setAttribute("d", coasts.map(c => {      // points round the back slide to the rim, so the shape stays closed
            const out = c.map(see); if (out.every(v => v[2] < 0)) return "";
            return line(out.map(v => { if (v[2] >= 0) return v; const k = R / (Math.hypot(v[0], v[1] - oy) || 1); return [v[0] * k, oy + (v[1] - oy) * k]; })) + "Z";
          }).join(""));
          shore.setAttribute("d", coasts.map(c => front([...c, c[0]])).join(""));
          path = great.map(v => see(v).slice(0, 2)); route.setAttribute("d", line(path)); ends.setAttribute("d", dots([path[0], path[100]]));
          km = 9640 / path.reduce((n, v, i) => i ? n + Math.hypot(v[0] - path[i - 1][0], v[1] - path[i - 1][1]) : 0, 0);
          names.forEach((e, n) => { const c = path[n * 100]; e.setAttribute("text-anchor", n ? "end" : wide ? "start" : "middle"); e.setAttribute("x", n ? Math.max(c[0] - 16, 66 - half) : wide ? c[0] + 18 : clamp(c[0], 74 - half, half - 74)); e.setAttribute("y", c[1] + (n ? 8 : wide ? 24 : 34)); });
          depart(); if (still.matches) { at = [...path[45]]; been = path.slice(0, 46); head = Math.atan2(path[46][1] - at[1], path[46][0] - at[0]); }
        }
        const k = wide ? 1 : 0.68, thumb = !!s.touch, puffy = thumb ? 1.3 : k;
        // under a finger the cloud is bigger, floats above the fingertip, and stays where it was left
        if (active) { const to = thumb ? [s.gx, Math.max(-196, s.gy - 84 * (1 - clamp((s.gy - 80) / 150, 0, 1)))] : [s.gx, s.gy], u = thumb && cloudAt ? 1 - Math.exp(-16 * dt) : 1; cloudAt = cloudAt ? [0, 1].map(i => cloudAt[i] + (to[i] - cloudAt[i]) * u) : to; } else if (!thumb) cloudAt = null;
        if (active) played = true;
        const u = demo - 0.8, ease = v => { const q = clamp(v, 0, 1); return q * q * (3 - 2 * q); }, pinch = ease(u / 0.35) * (1 - ease((u - 2.7) / 0.35));
        if (played || still.matches || crashed > 0 || fall || landed > 0) { ghost = null; demo = 0; }
        else {
          demo += dt; if (demo > TURN) { demo = 0; ghost = null; }
          if (u > 0 && !ghost) { const side = at[0] > half - 260 * k ? -1 : 1; from = [clamp(at[0] + side * 185 * k, 60 - half, half - 120 * k), clamp(at[1] + 120 * k, -120, 90)]; ghost = [...from]; }
          if (ghost && u > 0.4 && u < 2.7) { const gx = at[0] - ghost[0], gy = at[1] - ghost[1], g = Math.hypot(gx, gy) || 1, go = Math.min(Math.max(0, g - 80 * k), 105 * k * dt); ghost[0] += gx / g * go; ghost[1] += gy / g * go; }
          flown = Math.min(flown, TANK * 0.8);
        }
        const shown = ghost ? ease(u / 0.3) * (1 - ease((u - 3.3) / 0.5)) : 0; if (ghost && u > 3.8) ghost = null;
        const there = !!cloudAt || !!ghost, c = cloudAt || ghost || [0, 0], dx = there ? at[0] - c[0] : 1e4, dy = there ? at[1] - c[1] : 0, far = Math.hypot(dx, dy) || 1, near = clamp(1 - far / (thumb ? 185 : 190 * k), 0, 1); if (near > 0.3 && played) chased = true;
        if (dt && !still.matches) {
          clock += dt;
          for (const p of puffs) p.age += dt;
          if (crashed > 0 || fall) { puff -= dt; if (puff <= 0) { puff = fall ? 0.06 : 0.28; const p = puffs.reduce((a, b) => a.age > b.age ? a : b); p.age = 0; p.x = at[0] - (fall ? 0 : 46 * k); p.y = at[1] - (fall ? 0 : 26 * k); } }
          if (crashed > 0) { crashed -= dt; if (crashed <= 0) depart(); }
          else if (fall) {
            fall.v += 330 * dt; at[1] += fall.v * dt; at[0] = clamp(at[0] + fall.x * dt, 80 * k - half, half - 80 * k); head += clamp(Math.PI / 2 - head, -2.4 * dt, 2.4 * dt) + 0.16 * Math.sin(clock * 30) * dt * 10; been.push([...at]);
            if (at[1] > 150) { at[1] = 150; crashed = 4.5; fall = null; for (const p of puffs) { p.age = Math.random() * 0.3; p.x = at[0] + (Math.random() - 0.5) * 90 * k; p.y = at[1] + 20 * Math.random(); } }
          }
          else if (landed > 0) { landed -= dt; if (landed <= 0) depart(); }
          else {
            let j = 0; path.forEach((v, i) => { if (Math.hypot(v[0] - at[0], v[1] - at[1]) < Math.hypot(path[j][0] - at[0], path[j][1] - at[1])) j = i; });
            const goal = path[Math.min(100, j + 9)], gx = goal[0] - at[0], gy = goal[1] - at[1], g = Math.hypot(gx, gy) || 1, turn = gx * dy - gy * dx > 0 ? 1 : -1;
            let ux = gx / g + near * (3.4 * dx - 1.6 * turn * dy) / far, uy = gy / g + near * (3.4 * dy + 1.6 * turn * dx) / far;
            const wx = half - 40, wy = 190; ux -= 5 * clamp((Math.abs(at[0]) - wx + 40) / 40, 0, 1.5) * Math.sign(at[0]) * near; uy -= 5 * clamp((Math.abs(at[1]) - wy + 40) / 40, 0, 1.5) * Math.sign(at[1]) * near;
            const off = Math.atan2(Math.sin(Math.atan2(uy, ux) - head), Math.cos(Math.atan2(uy, ux) - head)), most = (2.6 + 9 * near) * dt; head += clamp(off, -most, most);
            const go = (92 + 230 * near) * k * dt; at[0] = clamp(at[0] + Math.cos(head) * go, -wx, wx); at[1] = clamp(at[1] + Math.sin(head) * go, -wy - 15, wy); flown += go * km * (1 - (thumb ? 0.68 : 0.6) * near);
            if (flown > TANK) { head = Math.atan2(Math.sin(head), Math.cos(head)); if (head < -Math.PI / 2) head += 2 * Math.PI; fall = { v: -60, x: Math.cos(head) * 80 * k }; loop = 0; }
            if (far < 34 * puffy && loop <= 0 && clock > again) { loop = 1; again = clock + 2.4; } if (loop > 0) loop -= dt / 0.7;
            const last = been[been.length - 1]; if (Math.hypot(at[0] - last[0], at[1] - last[1]) > 4) been.push([...at]); if (been.length > 900) been.shift();
            if (Math.hypot(at[0] - path[100][0], at[1] - path[100][1]) < 16 * k) { landed = 4.5; at = [...path[100]]; fall = null; const extra = flown > 10300 ? [`${(Math.round((flown - 9640) / 100) * 100).toLocaleString("en-GB")} km out of the way, for Luton`] : ["We’ve landed. It’s Luton", "Welcome to Luton. Sorry", "The ticket said London. This is Luton"]; arrival = extra[Math.floor(Math.random() * extra.length)]; }
          }
        }
        trail.setAttribute("d", line([...been, at]));
        const roll = loop > 0 ? 1 - loop : 0, big = (wide ? 1.15 : 0.85) * (1 + 0.55 * Math.sin(Math.PI * roll));
        plane.setAttribute("transform", `translate(${at[0]} ${at[1]}) rotate(${head / D + 360 * roll}) scale(${big} ${big * (roll ? Math.cos(2 * Math.PI * roll) : 1)})`);
        const luton = landed > 0 && !crashed, down = crashed > 0 || luton, t = 4.5 - (luton ? landed : crashed), left = clamp(1 - flown / TANK, 0, 1), low = left < 0.15; plane.setAttribute("opacity", down ? 0 : 1); sad.setAttribute("opacity", down ? 1 : 0);
        if (down) { const jolt = luton ? 0 : Math.exp(-5 * t) * Math.cos(t * 22), grow = luton ? Math.min(1, t * 4) : 1, sob = 1 + 0.03 * Math.sin(t * 11); sad.setAttribute("transform", `translate(${at[0] + (luton ? 84 * k : 0)} ${at[1] + 8}) rotate(${luton ? 0 : 9 + 12 * jolt}) scale(${1.15 * k * grow * (1 + 0.2 * jolt)} ${1.15 * k * grow * (sob - 0.25 * jolt)})`); lip.setAttribute("d", `M24 19Q${33 + 1.5 * Math.sin(t * 14)} 9 42 19`); tears.forEach((q, n) => { const u = (t * 0.9 + n * 0.5) % 1; q.e.setAttribute("transform", `translate(${q.x} ${4 + 34 * u * u}) scale(${Math.min(1, u * 5)})`); }); }
        puffs.forEach(p => { p.e.setAttribute("opacity", p.age < 1.3 ? 0.75 * (1 - p.age / 1.3) : 0); p.e.setAttribute("cx", p.x + 10 * Math.sin(p.age * 3 + p.x)); p.e.setAttribute("cy", p.y - 48 * p.age); p.e.setAttribute("r", (6 + 17 * p.age) * k); });
        const gl = (wide ? 28 : 14) - half, gw = wide ? 150 : 84, ink = low ? "#ff5b4a" : "#ffd84d"; fuel.setAttribute("x", gl - 4); fuel.setAttribute("y", -194); fuel.setAttribute("style", `stroke:#111;stroke-width:7px;paint-order:stroke;font-size:${wide ? 21 : 18}px`); gauge.setAttribute("d", `M${gl} -178h${gw}`); tank.setAttribute("d", `M${gl} -178h${Math.max(0.1, gw * left)}`); tank.setAttribute("stroke", ink); tank.setAttribute("opacity", low && left && Math.sin(clock * 12) < -0.3 ? 0.3 : 1);
        hand.setAttribute("opacity", cloudAt ? 0 : shown);
        if (ghost) { const gap = 15 * (1 - pinch), hk = wide ? 1 : 0.85; hand.setAttribute("transform", `translate(${c[0] + 22 * puffy} ${c[1] + 16 * puffy}) scale(${hk})`); index.forEach(e => e.setAttribute("d", `M66 44Q${40 + gap * 0.3} ${2 - gap * 1.4} ${7 + gap * 0.3} ${-3 - gap}`)); thumb0.forEach(e => e.setAttribute("d", `M62 78Q${30 - gap * 0.4} ${62 + gap * 0.8} ${6 - gap * 0.4} ${17 + gap * 1.2}`)); }
        storm.setAttribute("opacity", cloudAt ? 1 : shown); storm.setAttribute("transform", `translate(${c[0]} ${c[1]}) scale(${puffy})`); bolt.setAttribute("opacity", near > 0.3 && Math.sin(clock * 26) > -0.2 ? 1 : 0);
        const trip = v => (Math.round(v / 100) * 100).toLocaleString("en-GB");
        say.textContent = crashed > 0 ? "Out of fuel. Look what you did" : fall ? "Mayday!" : landed > 0 ? arrival : loop > 0 ? "Missed me!" : low ? "This is your captain. We’re low on fuel" : chased && flown > 0.5 * TANK ? "This is your captain. We’re a bit lost" : ghost ? "You’re the cloud. Chase the plane" : there ? `${trip(flown)} km flown` : "";
        return !still.matches;
      } };
    },

    /* Pursuit curves: both dogs always run straight at the treat, wherever it is right now.
       Whoever is beside it for long enough eats it, and the other one sulks until the next treat.
       Their coats are a few thousand short strokes, combed outwards from the middle of each patch. */
    dogs(add) {
      const INK = "#17110f", trails = add("g"), treat = add("path", { class: "ball", d: "M-13 -5A8 8 0 1 0 -23 -1A8 8 0 1 0 -13 7L13 7A8 8 0 1 0 23 3A8 8 0 1 0 13 -5Z" }), coat = [], r = random(5);
      const HEART = "M0 6C-4 -4 -20 -4 -18 9C-17 19 -6 25 0 32C6 25 17 19 18 9C20 -4 4 -4 0 6Z";
      const sub = (g, more) => { const e = add("g", more); g.append(e); return e; };
      const into = g => (d, fill, more = {}) => { const e = add(typeof d === "string" ? "path" : "ellipse", { stroke: "none", fill, ...(typeof d === "string" ? { d } : { cx: d[0], cy: d[1], rx: d[2], ry: d[3] ?? d[2] }), ...more }); g.append(e); return e; };
      const pen = g => (d, stroke, width, more = {}) => into(g)(d, "none", { stroke, "stroke-width": width, ...more });
      const fluffy = g => (d, tones, x, y, long = 7) => coat.push([into(g)(d, tones[1]), tones, x, y, long]);
      const groom = () => { while (coat.length) {
        const [e, tones, cx, cy, long] = coat.shift(), b = e.getBBox(), at = e.ownerSVGElement.createSVGPoint(), out = tones.map(() => "");
        for (let n = b.width * b.height / 10; n > 0; n--) {
          at.x = b.x + r() * b.width; at.y = b.y + r() * b.height; if (!e.isPointInFill(at)) continue;
          const a = Math.atan2(at.y - cy, at.x - cx) + (r() - 0.5) * 0.7, l = long * (0.35 + 0.35 * r()), low = (at.y - b.y) / b.height, tone = clamp(Math.floor((low * 0.55 + r() * 0.6) * 3), 0, 2);
          out[tone] += `M${at.x.toFixed(1)} ${at.y.toFixed(1)}l${(l * Math.cos(a)).toFixed(1)} ${(l * Math.sin(a)).toFixed(1)}`;
        }
        let last = e; tones.forEach((t, i) => { const h = add("path", { d: out[i] || "M0 0", stroke: t, "stroke-width": 1.15, opacity: 0.8 }); last.after(h); last = h; });
      } };
      const eye = (g, x, y, size, iris, pupil, rimmed) => {
        const e = sub(g), f = into(e); f([x, y, size + 3.4, size + 2.6], rimmed); f([x, y, size + 1, size + 0.4], "#170d0a"); f([x, y, size * 0.95, size * 0.9], "#efe4dc"); const ball = sub(e), b = into(ball);
        b([x, y, size * 0.86], iris); b([x, y + size * 0.22, size * 0.72, size * 0.6], "#fff", { opacity: 0.12 }); b([x, y, size * pupil], "#0b0605"); b([x - size * 0.28, y - size * 0.34, size * 0.27], "#fff"); b([x + size * 0.32, y + size * 0.32, size * 0.12], "#fff", { opacity: 0.8 });
        return (dx, dy, shut) => { ball.setAttribute("transform", `translate(${dx * size * 0.2} ${dy * size * 0.14})`); e.setAttribute("transform", `translate(0 ${y * (1 - shut)}) scale(1 ${shut})`); };
      };
      const muzzle = (g, nose, shine, lip) => {      // a grumpy face at rest, a smile and a tongue once there is a treat
        const h = into(g), l = pen(g), jaw = h("M0 0", "#5e1f22"), tongue = h("M0 0", "#f0808f"), crease = l("M0 0", "#c95a6c", 1.4), mouth = l("M0 0", lip, 3);
        h("M-15 9C-16 -1 16 -1 15 9C14 17 6 21 0 21C-6 21 -14 17 -15 9Z", nose); h("M-11 11A3.4 2.8 0 1 0 -4 12A3.4 2.8 0 1 0 -11 11ZM4 12A3.4 2.8 0 1 0 11 11A3.4 2.8 0 1 0 4 12Z", "#120a08"); h("M-9 4C-4 1 4 1 8 4C3 6 -4 6 -9 4Z", shine);
        return (L, j) => {
          mouth.setAttribute("d", `M-22 ${39 - 15 * j}C-17 ${30 + 5 * j} -6 ${28 + 7 * j} 0 ${28 - j}C6 ${28 + 7 * j} 17 ${30 + 5 * j} 22 ${39 - 15 * j}M0 19V28`);
          jaw.setAttribute("d", `M-13 ${31 - j}C-10 ${31 + 13 * j} 10 ${31 + 13 * j} 13 ${31 - j}C7 ${31 + 2 * j} 3 30 0 28C-3 30 -7 ${31 + 2 * j} -13 ${31 - j}Z`); for (const e of [jaw, tongue, crease]) e.setAttribute("opacity", j > 0.2 ? 1 : 0);
          tongue.setAttribute("d", `M-6 33C-3 34 3 34 6 33V${36 + L}A6 6 0 0 1 -6 ${36 + L}Z`); crease.setAttribute("d", `M0 35V${36 + L * 0.7}`);
        };
      };
      const pup = (speed, paint) => {
        const trail = add("path", { "stroke-width": 3, opacity: 0.45, "stroke-dasharray": "2 9" }); trails.append(trail);
        const body = add("g"), shade = into(body)([0, 143, 58, 7], "#000", { opacity: 0.35 }), tail = sub(body), trunk = sub(body), legs = [sub(body), sub(body)], head = sub(body), ears = [sub(head), sub(head)], skull = sub(head);
        const heart = into(body)(HEART, "#f0647c", { opacity: 0 });
        return { speed, trail, body, shade, tail, legs, head, ears, heart, track: [], at: [0, 0], hop: 0, joy: 0, wink: 1 + 3 * r(), ...paint({ tail, trunk, legs, ears, skull }) };
      };

      /* Tan and white, one ear flopped out sideways, a white stripe and a red vest. */
      const cream = pup(235, ({ tail, trunk, legs, ears, skull }) => {
        const TAN = ["#e2b98f", "#cb9c6c", "#ad7c50"], WHITE = ["#ffffff", "#f6efe6", "#e3d6c7"], PINK = "#dba292";
        fluffy(tail)("M44 112C66 114 84 98 82 78C96 84 98 118 62 126C50 128 42 122 44 112Z", WHITE, 44, 112, 9); fluffy(trunk)("M30 66C58 62 70 86 64 114C62 126 42 128 32 122Z", TAN, 34, 80);
        fluffy(trunk)("M-31 26C-46 50 -46 86 -38 118C-20 128 20 128 38 118C48 86 46 50 31 26Z", WHITE, 0, 20);
        const v = into(trunk); v("M-40 52C-47 74 -45 94 -39 107C-14 116 16 116 40 107C46 94 47 74 41 52C22 77 -20 77 -40 52Z", "#c4364f"); pen(trunk)("M-40 53C-20 78 22 78 41 53M-39 107C-14 116 16 116 40 107", "#1a1213", 4.5); fluffy(trunk)("M-36 36C-34 58 -18 74 0 74C18 74 36 58 36 36C16 48 -16 48 -36 36Z", WHITE, 0, 26, 9);
        legs.forEach((g, i) => { const m = i ? 1 : -1; fluffy(g)(`M${8 * m} 104C${10 * m} 118 ${8 * m} 128 ${8 * m} 136C${8 * m} 145 ${37 * m} 145 ${37 * m} 136C${35 * m} 128 ${35 * m} 118 ${33 * m} 102Z`, WHITE, 20 * m, 90, 5); pen(g)(`M${18 * m} 135V141M${27 * m} 135V141`, "#b9a798", 1.8); });
        fluffy(ears[0])("M-34 -43C-50 -56 -80 -58 -96 -46C-106 -38 -100 -26 -90 -21C-80 -16 -76 -5 -66 -2C-58 1 -46 0 -40 -8Z", TAN, -36, -26, 8); into(ears[0])("M-48 -36C-60 -46 -79 -47 -87 -39C-88 -33 -80 -29 -75 -22C-69 -13 -61 -10 -50 -15Z", PINK);
        fluffy(ears[1])("M28 -48C44 -70 66 -88 82 -88C92 -72 82 -28 45 -6Z", TAN, 34, -24, 8); into(ears[1])("M44 -42C54 -58 66 -72 76 -75C80 -60 70 -32 51 -19Z", PINK);
        fluffy(skull)("M-54 -14C-58 -54 -32 -74 0 -74C32 -74 58 -54 54 -14C54 6 45 18 33 28C26 42 13 48 0 48C-13 48 -26 42 -33 28C-45 18 -54 6 -54 -14Z", TAN, 0, -4);
        fluffy(skull)("M-40 20C-36 24 -32 28 -29 32C-22 44 -12 49 0 49C12 49 22 44 29 32C32 28 36 24 40 20C36 8 22 6 14 -6C10 -12 8 -14 3 -18C6 -34 10 -56 13 -73C6 -76 -4 -76 -10 -73C-7 -56 -5 -34 -3 -18C-8 -14 -10 -12 -14 -6C-22 6 -36 8 -40 20Z", WHITE, 0, -8);
        const h = into(skull); h([-37, 15, 9, 5], "#f2a59a", { opacity: 0.45 }); h([37, 15, 9, 5], "#f2a59a", { opacity: 0.45 });
        const look = [eye(skull, -30, -9, 13.5, "#2c1710", 0.62, "#7a5038"), eye(skull, 30, -9, 13.5, "#2c1710", 0.62, "#7a5038")]; pen(skull)("M-41 -26C-35 -31 -26 -30 -20 -24M41 -26C35 -31 26 -30 20 -24", "#9a6a44", 2.4);
        return { look, lick: muzzle(skull, "#17100f", "#6f625e", "#2b1714") };
      });

      /* Chocolate and tan, tall ears, tan eyebrows and a pale muzzle. */
      const choc = pup(196, ({ tail, trunk, legs, ears, skull }) => {
        const COAT = ["#5e4034", "#432c23", "#301e18"], TAN = ["#dc9a62", "#bf7941", "#9c5e30"], GREY = ["#f3e4da", "#cfb0a4", "#a98579"], PINK = "#c79a92", BROW = ["#f3c79c", "#e2a672", "#c98850"];
        fluffy(tail)("M44 114C62 118 80 104 82 86C94 94 92 122 62 128C50 130 42 124 44 114Z", COAT, 44, 114, 8); fluffy(trunk)("M32 62C60 60 70 86 64 116C60 126 42 126 32 122Z", COAT, 34, 80);
        fluffy(trunk)("M-32 24C-50 52 -50 86 -40 118C-20 128 20 128 40 118C50 86 50 52 32 24Z", COAT, 0, 14); fluffy(trunk)("M-40 82C-30 90 -14 92 -4 100C-14 106 -32 106 -40 98Z", TAN, -10, 80, 5); fluffy(trunk)("M40 82C30 90 14 92 4 100C14 106 32 106 40 98Z", TAN, 10, 80, 5); fluffy(trunk)("M-24 40C-22 62 -12 66 0 68C12 66 22 58 24 40C12 50 -12 50 -24 40Z", TAN, 0, 30);
        legs.forEach((g, i) => { const m = i ? 1 : -1; fluffy(g)(`M${8 * m} 102C${10 * m} 118 ${8 * m} 128 ${8 * m} 136C${8 * m} 145 ${37 * m} 145 ${37 * m} 136C${35 * m} 128 ${35 * m} 118 ${34 * m} 100Z`, TAN, 20 * m, 90, 5); fluffy(g)(`M${23 * m} 100C${25 * m} 112 ${27 * m} 122 ${33 * m} 130C${37 * m} 120 ${36 * m} 108 ${34 * m} 98Z`, COAT, 26 * m, 94, 5); pen(g)(`M${18 * m} 135V141M${27 * m} 135V141`, "#4a2a1c", 1.8); });
        fluffy(ears[0])("M-22 -58C-34 -80 -52 -102 -68 -108C-76 -84 -70 -36 -46 -8Z", COAT, -34, -26, 8); into(ears[0])("M-34 -54C-42 -74 -52 -87 -62 -94C-66 -74 -60 -42 -47 -24Z", PINK);
        fluffy(ears[1])("M26 -56C48 -74 80 -84 100 -80C99 -54 78 -18 46 -2Z", COAT, 34, -26, 8); into(ears[1])("M43 -47C58 -62 76 -70 90 -71C87 -52 70 -30 53 -17Z", PINK);
        fluffy(skull)("M-53 -13C-56 -50 -32 -71 0 -71C32 -71 56 -50 53 -13C53 8 44 20 33 29C26 43 13 48 0 48C-13 48 -26 43 -33 29C-44 20 -53 8 -53 -13Z", COAT, 0, -4);
        fluffy(skull)("M-50 6C-42 8 -34 14 -32 28C-42 22 -48 14 -50 6Z", TAN, -30, -4, 5); fluffy(skull)("M50 6C42 8 34 14 32 28C42 22 48 14 50 6Z", TAN, 30, -4, 5);
        fluffy(skull)("M-33 24C-34 10 -18 0 0 0C18 0 34 10 33 24C26 42 13 48 0 48C-13 48 -26 42 -33 24Z", GREY, 0, 6, 6); fluffy(skull)("M-34 -36C-33 -46 -17 -46 -15 -35C-15 -28 -21 -27 -25 -29C-30 -30 -34 -30 -34 -36Z", BROW, -23, -28, 5); fluffy(skull)("M34 -36C33 -46 17 -46 15 -35C15 -28 21 -27 25 -29C30 -30 34 -30 34 -36Z", BROW, 23, -28, 5);
        const look = [eye(skull, -30, -9, 14, "#8f6434", 0.46, "#8b5a52"), eye(skull, 30, -9, 14, "#8f6434", 0.46, "#8b5a52")];
        return { look, lick: muzzle(skull, "#5b3730", "#9c7268", "#3a201b") };
      });

      const pack = [choc, cream]; let turn = 2.2, half = 0, k = 1, crowded = false, time = 0, meal = null, patience = 0, spot = null, pop = 1;
      const KNOB = "M-13 -5A8 8 0 1 0 -23 -1A8 8 0 1 0 -13 7", BITES = [treat.getAttribute("d"), KNOB + "L9 7L12 4L7 2L11 -2L8 -5Z", KNOB + "L-1 7L2 4L-3 1L1 -2L-2 -5Z", KNOB + "L-10 5L-7 2L-11 0L-9 -5Z"], CHEW = 2.8, GLOW = 1.9;
      const bits = range(0, 21, 21).map(n => { const e = add("path", n < 12 ? { d: "M-3 -2L2 -3L4 1L0 4L-4 2Z", fill: "#fff", stroke: "none", opacity: 0 } : { d: HEART, fill: n % 2 ? "#f0647c" : "#ff9ab0", stroke: "none", opacity: 0 }); return { e, love: n >= 12, age: 9, x: 0, y: 0, vx: 0, vy: 0 }; });
      const throwBit = (love, x, y) => { const b = bits.filter(b => b.love === love).reduce((a, c) => a.age > c.age ? a : c); Object.assign(b, { age: 0, x, y, vx: (r() - 0.5) * (love ? 170 : 220) * k, vy: -(love ? 90 + 90 * r() : 40 + 110 * r()) * k }); };
      const run = (g, dt) => {
        const aim = [clamp(g[0], -half + 60 * k, half - 60 * k), clamp(g[1], -230 + 112 * k, 224 - 146 * k)];
        let nearest = null, least = Infinity;
        for (const d of pack) {
          if (meal && meal.d === d) { d.going = false; d.hop = 0; d.joy = 1; continue; }
          const dx = aim[0] - d.at[0], dy = aim[1] - d.at[1], far = Math.hypot(dx, dy) || 1, stop = 112 * k, go = crowded && far < stop * 1.8 ? 0 : Math.min(Math.max(0, far - stop), d.speed * dt * clamp((far - stop) / 40, 0, 1));
          d.at[0] += dx / far * go; d.at[1] += dy / far * go; d.going = go / Math.max(dt, 0.001) > 25; d.hop = d.going ? d.hop + go / 20 : 0; d.joy = clamp(d.joy + (far < stop * 1.9 && !meal ? dt : -2 * dt), 0, 1); if (far < stop * 1.5 && far < least) { least = far; nearest = d; }
          if (go > 0.05) d.track.push([...d.at]); if (d.track.length > 200) d.track.shift();
        }
        patience = nearest && !meal && pop === 1 ? patience + dt : 0; if (patience > 0.9 && spot) { meal = { d: nearest, t: 0, from: [...spot], bite: 0 }; patience = 0; }
        const dx = cream.at[0] - choc.at[0], dy = cream.at[1] - choc.at[1], gap = Math.hypot(dx, dy * 0.7), need = 165 * k;      // personal space
        crowded = gap < need * 1.08;
        if (gap < need) { const push = Math.min((need - gap) * 0.5, 170 * dt), way = dx < 0 ? -1 : 1; cream.at[0] = clamp(cream.at[0] + way * push, -half + 60 * k, half - 60 * k); choc.at[0] = clamp(choc.at[0] - way * push, -half + 60 * k, half - 60 * k); }
      };
      const idle = () => [Math.cos(turn) * Math.min(half * 0.62, 450), Math.sin(turn) * 150 - 10];
      return { home: () => [0, 0], draw(s, x, y, dt, active) {
        if (half !== s.half) {
          half = s.half; k = half > 420 ? 1.05 : 0.66; turn = 2.2; pack.forEach((d, i) => { d.at = [i ? 60 : -140, 0]; d.track = []; }); groom();
          for (let i = 0; i < 480; i++) { turn += 0.013; run(idle(), 1 / 60); }
        }
        time += dt; if (active) spot = [s.gx, s.gy]; else if (!s.touch) spot = null;      // on a phone the treat stays where it was dropped
        if (!spot && !meal && !still.matches) turn += dt * 0.78;
        let g = spot || idle(); const hold = [...g];
        if (meal) {
          const d = meal.d, mouth = [d.at[0], d.at[1] + 37 * k], glow = meal.t > CHEW; meal.t += dt; const u = clamp(meal.t / 0.22, 0, 1), bite = clamp(Math.floor((meal.t - 0.3) / 0.62), 0, 4); g = mouth;
          if (bite > meal.bite) { meal.bite = bite; for (let n = 0; n < 5; n++) throwBit(false, mouth[0] + 16 * k, mouth[1]); if (bite === 4) for (let n = 0; n < 9; n++) throwBit(true, d.at[0] + (r() - 0.5) * 70 * k, d.at[1] - 60 * k); }
          treat.setAttribute("d", BITES[Math.min(3, bite)]); treat.setAttribute("opacity", bite < 4 ? 1 : 0); treat.setAttribute("transform", `translate(${meal.from[0] + (mouth[0] - meal.from[0]) * u} ${meal.from[1] + (mouth[1] - meal.from[1]) * u + (glow ? 0 : 3 * Math.sin(time * 20))}) rotate(${-24 * (1 - u) + 5 * Math.sin(time * 20)}) scale(${1 + (k * 1.15 - 1) * u})`);
          if (meal.t > CHEW + GLOW) { meal = null; pop = 0; if (!active) spot = null; g = spot || idle(); }
        }
        if (!meal) { pop = Math.min(1, pop + dt / 0.35); const big = pop < 1 ? 1.25 * Math.sin(pop * 2.2) : 1; treat.setAttribute("d", BITES[0]); treat.setAttribute("opacity", 1); treat.setAttribute("transform", `translate(${hold[0]} ${hold[1]}) rotate(-24) scale(${big})`); }
        if (dt && !still.matches) run(g, dt);
        for (const b of bits) { b.age += dt; const live = b.age < (b.love ? 1.5 : 0.7); b.e.setAttribute("opacity", live ? Math.min(1, 3 * (1 - b.age / (b.love ? 1.5 : 0.7))) : 0); if (!live) continue; b.vy += (b.love ? -20 : 620) * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.e.setAttribute("transform", `translate(${b.x.toFixed(1)} ${b.y.toFixed(1)}) rotate(${(b.love ? 10 * Math.sin(b.age * 6) : 300 * b.age).toFixed(0)}) scale(${k * (b.love ? 0.75 : 1)})`); }
        pack.forEach((d, i) => {
          const dx = g[0] - d.at[0], dy = g[1] - d.at[1], far = Math.hypot(dx, dy) || 1, m = Math.min(1, far / 60), step = Math.sin(d.hop), eats = meal && meal.d === d, full = eats && meal.t > CHEW, up = full ? 2.6 * Math.abs(Math.sin((meal.t - CHEW) * 7)) : Math.abs(step), glad = d.joy > 0.55;
          d.wink -= dt; if (d.wink < -0.14) d.wink = 1.6 + 3 * r();
          d.trail.setAttribute("d", d.track.length > 1 ? line(d.track) : "");
          d.body.setAttribute("transform", `translate(${d.at[0]} ${d.at[1] - up * 11 * k}) scale(${k * (1 - 0.03 * Math.min(1, up))} ${k * (1 + 0.04 * Math.min(1, up))})`); d.shade.setAttribute("transform", `translate(0 ${up * 11})`);
          d.legs.forEach((l, n) => l.setAttribute("transform", `translate(0 ${d.going ? -9 * Math.max(0, n ? step : -step) : 0})`));
          d.tail.setAttribute("transform", `rotate(${still.matches ? 0 : (glad ? 17 : 8) * Math.sin(time * (glad ? 19 : 9) + i)} 44 116)`);
          d.head.setAttribute("transform", `rotate(${clamp(dx / 30, -9, 9) + (glad ? 7 * Math.sin(time * 1.9 + i * 2) : 0)} 0 34)`);
          d.ears.forEach((e, n) => e.setAttribute("transform", `rotate(${(n ? 1 : -1) * (d.going ? 9 * up : glad ? 3 * Math.sin(time * 5 + n) : 0)} ${n ? 40 : -40} -22)`));
          d.look.forEach(f => f(dx / far * m, dy / far * m, eats && !full ? 0.45 : d.wink < 0 ? 0.08 : 1)); d.lick(8 + 3 * Math.sin(time * 13 + i), eats && !full ? 0.5 + 0.5 * Math.sin(time * 20) : clamp((d.joy - 0.35) * 2.5, 0, 1));
          const u = (time * 0.55 + i * 0.5) % 1; d.heart.setAttribute("opacity", glad && !eats && !still.matches ? Math.min(1, 3 * (1 - u), 6 * u) : 0); d.heart.setAttribute("transform", `translate(${(i ? 34 : -34) + 7 * Math.sin(u * 7)} ${-84 - 46 * u}) scale(${0.5 + 0.4 * u})`);
        });
        const front = cream.at[1] >= choc.at[1] ? cream : choc;
        if (treat.previousSibling !== front.body) treat.before(front === cream ? choc.body : cream.body, front.body);
        return !still.matches;
      } };
    },

    /* k-means as a game: people walk to the nearest van, and the score is the root mean square walk, which is what k-means brings down.
       Pressing the button runs the two steps in turn from wherever the vans were left. */
    vans(add, box, wake) {
      const HUES = ["#ff7a59", "#ffd166", "#6fd08c", "#5ab1ff", "#c792ff", "#ff8fc7", "#4fd6c9", "#d9e36a", "#f2a65a", "#9fb4ff"], MOST = 10, PACE = 26;
      const walks = HUES.map(c => add("path", { stroke: c, "stroke-width": 1.5, opacity: 0.5 })), bodies = HUES.map(c => add("path", { stroke: c, "stroke-width": 6.5 })), heads = HUES.map(() => add("path", { stroke: "#f3d9c4", "stroke-width": 7 }));
      const cars = HUES.map(c => {
        const g = add("g"), put = (tag, a) => g.append(add(tag, a)); put("path", { d: "M-27 -17H9V-10H18L28 2V14H-27Z", fill: c, stroke: "#111", "stroke-width": 3 }); put("path", { d: "M11 -5H17L23 2H11Z", fill: "#111", stroke: "none" }); put("path", { d: "M-21 -9H3V1H-21Z", fill: "#111", stroke: "none" });
        put("path", { d: "M-24 -17H6L3 -9H-21Z", fill: "#fff", stroke: "#111", "stroke-width": 2 }); put("path", { d: "M-9 -7V0M-12 -6H-6M-11.5 -3H-6.5", stroke: "#fff", "stroke-width": 2.2 }); for (const x of [-15, 15]) put("circle", { cx: x, cy: 14, r: 6, fill: "#fff", stroke: "#111", "stroke-width": 3 }); return g;
      });
      const OVER = "stroke:#111;stroke-width:9px;paint-order:stroke;", score = add("text", { "text-anchor": "middle", y: -196, style: OVER }), step = add("text", { "text-anchor": "middle", y: 212, style: OVER });
      const svg = score.ownerSVGElement, slider = box.querySelector("input"), shown = box.querySelector("output"), button = box.querySelector("button");
      const CHAT = ["Chilli or garlic, boss?", "Salad? On a kebab?", "Mind the chilli sauce!", "Is this a bus lane?", "Satnav says the middle", "Who ordered 40 doners?", "Extra napkins on board", "No, we don’t do sushi", "It’s 3am somewhere", "Follow the drunk people", "That’s my corner, mate", "The meat is not strapped in", "Out the way, he’s hungry", "Best kebab in this cluster"];
      const talk = [0, 1].map(() => { const g = add("g", { opacity: 0 }), back = add("path", { fill: "#fff", stroke: "#111", "stroke-width": 2.5 }), words = add("text", { "text-anchor": "middle", style: "fill:#111;stroke:none;font-weight:700" }); g.append(back, words); return { g, back, words, van: -1, left: 0, w: 0 }; });
      let said = [], pause = 0;
      const hush = () => talk.forEach(b => { b.left = 0; b.g.setAttribute("opacity", 0); });
      // a bubble sits above its van, or below if the van is near the top, and never leaves the picture
      const spot = (v, w, z) => { const under = v[1] < -95; return { x: clamp(v[0], w / 2 + 8 - half, half - w / 2 - 8), y: v[1] + (under ? 46 : -50) * z, under }; };
      const chat = (dt, z) => {
        pause -= dt;
        for (const b of talk) if (b.left > 0) b.left -= dt;
        if (solving && solving.move && pause <= 0) {
          const free = talk.slice(0, half > 420 ? 2 : 1).find(b => b.left <= 0), far = i => Math.hypot(solving.to[i][0] - solving.from[i][0], solving.to[i][1] - solving.from[i][1]);
          if (free) {
            if (said.length >= CHAT.length) said = [];
            const fresh = CHAT.filter(c => !said.includes(c)), line_ = fresh[Math.floor(Math.random() * fresh.length)], w = line_.length * 9.4 * z + 22, other = talk.find(b => b.left > 0);
            const who = vans.map((_, i) => i).filter(i => { if (far(i) < 1) return false; if (!other) return true; if (other.van === i || !vans[other.van]) return false; const a = spot(solving.to[i], w, z), c = spot(solving.to[other.van], other.w, z); return Math.abs(a.x - c.x) > (w + other.w) / 2 + 8 || Math.abs(a.y - c.y) > 40; }).sort((a, b) => far(b) - far(a))[0];
            if (who !== undefined) { said.push(line_); free.van = who; free.left = 1.9; free.w = w; free.words.textContent = line_; pause = 0.7; }
          }
        }
        for (const b of talk) {
          const v = vans[b.van], on = b.left > 0 && v; b.g.setAttribute("opacity", on ? Math.min(1, b.left * 5, (1.9 - b.left) * 8 + 0.2) : 0); if (!on) continue;
          const { x, y, under } = spot(v, b.w, z), l = x - b.w / 2, r = x + b.w / 2, h = 15 * z, tip = clamp(v[0], l + 14, r - 14), nib = under ? `M${l} ${y - h}H${tip - 7}L${tip} ${y - h - 9}L${tip + 7} ${y - h}H${r}V${y + h}H${l}Z` : `M${l} ${y - h}H${r}V${y + h}H${tip + 7}L${tip} ${y + h + 9}L${tip - 7} ${y + h}H${l}Z`;
          b.back.setAttribute("d", nib); b.words.setAttribute("x", x); b.words.setAttribute("y", y + 6 * z); b.words.style.fontSize = `${17 * z}px`;
        }
        return talk.some(b => b.left > 0);
      };
      let half = 0, people = [], vans = [], of = [], held = -1, solving = null, yours = 0, verdict = "", big = 1;
      const nearest = p => { let b = 0; vans.forEach((c, i) => { if (Math.hypot(p[0] - c[0], p[1] - c[1]) < Math.hypot(p[0] - vans[b][0], p[1] - vans[b][1])) b = i; }); return b; };
      const cost = () => Math.sqrt(people.reduce((n, p) => { const c = vans[nearest(p)]; return n + (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2; }, 0) / people.length) / PACE;
      const park = k => { while (vans.length > k) vans.pop(); while (vans.length < k) { const i = vans.length, wide = half > 420; vans.push(wide ? [-half + 150 + (i % 5) * 74, 150 - Math.floor(i / 5) * 52] : [-half + 36 + (i % 5) * 66, 180 - Math.floor(i / 5) * 46]); } };
      const stop = () => { hush(); solving = null; verdict = ""; button.textContent = "Run k-means"; };
      slider.addEventListener("input", () => { stop(); park(+slider.value); shown.textContent = slider.value; wake(); }); slider.addEventListener("keydown", e => e.stopPropagation());
      button.addEventListener("click", () => {
        if (verdict) { stop(); vans = []; park(+slider.value); }
        else if (!solving) { yours = cost(); solving = { t: 0, move: false, rounds: 0 }; button.textContent = "Running…"; }
        wake();
      });
      const where = e => { const q = svg.getBoundingClientRect(); return [((e.clientX - q.left) / q.width * 2 - 1) * half, ((e.clientY - q.top) / q.height * 2 - 1) * H]; };
      svg.addEventListener("pointerdown", e => { if (solving) return; const p = where(e); let b = 0; vans.forEach((c, i) => { if (Math.hypot(p[0] - c[0], p[1] - c[1]) < Math.hypot(p[0] - vans[b][0], p[1] - vans[b][1])) b = i; }); if (Math.hypot(p[0] - vans[b][0], p[1] - vans[b][1]) > 60) return; held = b; stop(); svg.setPointerCapture(e.pointerId); wake(); });
      svg.addEventListener("pointermove", e => { if (held < 0) return; const p = where(e); vans[held] = [clamp(p[0], 28 - half, half - 28), clamp(p[1], -205, 205)]; wake(); });
      for (const t of ["pointerup", "pointercancel"]) svg.addEventListener(t, () => { held = -1; wake(); });
      return { home: () => [0, 0], draw(s, x, y, dt) {
        if (half !== s.half) {
          half = s.half; const wide = half > 420, r = random(23), w = wide ? half - 110 : half - 16, many = wide ? 190 : 90; big = wide ? 1 : 0.8;
          const towns = wide ? [[-0.72, -80, 48], [-0.28, 60, 55], [0.12, -110, 42], [0.42, 70, 60], [0.82, -50, 50], [0.86, 130, 34]] : [[-0.6, -120, 28], [0.55, -90, 32], [0.05, 10, 30], [-0.6, 80, 26], [0.6, 110, 30]];
          people = Array.from({ length: many }, () => { const t = r() < 0.12 ? [r() * 2 - 1, r() * 340 - 170, 10] : towns[Math.floor(r() * towns.length)]; return [clamp(t[0] * w + normal(r) * t[2], -w, w), clamp(t[1] + normal(r) * t[2] * 0.8, -168, 178)]; });
          stop(); vans = []; park(+slider.value); shown.textContent = slider.value;
        }
        if (!solving) of = people.map(nearest);
        else {
          if (!solving.move && !solving.t) of = people.map(nearest);
          solving.t += still.matches ? 1 : dt;
          if (!solving.move && solving.t > (solving.rounds < 3 ? 0.75 : 0.25)) {
            const sum = vans.map(() => [0, 0, 0]); people.forEach((p, i) => { const q = sum[of[i]]; q[0] += p[0]; q[1] += p[1]; q[2]++; });
            solving.from = vans.map(v => [...v]); solving.to = sum.map((q, i) => q[2] ? [q[0] / q[2], q[1] / q[2]] : [...vans[i]]); solving.move = true; solving.t = 0; solving.far = Math.max(...solving.to.map((q, i) => Math.hypot(q[0] - vans[i][0], q[1] - vans[i][1])));
          } else if (solving.move) {
            const u = Math.min(1, solving.t / (solving.rounds < 3 ? 1 : 0.4)), e = u * u * (3 - 2 * u); vans = solving.from.map((v, i) => [v[0] + (solving.to[i][0] - v[0]) * e, v[1] + (solving.to[i][1] - v[1]) * e]);
            if (u === 1) { solving.move = false; solving.t = 0; solving.rounds++; if (solving.far < 1) { solving = null; const now = cost(), off = (yours / now - 1) * 100; button.textContent = "Start again"; verdict = off < 3 ? "You nailed it. k-means couldn’t do better." : off < 15 ? "So close. k-means only just beat you." : `k-means cut the walk by ${Math.round(100 - 100 * now / yours)}%.`; } }
          }
        }
        const by = vans.map(() => []); people.forEach((p, i) => by[of[i]].push(p));
        HUES.forEach((_, i) => {
          const mine = by[i] || []; walks[i].setAttribute("d", mine.map(p => line([p, vans[i]])).join("")); bodies[i].setAttribute("d", mine.map(p => `M${p[0].toFixed(1)} ${(p[1] - 3).toFixed(1)}v6`).join("")); heads[i].setAttribute("d", dots(mine.map(p => [p[0], p[1] - 9])));
          cars[i].setAttribute("opacity", i < vans.length ? 1 : 0); if (vans[i]) cars[i].setAttribute("transform", `translate(${vans[i][0].toFixed(1)} ${vans[i][1].toFixed(1)}) scale(${big * (held === i ? 1.25 : 1.1)})`);
        });
        const small = half > 420 ? 1 : 0.68, t = solving || verdict ? `your walk ${yours.toFixed(1)} min, k-means ${cost().toFixed(1)} min` : `typical walk ${cost().toFixed(1)} min`;
        score.textContent = t; score.setAttribute("style", OVER + `font-size:${28 * small}px`); step.setAttribute("style", OVER + `font-size:${25 * small}px`);
        step.textContent = verdict || (solving ? solving.move ? "2. each van drives to the middle of its crowd" : "1. everyone picks their nearest van" : "");
        const chatting = !still.matches && chat(dt, half > 420 ? 1 : 0.86);
        return !!solving || chatting;
      } };
    },

    /* Tones as pitch curves on the usual five-level scale. The drawn line is compared with every tone and the closest one in each language lights up.
       The button plays the drawn line as pitch, from 120 Hz at the bottom to 240 Hz at the top. It is written out as a small sound file,
       because phones mute Web Audio when they are on silent. */
    tones(add, box, wake) {
      const SETS = [
        ["Mandarin “ma”", [["媽", "mother", 5, 5], ["麻", "hemp", 3, 5], ["馬", "horse", 2, 1, 4], ["罵", "scold", 5, 1]]],
        ["Cantonese “si”", [["詩", "poem", 5, 5], ["史", "history", 2, 5], ["試", "try", 3, 3], ["時", "time", 2, 1], ["市", "market", 2, 3], ["事", "matter", 2, 2]]]
      ];
      const levels = add("path", { "stroke-width": 1.4, opacity: 0.45 }), ink = add("path", { "stroke-width": 8 }), pen = add("path", { "stroke-width": 20 });
      const say = (t, anchor = "start") => { const e = add("text", { "text-anchor": anchor }); e.textContent = t; return e; };
      const high = say("high"), low = say("low"), hint = say("draw a tone here", "middle");
      const rows = SETS.map(([name, words]) => ({ name: say(name), sound: say(""), cells: words.map(([char, means, ...path]) => ({ path, back: add("rect", { stroke: "none", fill: "#fff" }), curve: add("path", { "stroke-width": 3 }), char: say(char, "middle"), means: say(means, "middle") })) }));
      const at = (path, t) => { const k = clamp(t, 0, 1) * (path.length - 1), i = Math.min(path.length - 2, Math.floor(k)); return path[i] + (path[i + 1] - path[i]) * (k - i); };
      const TIMES = range(0, 1, 12), DEMO = [[2, 1, 4], [5, 1], [2, 5], [5, 5]];
      let trace = [], drawing = false, touched = false, time = 0, area, size;
      const inside = () => [clamp(size.gx, area[0], area[1]), clamp(size.gy, area[2] - 14, area[3] + 14)];
      const follow = steps => {     // the trace as points at even steps along its width
        const far = [0]; for (let i = 1; i < trace.length; i++) far.push(far[i - 1] + Math.abs(trace[i][0] - trace[i - 1][0]) + 0.02 * Math.abs(trace[i][1] - trace[i - 1][1]));
        const end = far[far.length - 1]; let i = 0;
        return steps.map(t => { while (i < far.length - 2 && far[i + 1] < t * end) i++; const f = clamp((t * end - far[i]) / (far[i + 1] - far[i] || 1), 0, 1), a = trace[i], b = trace[i + 1]; return [a[0] + f * (b[0] - a[0]), a[1] + f * (b[1] - a[1])]; });
      };
      const level = p => 5 - 4 * (p[1] - area[2]) / (area[3] - area[2]), hertz = v => 120 * 2 ** ((clamp(v, 0.6, 5.4) - 1) / 4), LONG = 1;
      let sound = null, player, url;
      const play = () => {
        if (!area) return;
        if (!touched || trace.length < 2) { const p = DEMO[Math.floor(time / 3) % DEMO.length]; touched = true; trace = range(0, 1, 30).map(u => [area[0] + (area[1] - area[0]) * (0.14 + 0.72 * u), area[3] - (at(p, u) - 1) / 4 * (area[3] - area[2])]); }
        const path = follow(range(0, 1, 60)), RATE = 22050, count = RATE * LONG, wave = new Float32Array(count), pitch = path.map(p => hertz(level(p)));
        const loud = range(0, 4000, 400).map(f => 0.25 + 1.3 * Math.exp(-(((f - 760) / 200) ** 2)) + 0.9 * Math.exp(-(((f - 1180) / 200) ** 2)) + 0.4 * Math.exp(-(((f - 2500) / 300) ** 2)));      // roughly an "ah"
        let turn = 0, top = 0;
        for (let i = 0; i < count; i++) {
          const u = i / count * 60, j = Math.floor(u), f = pitch[j] + (pitch[j + 1] - pitch[j]) * (u - j); turn += 2 * Math.PI * f / RATE;
          let v = 0; for (let n = 1; n * f < 3900; n++) v += Math.sin(n * turn) / n * loud[Math.round(n * f / 10)];
          wave[i] = v * Math.min(1, i / RATE / 0.05, (count - i) / RATE / 0.12); top = Math.max(top, Math.abs(wave[i]));
        }
        const file = new DataView(new ArrayBuffer(44 + 2 * count)), put4 = (at, t) => [...t].forEach((c, i) => file.setUint8(at + i, c.charCodeAt(0)));
        put4(0, "RIFF"); file.setUint32(4, 36 + 2 * count, true); put4(8, "WAVEfmt "); file.setUint32(16, 16, true); file.setUint16(20, 1, true); file.setUint16(22, 1, true); file.setUint32(24, RATE, true); file.setUint32(28, 2 * RATE, true); file.setUint16(32, 2, true); file.setUint16(34, 16, true); put4(36, "data"); file.setUint32(40, 2 * count, true);
        wave.forEach((v, i) => file.setInt16(44 + 2 * i, 29000 * v / top, true));
        try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch { }
        player ||= new Audio(); player.pause(); if (url) URL.revokeObjectURL(url); player.src = url = URL.createObjectURL(new Blob([file], { type: "audio/wav" })); player.play().catch(() => { });
        sound = { path, t: 0 }; wake();
      };
      box.querySelector("button").addEventListener("click", play);
      const best = cells => {       // the closest tone, judged on both pitch and shape
        const mine = follow(TIMES).map(level);
        const mean = v => v.reduce((a, b) => a + b) / v.length, score = c => { const d = TIMES.map((t, k) => mine[k] - at(c.path, t)), m = mean(d); return mean(d.map(v => v * v)) + 1.5 * mean(d.map(v => (v - m) ** 2)); };
        return cells.reduce((a, b) => score(b) < score(a) ? b : a);
      };
      box.addEventListener("pointerdown", e => {
        const svg = e.target.closest("svg"); if (!svg || e.button) return;
        if (size.gx < area[0] - 30 || size.gx > area[1] + 30 || size.gy < area[2] - 30 || size.gy > area[3] + 30) return;
        svg.setPointerCapture(e.pointerId); touched = drawing = true; sound = null; trace = [inside()]; wake();
      });
      box.addEventListener("pointermove", () => { if (!drawing) return; const p = inside(), q = trace[trace.length - 1]; if (Math.hypot(p[0] - q[0], p[1] - q[1]) > 3) trace.push(p); wake(); });
      for (const t of ["pointerup", "pointercancel"]) box.addEventListener(t, () => { drawing = false; });
      return { home: () => [0, 0], draw(s, x, y, dt) {
        const wide = s.half > 420, cell = wide ? Math.min(86, (2 * s.half - 270) * 0.55 / 6) : (2 * s.half - 106) / 6, side = wide ? 125 : 12;
        const next = wide ? [-s.half + side + 48, s.half - side - 6 * cell - 45, -140, 140] : [-s.half + 58, s.half - 14, -208, 36];
        if (area && next.some((v, i) => v !== area[i])) { trace = []; time = 0; }
        area = next; size = s;
        const [l, rt, t, b] = area, Y = v => b - (v - 1) / 4 * (b - t);
        let demo = !touched && !still.matches;
        if (!touched) {             // until someone draws, show a few tones being drawn
          time += dt; const turn = still.matches ? 0 : Math.floor(time / 3) % DEMO.length, done = still.matches ? 1 : clamp((time % 3) / 1.3, 0, 1);
          trace = range(0, done, 30).map(u => [l + (rt - l) * (0.14 + 0.72 * u), Y(at(DEMO[turn], u))]);
        }
        const long = trace.length > 1 && Math.hypot(Math.max(...trace.map(p => p[0])) - Math.min(...trace.map(p => p[0])), Math.max(...trace.map(p => p[1])) - Math.min(...trace.map(p => p[1]))) > 40;
        levels.setAttribute("d", range(1, 5, 4).map(v => line([[l, Y(v)], [rt, Y(v)]])).join(""));
        ink.setAttribute("d", trace.length > 1 ? line(trace) : "M0 0"); if (sound) { sound.t += dt; if (sound.t >= LONG) sound = null; }
        const head = sound ? sound.path[Math.min(60, Math.floor(sound.t / LONG * 60))] : trace[trace.length - 1];
        pen.setAttribute("d", trace.length ? dots([head]) : "M0 0"); hint.textContent = sound ? `${Math.round(hertz(level(head)))} Hz` : "draw a tone here";
        ink.setAttribute("opacity", trace.length > 1 ? 1 : 0); pen.setAttribute("opacity", trace.length ? 1 : 0);
        const put = (e, px, py, font, fill = "#fff") => { e.setAttribute("x", px); e.setAttribute("y", py); e.setAttribute("style", `font-size:${font}px;fill:${fill}`); };
        put(high, l - 48, Y(5) + 6, 18); put(low, l - 48, Y(1) + 6, 18); put(hint, (l + rt) / 2, wide ? b + 42 : b + 24, 18);
        rows.forEach((row, n) => {
          const left = wide ? s.half - side - 6 * cell : -s.half + side + 88, top = wide ? -190 + n * 200 : 68 + n * 80, tall = wide ? 142 : 78, win = long && best(row.cells);
          const [lang, word] = SETS[n][0].split(" "); row.name.textContent = wide ? SETS[n][0] : lang; row.sound.textContent = wide ? "" : word; put(row.name, wide ? left : -s.half + side, wide ? top : top + 38, wide ? 22 : 16.5); put(row.sound, -s.half + side, top + 58, 16.5);
          row.cells.forEach((c, i) => {
            const cx = left + (i + 0.5) * cell, on = c === win, fill = on ? "#111" : "#fff", w = cell * 0.27, mid = top + (wide ? 38 : 21), h = wide ? 7 : 4;
            c.back.setAttribute("x", cx - cell / 2 + 2); c.back.setAttribute("y", top + (wide ? 12 : 6)); c.back.setAttribute("width", cell - 4); c.back.setAttribute("height", tall - 8); c.back.setAttribute("opacity", on ? 1 : 0);
            c.curve.setAttribute("d", line(c.path.map((v, k) => [cx - w + 2 * w * k / (c.path.length - 1), mid - (v - 3) * h]))); c.curve.setAttribute("stroke", fill);
            put(c.char, cx, top + (wide ? 100 : 53), wide ? Math.min(42, cell * 0.55) : 21, fill); put(c.means, cx, top + (wide ? 129 : 71), wide ? Math.min(17, cell * 0.235) : 14.5, fill);
          });
        });
        return demo || !!sound;
      } };
    },

    /* Buses as a small traffic simulation. The nearest stop comes from a k-d tree: the map is cut into boxes, and any box further
       away than the best stop so far is skipped. The arrival board runs the same simulation forward, once with the trouble and once without. */
    stops(add, box, wake) {
      const OVER = "stroke:#111;stroke-width:8px;paint-order:stroke;", SPEED = 46, MINUTE = 3, REACH = 95, RED = "#dc241f";
      const LINES = [["73", "Stoke Newington"], ["390", "Archway"], ["24", "Hampstead"], ["29", "Wood Green"], ["38", "Clapton Pond"], ["19", "Finsbury Park"], ["8", "Bow Church"], ["176", "Penge"], ["14", "Putney Heath"], ["134", "North Finchley"], ["91", "Crouch End"], ["68", "West Norwood"], ["25", "Ilford"], ["253", "Hackney Central"]];
      const road = add("path", { "stroke-width": 13, opacity: 0.2 }), boxes = add("path", { "stroke-width": 1, opacity: 0.25 }), looked = add("path", { class: "tint" }), detour = add("path", { "stroke-width": 5, stroke: "#ffd84d", "stroke-dasharray": "2 10" });
      const all = add("path", { "stroke-width": 7 }), walk = add("path", { "stroke-width": 4, "stroke-dasharray": "1 8" }), ring = add("circle", { "stroke-width": 4 }), you = add("circle", { class: "ball" });
      const put = (g, tag, a) => { const e = add(tag, a); g.append(e); return e; }, sub = g => put(g, "g", {}), word = (g, y, size, fill = "#fff") => put(g, "text", { "text-anchor": "middle", y, style: `font-size:${size}px;fill:${fill}` });
      const troubles = add("g"), cabs = range(1, 24, 23).map(() => {
        const g = add("g"), side = sub(g), flip = sub(side), front = sub(g), glass = "#20242c", box = (o, x, y, w, h, fill, more = {}) => put(o, "rect", { x, y, width: w, height: h, fill, stroke: "none", ...more });
        box(flip, -28, -19, 56, 32, RED, { rx: 4, stroke: "#111", "stroke-width": 2.5 }); box(flip, -24, -15, 11, 8, glass); box(flip, 13, -15, 11, 8, glass); box(flip, -24, -1, 32, 7, glass); box(flip, 11, -1, 6, 13, glass); box(flip, 20, -1, 6, 8, glass); box(flip, -28, -5, 56, 1.6, "#fff", { opacity: 0.55 });
        for (const x of [-16, 15]) put(flip, "circle", { cx: x, cy: 13, r: 5, fill: "#ddd", stroke: "#111", "stroke-width": 3 });
        box(front, -15, -25, 30, 44, RED, { rx: 4, stroke: "#111", "stroke-width": 2.5 }); box(front, -11, -21, 22, 10, glass); box(front, -11, -8, 22, 11, "#111"); box(front, -11, 5, 22, 8, glass); put(front, "path", { d: "M-10 16h0M10 16h0", stroke: "#ffe9a3", "stroke-width": 4 });
        return { g, side, flip, front, words: [word(side, -7, 11), word(front, 1.5, 10, "#ffb52e")] };
      });
      const here = add("text", { "text-anchor": "middle", style: OVER }); here.textContent = "your bus is here";
      const svg = here.ownerSVGElement, rows = [...box.querySelectorAll(".times div")].map(e => [...e.children]), head = box.querySelector(".times b"), buttons = [...box.querySelectorAll(".trouble button")];
      let half = 0, routes, points, tree, buses, halts, me, near, seen, checked, time = 0, due = 0, held = null, zoom = 1, strike = false, trouble = [], moved = true, frame = 0;
      const build = (pts, x0, y0, x1, y1) => {
        const box = [x0, y0, x1, y1]; if (pts.length <= 3) return { box, pts };
        const axis = x1 - x0 > y1 - y0 ? 0 : 1, by = [...pts].sort((a, b) => a[axis] - b[axis]), m = by.length >> 1, cut = (by[m - 1][axis] + by[m][axis]) / 2;
        return { box, kids: axis ? [build(by.slice(0, m), x0, y0, x1, cut), build(by.slice(m), x0, cut, x1, y1)] : [build(by.slice(0, m), x0, y0, cut, y1), build(by.slice(m), cut, y0, x1, y1)] };
      };
      const gap = ([x0, y0, x1, y1], p) => Math.hypot(Math.max(x0 - p[0], 0, p[0] - x1), Math.max(y0 - p[1], 0, p[1] - y1)), rect = ([x0, y0, x1, y1]) => `M${x0.toFixed(1)} ${y0.toFixed(1)}H${x1.toFixed(1)}V${y1.toFixed(1)}H${x0.toFixed(1)}Z`, leaves = n => n.kids ? n.kids.flatMap(leaves) : [n];
      const find = () => {
        seen = []; near = null; checked = 0; let best = Infinity;
        const search = n => {
          if (gap(n.box, me) >= best) return;
          if (n.kids) { [...n.kids].sort((a, b) => gap(a.box, me) - gap(b.box, me)).forEach(search); return; }
          seen.push(n.box); for (const q of n.pts) { checked++; const d = Math.hypot(q[0] - me[0], q[1] - me[1]); if (d < best) { best = d; near = q; } }
        };
        search(tree); due = 0;
      };
      // `at` runs along a road in the direction of travel; a diversion bulges out to the side
      const place = (i, at, list) => { const q = routes[i], p = q.f(q.way * at); let out = 0; for (const c of list) if (c.type === "diversion" && c.i === i && Math.abs(at - c.s) < REACH) out = Math.max(out, Math.cos(Math.PI / 2 * (at - c.s) / REACH) ** 2); if (out) { const k = i < 3 ? 1 : 0; p[k] += (p[k] > 0 ? -1 : 1) * 80 * out; } return p; };
      const closed = (i, at, list) => list.some(c => c.type === "diversion" && c.i === i && Math.abs(at - c.s) < REACH - 8);
      const step = (fleet, list, busy, dt, now) => {
        for (const b of fleet) {
          b.halt = null; if (b.dwell > 0) { b.dwell -= dt; b.v = 0; continue; }
          let v = SPEED; const long = routes[b.i].long;
          let crowd = 0, round = false, crash = false, red = false;      // any number of these can overlap, and a bus always gets through in the end
          for (const c of list) if (c.i === b.i) {
            const d = b.at - c.s;
            if (c.type === "protest") { if (Math.abs(d) < 80) crowd++; }
            else if (c.type === "diversion") { if (Math.abs(d) < REACH) round = true; }
            else if (b.past.has(c)) { if (Math.abs(d) > 100) b.past.delete(c); }
            else if (c.type === "collision") { if (d > -44 && d < 0) crash = true; }
            else if (d > -46 && d < -34 && (now + c.late) % 12 < 9) red = true;
          }
          if (crowd) v *= Math.max(0.05, 0.18 * 0.8 ** (crowd - 1));
          if (round) { const p = place(b.i, b.at - 1, list), q = place(b.i, b.at + 1, list); v *= Math.min(1, 1.1 / Math.hypot(q[0] - p[0], q[1] - p[1])); }
          if (crash || red) { v = 0; b.hold += dt; if (b.hold > (crash ? 8 : 9)) { b.hold = 0; for (const c of list) if (c.i === b.i && (crash || c.type === "roadworks") && b.at - c.s > -90 && b.at < c.s) b.past.add(c); } } else b.hold = 0;
          for (const o of fleet) if (o !== b && o.i === b.i) v = Math.min(v, Math.max(0, ((o.at - b.at + long) % long - 60 * zoom) * 2));
          const was = b.at; b.at += v * dt; b.v = v;
          for (const h of halts[b.i]) if (was < h && b.at >= h && !closed(b.i, h, list)) { b.at = b.halt = h; b.dwell = busy ? 2.6 : 0.7; }
          if (b.at > routes[b.i].end + 40) b.at -= long;
        }
      };
      const forecast = (list, busy) => {
        const i = near[2], goal = routes[i].way * near[3], fleet = buses.filter(b => b.i === i).map(b => ({ ...b, past: new Set(b.past), eta: b.dwell > 0 && Math.abs(b.at - goal) < 0.01 ? 0 : null }));
        const mine = list.filter(c => c.i === i);
        for (let t = 0; t < 100 && fleet.some(b => b.eta === null); t += 0.05) { step(fleet, mine, busy, 0.05, time + t); for (const b of fleet) if (b.eta === null && b.halt === goal) b.eta = t; }
        return fleet;
      };
      const JOKES = [["Honestly, just walk.", "It’s good for you.", "See you in an hour."], ["Your driver has gone", "to get a kebab.", "Extra chilli sauce."], ["Your bus is now", "a permanent structure.", "Rent from £1,400 a month."], ["A pigeon just", "overtook your bus.", "It was walking."], ["Good news:", "your bus is on its way.", "Bad news: so is summer."], ["Have you tried", "being somewhere else?", "Most people have."]];
      let fed = -1, stuckAt = 0;
      const more = document.createElement("section"), marks = JOKES.map(() => more.appendChild(document.createElement("u")));      // one mark per joke, filling up until the next one
      more.className = "more"; more.hidden = true; more.setAttribute("aria-hidden", "true"); box.querySelector(".times").append(more);
      const mins = t => Math.floor(t / MINUTE + 0.2), put_ = (e, t) => { if (e.textContent !== t) e.textContent = t; };
      const board = () => {
        const i = near[2], goal = routes[i].way * near[3], shut = closed(i, goal, trouble), now = forecast(trouble, strike), usual = forecast([], false), list = shut ? [] : now.filter(b => b.eta !== null || true).sort((a, b) => (a.eta ?? 999) - (b.eta ?? 999));
        put_(head, shut ? "Your stop is closed" : "Your stop"); put_(head.nextElementSibling, `found by checking ${checked} of ${points.length}`);
        const jam = trouble.length + strike >= 12;      // twelve troubles in total, a strike being one, and the board gives up
        if (!jam) stuckAt = 0; else if (!stuckAt) { stuckAt = time || 1; fed = (fed + 1) % JOKES.length; } else if (time - stuckAt > 3) { stuckAt = time; fed = (fed + 1) % JOKES.length; }
        more.hidden = !jam; more.parentNode.classList.toggle("jam", jam);
        if (jam) { put_(head, "Your stop has given up"); put_(head.nextElementSibling, "sorry about this"); }
        rows.forEach((r, n) => {
          r[0].parentNode.classList.toggle("joke", jam); if (jam) { put_(r[1], JOKES[fed][n]); return; }
          const b = list[n]; if (!b) { put_(r[0], shut && !n ? "!" : ""); put_(r[1], shut ? ["Diversion in place", "Try another stop"][n] || "" : ""); put_(r[2], ""); put_(r[3], ""); return; }
          const m = b.eta === null ? 99 : mins(b.eta), late = m - mins(usual.find(u => u.id === b.id).eta ?? 0);
          put_(r[0], b.line[0]); put_(r[1], b.line[1]); put_(r[2], b.eta === null ? "30+ min" : m < 1 ? "due" : `${m} min`); put_(r[3], late > 0 && b.eta !== null ? `+${late}` : "");
        });
      };
      const paint = { // little scenes on the road
        protest: g => { const many = range(0, 8, 8).map(n => { const p = sub(g), c = ["#ff9ab0", "#ffd84d", "#6fd3c8", "#c792ff"][n % 4]; put(p, "path", { d: "M0 2V-9", stroke: c, "stroke-width": 7 }); put(p, "path", { d: "M0 -17h0", stroke: "#f0c9a4", "stroke-width": 8 }); if (n % 2 === 0) { put(p, "path", { d: "M5 -8V-32", "stroke-width": 2 }); put(p, "rect", { x: -7, y: -45, width: 25, height: 15, fill: "#fff", stroke: "#111", "stroke-width": 1.5 }); put(p, "path", { d: "M-3 -40H14M-3 -35H9", stroke: "#c8372d", "stroke-width": 2 }); } return p; }); return t => many.forEach((p, n) => p.setAttribute("transform", `translate(${(n - 4) * 15} ${(n % 3) * 8 - 4 - 5 * Math.abs(Math.sin(t * 6 + n * 1.3))})`)); },
        collision: g => { const car = (x, turn, c) => { const p = sub(g); p.setAttribute("transform", `translate(${x} 0) rotate(${turn})`); put(p, "path", { d: "M-19 6V-3L-12 -5L-7 -13H7L13 -5L19 -2V6Z", fill: c, stroke: "#111", "stroke-width": 2.5 }); put(p, "path", { d: "M-11 7h0M11 7h0", stroke: "#111", "stroke-width": 10 }); put(p, "path", { d: "M-11 7h0M11 7h0", stroke: "#ddd", "stroke-width": 4 }); }; car(-17, 14, "#5ab1ff"); car(19, 162, "#6fd08c"); const bang = put(g, "path", { d: "M0 -34L6 -20L20 -24L12 -11L24 -2L9 -1L4 12L-3 -1L-18 2L-10 -10L-20 -22L-6 -20Z", fill: "#ffb13d", stroke: "#111", "stroke-width": 2 }); return t => bang.setAttribute("transform", `scale(${0.85 + 0.12 * Math.sin(t * 9)})`); },
        diversion: g => { put(g, "path", { d: "M-34 6H34M-26 6V16M26 6V16", stroke: "#c8372d", "stroke-width": 7 }); put(g, "path", { d: "M-24 6H-14M-2 6H8M20 6H30", "stroke-width": 7, "stroke-linecap": "butt" }); put(g, "rect", { x: -36, y: -28, width: 72, height: 24, fill: "#ffd84d", stroke: "#111", "stroke-width": 2.5 }); word(g, -11, 13, "#111").textContent = "Diversion"; return () => {}; },
        roadworks: g => { put(g, "path", { d: "M-20 14L0 -22L20 14Z", fill: "#fff", stroke: "#c8372d", "stroke-width": 6 }); put(g, "path", { d: "M-2 -5h0M-2 1L3 7M-2 1L-6 9M-1 2L6 2", stroke: "#111", "stroke-width": 3 }); put(g, "rect", { x: -50, y: -30, width: 17, height: 32, rx: 3, fill: "#111", "stroke-width": 2 }); const red = put(g, "circle", { cx: -41.5, cy: -21, r: 5.5, stroke: "none" }), green = put(g, "circle", { cx: -41.5, cy: -7, r: 5.5, stroke: "none" }); return t => { const stop = t % 12 < 9; red.setAttribute("fill", stop ? "#ff4b3e" : "#421"); green.setAttribute("fill", stop ? "#142" : "#4bdc6a"); }; }
      };
      const legal = (i, s) => clamp(s, 34 - routes[i].end, routes[i].end - 34);
      const label = b => b.dataset.name ||= b.textContent;
      const tally = () => buttons.forEach(b => { const t = b.dataset.t, n = trouble.filter(c => c.type === t).length, name = label(b); if (t === "strike") b.setAttribute("aria-pressed", strike); else if (t !== "clear") { b.classList.toggle("on", n > 0); b.classList.toggle("many", n > 9); b.textContent = n > 1 ? `${name} \u00d7${n}` : name; } });
      const clear = () => { trouble.forEach(c => c.g.remove()); trouble = []; strike = false; held = null; moved = true; for (const b of buses) b.past.clear(); tally(); };
      const start = type => {      // drop it on your road, between the next bus and you, or on another road once yours is full
        const mine = near[2], goal = routes[mine].way * near[3], long = routes[mine].long, next = Math.min(...buses.filter(b => b.i === mine).map(b => (goal - b.at + long) % long).filter(d => d > 150), 900), least = { diversion: REACH + 12, protest: 100, collision: 62, roadworks: 66 }[type], ideal = goal - Math.max(least, next * 0.45);
        const taken = trouble.map(c => routes[c.i].f(routes[c.i].way * c.s)), open = routes.map((q, i) => i).filter(i => routes[i].f(0)[1] <= 300);
        const spot = (i, a) => { const p = routes[i].f(routes[i].way * a); return { i, a, p, room: Math.min(105 * zoom, ...taken.map(o => Math.hypot(o[0] - p[0], o[1] - p[1]))), off: i === mine ? Math.abs(a - ideal) : 1e4 + Math.hypot(p[0] - near[0], p[1] - near[1]) }; }, clearOf = (i, a) => i !== mine || Math.abs(a - goal) >= least;
        const fits = open.flatMap(i => range(34 - routes[i].end, routes[i].end - 34, 60).filter(a => clearOf(i, a)).map(a => spot(i, a))).filter(p => p.room >= 74 * zoom);
        const squeeze = () => Array.from({ length: 80 }, (_, n) => { const i = n % 3 ? open[Math.floor(Math.random() * open.length)] : mine, a = legal(i, (Math.random() * 2 - 1) * routes[i].end); return [i, a]; }).filter(([i, a]) => clearOf(i, a)).map(([i, a]) => spot(i, a)).sort((a, b) => b.room * (b.i === mine ? 1.5 : 1) - a.room * (a.i === mine ? 1.5 : 1))[0];      // no clear space left, so pile up in the widest gap
        const best = fits.sort((a, b) => (a.i !== mine) - (b.i !== mine) || b.room - a.room || a.off - b.off)[0] || squeeze() || spot(open.find(i => i !== mine), 0);
        const g = put(troubles, "g", {}); trouble.push({ type, i: best.i, s: best.a, g, move: paint[type](g), late: 4.3 * trouble.filter(c => c.type === type).length }); moved = true; tally();
      };
      buttons.forEach(b => b.addEventListener("click", () => {
        const type = b.dataset.t; if (type === "clear") clear(); else if (type === "strike") { strike = !strike; tally(); } else start(type);
        due = 0; wake();
      }));
      const where = e => { const q = svg.getBoundingClientRect(); return [((e.clientX - q.left) / q.width * 2 - 1) * half, ((e.clientY - q.top) / q.height * 2 - 1) * H]; };
      const drag = p => {
        if (held === "me") { me = [clamp(p[0], 12 - half, half - 12), clamp(p[1], -215, 215)]; find(); return; }
        let best = Infinity; routes.forEach((q, i) => { for (let a = 34 - q.end; a < q.end - 34; a += 12) { const c = q.f(q.way * a), d = Math.hypot(c[0] - p[0], c[1] - p[1]); if (d < best) { best = d; held.i = i; held.s = a; } } }); due = Math.min(due, 0.1); moved = true;
      };
      svg.addEventListener("pointerdown", e => { const p = where(e); held = trouble.find(c => { const q = routes[c.i].f(routes[c.i].way * c.s); return Math.hypot(q[0] - p[0], q[1] - p[1]) < 38 * zoom; }) || "me"; if (e.isTrusted) svg.setPointerCapture(e.pointerId); if (held === "me") drag(p); wake(); });
      svg.addEventListener("pointermove", e => { if (held) { drag(where(e)); wake(); } });
      for (const t of ["pointerup", "pointercancel"]) svg.addEventListener(t, () => { held = null; moved = true; });
      return { home: () => [0, 0], draw(s, x, y, dt) {
        if (half !== s.half) {
          half = s.half; zoom = clamp(0.8 * 460 / svg.clientHeight, 1, 1.5); const across = Math.max(2, Math.round(half / 150 / zoom));
          routes = [...(zoom > 1.2 ? [-120, 96] : [-142, 4, 138]).map((c, i) => u => [u, c + 30 * Math.sin(u / 95 + i * 2.1) + 14 * Math.sin(u / 41 + i)]), ...(zoom > 1.2 ? [u => [u, 400]] : []), ...range(1, across, across - 1).map(i => u => [-half + (i - 0.5) * 2 * half / across + 34 * Math.sin(u / 80 + i * 1.8), u])].map((f, i) => { const end = i < 3 ? half : 230; return { f, end, way: i % 2 ? -1 : 1, long: 2 * end + 80 }; });
          let id = 0; buses = routes.flatMap((q, i) => { if (q.f(0)[1] > 300) return []; const n = Math.max(2, Math.round(q.long / 330)); return Array.from({ length: n }, (_, k) => ({ id: id++, i, at: (k + 0.35 + 0.13 * i % 0.4) * q.long / n - q.end - 40, v: 0, dwell: 0, hold: 0, past: new Set(), line: LINES[(i * 2 + k % 2) % LINES.length] })); }).slice(0, cabs.length);
          points = routes.flatMap(({ f, end }, i) => { const out = []; for (let u = -end + 24 + i * 7 % 30; u < end - 14; u += 70 * zoom) { const p = f(u); if (Math.abs(p[0]) < half - 10 && Math.abs(p[1]) < 220) out.push([p[0], p[1], i, u]); } return out; });
          halts = routes.map((q, i) => points.filter(p => p[2] === i).map(p => q.way * p[3])); tree = build(points, -half, -H, half, H); { const q = points.filter(p => p[2] === 1).sort((a, b) => Math.abs(a[0] + 0.3 * half) - Math.abs(b[0] + 0.3 * half))[0]; me = [q[0] + 8, q[1] + 32]; }
          clear(); find();
          road.setAttribute("d", routes.map(({ f, end }) => line(range(-end - 10, end + 10, 90).map(f))).join("")); boxes.setAttribute("d", leaves(tree).map(n => rect(n.box)).join("")); all.setAttribute("d", dots(points)); all.setAttribute("stroke-width", 7 * zoom); ring.setAttribute("r", 12 * zoom); you.setAttribute("r", 11 * zoom); here.setAttribute("style", OVER + `font-size:${20 * zoom}px`);
        }
        if (dt && !still.matches) { time += dt; step(buses, trouble, strike, dt, time); }
        if (stuckAt) { const u = still.matches ? 1 : (time - stuckAt) / 3; if (u > 1) due = 0; marks.forEach((m, n) => m.style.setProperty("--f", `${n < fed ? 100 : n > fed ? 0 : 100 * clamp(u, 0, 1)}%`)); }
        due -= dt; if (due <= 0) { const t = performance.now(); board(); due = Math.max(0.35, (performance.now() - t) / 100); }
        looked.setAttribute("d", seen.map(rect).join("")); walk.setAttribute("d", line([me, near])); ring.setAttribute("cx", near[0]); ring.setAttribute("cy", near[1]); you.setAttribute("cx", me[0]); you.setAttribute("cy", me[1]);
        if (moved) {
          const turns = trouble.filter(c => c.type === "diversion"); let d = "";
          routes.forEach((q, i) => { const mine = turns.filter(c => c.i === i); let run = []; const end = () => { if (run.length > 1) d += line(run); run = []; }; if (mine.length) for (let a = -q.end - REACH; a <= q.end + REACH; a += 6) { if (mine.some(c => Math.abs(a - c.s) < REACH)) run.push(place(i, a, mine)); else end(); } end(); });
          detour.setAttribute("d", d || "M0 0"); detour.setAttribute("opacity", d ? 1 : 0);
        }
        const turnsTaken = Math.ceil(trouble.length / 40); frame++;      // with a lot on the map, they take turns to move
        trouble.forEach((c, n) => { if (moved) { const p = routes[c.i].f(routes[c.i].way * c.s); c.g.setAttribute("transform", `translate(${p[0].toFixed(1)} ${p[1].toFixed(1)}) scale(${zoom * (held === c ? 1.15 : 1)})`); } if (moved || (n + frame) % turnsTaken === 0) c.move(time + c.late); }); moved = false;
        const goal = routes[near[2]].way * near[3]; let arrived = false;
        cabs.forEach((e, n) => {
          const b = buses[n]; if (!b) { e.g.setAttribute("opacity", 0); return; } if (b.dwell > 0 && b.i === near[2] && Math.abs(b.at - goal) < 0.01) arrived = true;
          const c = place(b.i, b.at, trouble), d = place(b.i, b.at + 3, trouble), dx = d[0] - c[0], dy = d[1] - c[1], level = b.i < 3; e.g.setAttribute("opacity", 1); e.g.setAttribute("transform", `translate(${c[0].toFixed(1)} ${(c[1] - 4).toFixed(1)}) scale(${zoom})`);
          e.side.setAttribute("opacity", level ? 1 : 0); e.front.setAttribute("opacity", level ? 0 : 1); if (level) { const back = dx < 0; e.flip.setAttribute("transform", back ? "scale(-1 1)" : ""); e.side.setAttribute("transform", `rotate(${clamp(Math.atan2(back ? -dy : dy, Math.abs(dx)) * 57.3, -40, 40).toFixed(1)})`); }
          for (const w of e.words) put_(w, b.line[0]);
        });
        here.setAttribute("opacity", arrived ? 1 : 0); here.setAttribute("x", clamp(near[0], 95 * zoom - half, half - 95 * zoom)); here.setAttribute("y", near[1] + (near[1] < 0 ? 48 : -36) * zoom);
        return !still.matches;
      } };
    },

    /* A doner is a solid of revolution, so the meat left is the integral of pi r^2. The cursor is the knife.
       Cutting right through to the stick snaps it, and both halves fall out of the box and down the page. */
    kebab(add) {
      const N = 60, TOP = -168, LOW = 140, FULL = 40, body = add("path", { class: "tint strong" }), spit = add("path", { "stroke-width": 5 }), layers = add("path", { "stroke-width": 1.6, opacity: 0.55 }), grain = add("path", { "stroke-width": 5, opacity: 0.8 }), rim = add("path", { "stroke-width": 4 });
      const heap = add("path", { "stroke-width": 5 }), knife = add("path", { class: "ball", d: "M-4 -74Q9 -40 5 26H-4ZM-6 26H7L8 74Q1 80 -6 74Z" }), left = add("text", { "text-anchor": "middle" });
      const onion = [add("path", { class: "ball", d: "M-46 -168C-46 -204 -18 -208 0 -212C18 -208 46 -204 46 -168Z" }), add("path", { d: "M-24 -170C-24 -192 -10 -202 0 -210C10 -202 24 -192 24 -170M0 -170V-210", style: "stroke:#111;stroke-width:2" })];
      const r = random(5), flecks = range(0, 69, 69).map(() => ({ a: r() * 2 * Math.PI, y: TOP + 12 + r() * (LOW - TOP - 34), w: 0.1 + r() * 0.16 })), Y = i => TOP + (LOW - TOP) * i / (N - 1);
      let wide, whole, now, turn = 0, bits = [], fresh = 0, owed = 0, gone = 0, rested = null;
      const shape = i => { const t = i / (N - 1); return (wide ? 1.12 : 1) * (152 - 74 * t - 14 * t * t + 2.4 * Math.sin(t * 61) + 1.6 * Math.sin(t * 97)) * Math.sqrt(Math.min(1, 0.5 + t * 7, 0.5 + (1 - t) * 7)); };
      const snap = (at, push) => {
        const svg = body.ownerSVGElement, page = document.documentElement, frame = svg.getBoundingClientRect(), k = frame.height / 460, ox = frame.left + frame.width / 2 + scrollX, oy = frame.top + frame.height / 2 + scrollY;
        const floor = page.scrollHeight - 4, over = document.createElementNS(NS, "svg");
        over.setAttribute("aria-hidden", "true"); over.style.cssText = `position:absolute;left:0;top:0;width:${page.clientWidth}px;height:${floor + 4}px;overflow:hidden;pointer-events:none;z-index:9;fill:none;stroke-linecap:round;stroke-linejoin:round`;
        document.body.append(over);
        const ledges = [...document.querySelectorAll("main p")].map(e => { const q = e.getBoundingClientRect(); return { top: q.top + scrollY, left: q.left + scrollX, right: q.right + scrollX }; });
        const pieces = [[0, at, -200], [at, N - 1, 164]].map(([a, b, tip], n) => {
          const g = document.createElementNS(NS, "g"), ids = range(a, b, b - a), cut = Y(at) + (n ? -14 : 14);
          // centre of mass and moment of inertia of the outline, treated as a flat plate
          const edge = [...ids.map(i => [now[i], Y(i)]), ...ids.map(i => [-now[i], Y(i)]).reverse()];
          let area = 0, mid = 0, spin = 0;
          edge.forEach((p, i) => { const q = edge[(i + 1) % edge.length], c = p[0] * q[1] - q[0] * p[1]; area += c / 2; mid += c * (p[1] + q[1]) / 6; spin += c * (p[0] * p[0] + p[0] * q[0] + q[0] * q[0] + p[1] * p[1] + p[1] * q[1] + q[1] * q[1]) / 12; });
          mid /= area; spin = spin / area - mid * mid;
          const put = (d, fill, stroke, width) => { const e = document.createElementNS(NS, "path"); e.setAttribute("d", d); e.setAttribute("style", `fill:${fill};stroke:${stroke};stroke-width:${width}`); e.setAttribute("transform", `translate(0 ${-mid})`); g.append(e); };
          const meat = line(edge) + "Z", stick = line([[0, cut], [0, tip]]);
          put(stick, "none", "#111", 11); put(stick, "none", "#fff", 5); put(meat, "#777", "#111", 9); put(meat, "#777", "#fff", 3.5);
          put(ids.filter(i => i % 4 === 2).map(i => line(range(-1, 1, 12).map(u => [now[i] * u, Y(i) + now[i] * 0.13 * Math.sqrt(1 - u * u)]))).join("") || "M0 0", "none", "#ccc", 1.6);
          if (!n) put("M-46 -168C-46 -204 -18 -208 0 -212C18 -208 46 -204 46 -168Z", "#fff", "#111", 3);
          over.append(g);
          const thick = (Y(b) - Y(a)) / 2, reach = Math.max(...ids.map(i => now[i])) - thick, many = reach > 0 ? Math.ceil(reach / thick) : 0;   // a row of circles, for the halves hitting each other
          return { g, thick: thick * k, row: range(-many, many, Math.max(1, 2 * many)).slice(0, 2 * many + 1).map(i => [many ? i / many * reach * k : 0, ((Y(a) + Y(b)) / 2 - mid) * k]), hull: [...edge, [0, tip], [0, cut], ...(n ? [] : [[-44, -180], [-24, -205], [24, -205], [44, -180]])].map(p => [p[0] * k, (p[1] - mid) * k]), inertia: spin * k * k, x: ox, y: oy + mid * k, vx: n ? push * 60 : -push * 110, vy: n ? 0 : -120, a: 0, w: n ? push * 0.5 : -push * 1.3, hit: new Set() };
        });
        // an impulse at the point (rx, ry) from the centre, against a surface facing (nx, ny)
        const knock = (p, rx, ry, nx, ny, bounce, grip) => {
          const ux = p.vx - p.w * ry, uy = p.vy + p.w * rx, into = ux * nx + uy * ny; if (into >= 0) return;
          const rn = rx * ny - ry * nx, rt = rx * nx + ry * ny, push = -(1 + (into < -110 ? bounce : 0)) * into / (1 + rn * rn / p.inertia);
          const drag = clamp((ux * ny - uy * nx) / (1 + rt * rt / p.inertia), -grip * push, grip * push);
          p.vx += push * nx - drag * ny; p.vy += push * ny + drag * nx; p.w += (push * rn + drag * rt) / p.inertia;
        };
        const move = (p, dt) => {
          p.vy += 1700 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.w * dt; p.w *= Math.exp(-0.5 * dt);
          const c = Math.cos(p.a), q = Math.sin(p.a), pts = p.hull.map(([u, v]) => [u * c - v * q, u * q + v * c]);
          const touch = (depth, nx, ny, bounce) => {
            const deep = pts.map(depth), most = Math.max(...deep); if (most <= 0) return false;
            const on = pts.filter((_, i) => deep[i] > Math.max(0, most - 1.5));
            for (let n = 0; n < 3; n++) for (const [rx, ry] of on) knock(p, rx, ry, nx, ny, n ? 0 : bounce / on.length, 0.45);
            p.x += nx * most; p.y += ny * most; return true;
          };
          touch(v => -(p.x + v[0]), 1, 0, 0.3); touch(v => p.x + v[0] - page.clientWidth, -1, 0, 0.3);
          if (touch(v => p.y + v[1] - floor, 0, -1, 0.32)) { p.w *= Math.exp(-2.5 * dt); p.vx *= Math.exp(-1.5 * dt); }
          // each line of text knocks a piece once on its way past
          const low = pts.reduce((a, b) => b[1] > a[1] ? b : a), at = p.y + low[1];
          for (const l of ledges) if (!p.hit.has(l) && at > l.top) { p.hit.add(l); if (at - l.top < 60 && p.x + low[0] > l.left && p.x + low[0] < l.right) knock(p, low[0], low[1], 0, -1, 0.3, 0.45); }
        };
        const bump = (p, o) => {
          const spots = m => { const c = Math.cos(m.a), q = Math.sin(m.a); return m.row.map(([u, v]) => [u * c - v * q, u * q + v * c]); };
          let deep = 0, hit = null;
          for (const u of spots(p)) for (const v of spots(o)) {
            const dx = p.x + u[0] - o.x - v[0], dy = p.y + u[1] - o.y - v[1], d = Math.hypot(dx, dy) || 1, in_ = p.thick + o.thick - d;
            if (in_ > deep) { deep = in_; hit = [u, v, dx / d, dy / d]; }
          }
          if (!hit) return;
          const [u, v, nx, ny] = hit, ax = u[0] - nx * p.thick, ay = u[1] - ny * p.thick, bx = v[0] + nx * o.thick, by = v[1] + ny * o.thick;
          const into = (p.vx - p.w * ay - o.vx + o.w * by) * nx + (p.vy + p.w * ax - o.vy - o.w * bx) * ny, ra = ax * ny - ay * nx, rb = bx * ny - by * nx;
          p.x += nx * deep * 0.2; p.y += ny * deep * 0.2; o.x -= nx * deep * 0.2; o.y -= ny * deep * 0.2;
          if (into >= 0) return;
          const j = -1.15 * into / (2 + ra * ra / p.inertia + rb * rb / o.inertia);
          p.vx += j * nx; p.vy += j * ny; p.w += j * ra / p.inertia; o.vx -= j * nx; o.vy -= j * ny; o.w -= j * rb / o.inertia;
        };
        let before = performance.now(), age = 0;
        const fall = t => {
          const dt = clamp((t - before) / 1000, 0, 0.04); before = t; age += dt;
          for (let n = 0; n < 6; n++) { pieces.forEach(p => move(p, dt / 6)); bump(...pieces); }
          for (const p of pieces) { p.g.setAttribute("transform", `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${(p.a * 180 / Math.PI).toFixed(1)}) scale(${k.toFixed(3)})`); }
          over.style.opacity = clamp(9 - age, 0, 1);
          if (age < 9) requestAnimationFrame(fall); else over.remove();
        };
        requestAnimationFrame(fall);
      };
      const volume = v => v.reduce((a, q) => a + q * q, 0);
      return { home: () => [186, -50], draw(s, x, y, dt, active) {
        const w = s.half > 420; if (w !== wide) { wide = w; whole = range(0, N - 1, N - 1).map(shape); now = [...whole]; bits = []; }
        let cutting = false;
        if (gone > 0) { gone -= dt; if (gone <= 0) { fresh = 1.6; bits = []; } }
        else if (fresh > 0) { fresh -= dt; now = now.map((v, i) => v + (whole[i] - v) * (1 - Math.exp(-4 * dt))); if (fresh <= 0) { now = [...whole]; bits = []; } }
        else if (rested && Math.hypot(x - rested[0], y - rested[1]) < 40) { /* wait for the knife to move before cutting the new one */ }
        else if (active) {
          rested = null;
          const before = volume(now), away = Math.max(9, Math.abs(x));
          now = now.map((v, i) => { const near = Math.exp(-(((Y(i) - y) / 30) ** 2)); return v > away && near > 0.05 ? Math.max(away, v - 190 * near * dt) : v; });
          const at = now.findIndex((v, i) => i > 4 && i < N - 5 && v <= 9.5 && Math.abs(Y(i) - y) < 6);
          if (at > 0 && Math.abs(x) < 14) { if (!still.matches) snap(at, x < 0 ? -1 : 1); now = now.map(() => 0); gone = 1.8; owed = 0; rested = [x, y]; }
          const lost = gone > 0 ? 0 : before - volume(now); cutting = lost > 0;
          owed += lost; const each = volume(whole) / 260;
          while (owed > each) { owed -= each; bits.push({ x: Math.sign(x || 1) * (away + 6), y: y + (r() - 0.5) * 40, to: Math.sign(x || 1) * (26 + r() * 150), end: 154 - r() * 16, tilt: (r() - 0.5) * 1.6, t: 0 }); if (bits.length > 200) bits.shift(); }
        }
        if (!still.matches) turn += dt * 0.55;
        let falling = false;
        heap.setAttribute("d", bits.map(b => { b.t = Math.min(1, b.t + dt * 1.9); if (b.t < 1) falling = true; const px = b.x + (b.to - b.x) * b.t, py = b.y + (b.end - b.y) * b.t * b.t, a = b.tilt + (1 - b.t) * 5; return line([[px - 9 * Math.cos(a), py - 9 * Math.sin(a)], [px + 9 * Math.cos(a), py + 9 * Math.sin(a)]]); }).join("") || "M0 0");
        heap.setAttribute("opacity", bits.length ? 1 : 0);
        const side = k => now.map((v, i) => [k * v, Y(i)]), outline = line([...side(1), ...side(-1).reverse()]) + "Z";
        body.setAttribute("d", outline); rim.setAttribute("d", outline);
        spit.setAttribute("d", gone > 0 ? "M-196 164H196" : `M0 -212V-226M0 ${fresh > 0 ? -168 : LOW}V164M-196 164H196`);
        for (const e of [body, rim, layers, grain, ...onion]) e.setAttribute("opacity", gone > 0 ? 0 : e === layers ? 0.55 : e === grain ? 0.8 : 1);
        const radius = v => { const i = clamp((v - TOP) / (LOW - TOP) * (N - 1), 0, N - 1.001), k = Math.floor(i); return now[k] + (now[k + 1] - now[k]) * (i - k); };
        layers.setAttribute("d", range(1, 13, 12).map(k => { const v = TOP + k * (LOW - TOP) / 14, q = radius(v); return line(range(-1, 1, 24).map(u => [q * u, v + q * 0.13 * Math.sqrt(1 - u * u) + 2.2 * Math.sin(u * 9 + k * 2)])); }).join(""));
        grain.setAttribute("d", flecks.map(f => { const a = f.a + turn, b = a + f.w; if (Math.sin(a) < 0.12 || Math.sin(b) < 0.12) return ""; const q = radius(f.y), at = t => [q * Math.cos(t), f.y + q * 0.13 * Math.sin(t)]; return line([at(a), at((a + b) / 2), at(b)]); }).join(""));
        const many = Math.round(FULL * volume(now) / volume(whole));
        if (many < 3 && fresh <= 0 && gone <= 0) fresh = 1.6;
        left.textContent = gone > 0 ? "oops" : fresh > 0 ? "putting a new one on" : `${many} kebabs left`; left.setAttribute("x", 0); left.setAttribute("y", 204);
        knife.setAttribute("transform", `translate(${x} ${y})${x < 0 ? " scale(-1 1)" : ""} rotate(-8)`);
        return !still.matches || cutting || falling || fresh > 0 || gone > 0;
      } };
    },

    /* The Portico and the pigeons in the main quad. They potter about and fly off when the cursor gets close.
       Now and then one leaves the box, crosses the page and is gone, and another comes in from the side.
       One of them wears a crown and does not move for anybody. Touch it and the whole flock comes after the cursor, all over the screen. */
    ucl(add) {
      const INK = "#17110f", group = () => add("g"), into = g => (d, fill, more = {}) => { const e = add(d === "o" ? "ellipse" : "path", { fill, stroke: INK, "stroke-width": 2, ...more }); if (d !== "o") e.setAttribute("d", d); g.append(e); return e; };
      const portico = group(), stone = into(portico), W = "#fff", thin = { stroke: W, "stroke-width": 2.4 };
      stone("M-70 -118C-70 -176 -32 -196 0 -198C32 -196 70 -176 70 -118ZM-82 -118H82V-98H-82ZM0 -198V-214M-36 -186C-46 -166 -48 -140 -48 -118M36 -186C46 -166 48 -140 48 -118M0 -198V-118", "none", thin);
      stone("M-196 -44L0 -100L196 -44ZM-150 -52L0 -92L150 -52Z", "#111", thin); stone("M-200 -44H200V-24H-200Z", "#111", thin); stone("M-310 -24H-200V130H-310ZM200 -24H310V130H200Z", "#111", thin);
      stone("M-292 6H-262V60H-292ZM-248 6H-218V60H-248ZM218 6H248V60H218ZM262 6H292V60H262Z", "none", { ...thin, "stroke-width": 1.8 });
      stone(range(0, 9, 9).map(i => { const c = -180 + i * 40; return `M${c - 9} -20H${c + 9}M${c - 7} -20V126M${c + 7} -20V126M${c - 10} 126H${c + 10}`; }).join(""), "none", { ...thin, "stroke-width": 2.2 });
      stone(range(0, 5, 5).map(i => `M${-205 - i * 12} ${130 + i * 13}H${205 + i * 12}`).join(""), "none", thin); const mess = group(), ground = add("path", { "stroke-width": 2.4 });
      const r = random(31), birds = range(1, 26, 25).map(() => { const g = group(), draw = into(g), look = { "stroke-width": 1.4 }; draw("M-13 2C-10 -8 2 -9 7 -10C8 -16 16 -16 17 -10L22 -8L16 -6C14 4 4 8 -4 6L-18 8Z", "#b9bfc6", look); return { g, wing: draw("M-6 -3C-2 -8 6 -6 6 -1C2 4 -8 4 -12 4Z", "#7f8992", look), legs: draw("M0 6V12M4 6V12", "none", { stroke: "#e08a72", "stroke-width": 2 }) }; });
      const king = birds[0]; into(king.g)("M5 -13L3 -23L8 -18L12 -26L15 -18L20 -22L18 -12Q11 -15 5 -13Z", "#ffd84d", { "stroke-width": 1.4 }); king.g.ownerSVGElement.append(king.g);
      const mouse = [0, 0]; for (const t of ["pointermove", "pointerdown"]) addEventListener(t, e => { mouse[0] = e.clientX; mouse[1] = e.clientY; }, { passive: true });
      let half = 0, spots = [], time = 0, flock = [], bored = 2.5, angry = 0, armed = true, raid = 0, urge = 2, scale = 1, low = 0;

      /* What pigeons leave behind. Everything here is measured on the building, so it stays put when the window changes size.
         A stray one washes off after a while. What the swarm leaves is there to stay. */
      const falling = group(), drops = [], splats = [], POO = "#f3f2e8", between = (a, b) => a + (b - a) * Math.random();
      const roof = u => { const a = Math.abs(u); return a < 70 ? -118 - 78 * Math.sqrt(1 - (a / 70) ** 2) : a < 196 ? -100 + 56 * a / 196 : a < 310 ? -24 : 200; };
      const splat = (u, v, size, stays, wall) => {
        const g = add("g"), drip = into(g), n = 9, turn = between(0, 6), rim = range(0, n - 1, n - 1).map(i => { const a = turn + i / n * 2 * Math.PI, l = size * (i % 2 ? between(0.5, 0.75) : between(0.9, 1.35)); return [l * Math.cos(a), l * Math.sin(a) * (wall ? 0.85 : 0.45)]; });
        const mid = (a, b) => `${((a[0] + b[0]) / 2).toFixed(1)} ${((a[1] + b[1]) / 2).toFixed(1)}`; mess.append(g);
        const runs = wall ? range(0, 2, 2).map(i => ({ e: drip("M0 0", "none", { stroke: POO, "stroke-width": between(1.8, 3.2) }), x: (i - 1) * size * 0.5 + between(-1, 1), long: size * between(0.9, 3) })) : [];
        const blob = sub(g); into(blob)(`M${mid(rim[n - 1], rim[0])}` + rim.map((p, i) => `Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${mid(p, rim[(i + 1) % n])}`).join("") + "Z", POO, { stroke: "none" }); into(blob)("M0 0h0", "none", { stroke: "#7d8468", "stroke-width": size * 0.42 });
        g.setAttribute("transform", `translate(${u.toFixed(1)} ${v.toFixed(1)})`); splats.push({ g, blob, runs, age: 0, stays });
        const kept = splats.filter(s => s.stays); if (kept.length > 240) { kept[0].g.remove(); splats.splice(splats.indexOf(kept[0]), 1); }
      };
      const sub = g => { const e = add("g"); g.append(e); return e; };
      const poop = (u, v, to, size, stays, wall) => { const e = add("path", { fill: POO, stroke: "none", d: "M0 -9C1 -4 4 -1 4 2A4 4 0 0 1 -4 2C-4 -1 -1 -4 0 -9Z" }); falling.append(e); drops.push({ e, u, v, to: Math.max(to, v + 4), size, stays, wall, fall: stays ? 260 : 30 }); };
      const digest = dt => {
        falling.setAttribute("transform", mess.getAttribute("transform"));
        for (let n = raid > 0 ? Math.floor(40 * dt + Math.random()) : 0; n > 0; n--) {      // the swarm aims for the building
          const u = between(-1, 1) * Math.min(306, low), pick = Math.random(), v = pick < 0.55 ? roof(u) + between(0, 12) : pick < 0.87 ? between(-14, 104) : between(134, 190); poop(u, v - between(120, 240), v, between(5, 12), true, v < 128);
        }
        raid = Math.max(0, raid - dt);
        for (let n = drops.length - 1; n >= 0; n--) { const d = drops[n]; d.fall += 620 * dt; d.v += d.fall * dt; if (d.v >= d.to) { d.e.remove(); drops.splice(n, 1); splat(d.u, d.to, d.size, d.stays, d.wall); } else d.e.setAttribute("transform", `translate(${d.u.toFixed(1)} ${d.v.toFixed(1)}) scale(${(d.size / 9).toFixed(2)} ${(d.size / 9 * (1 + d.fall / 900)).toFixed(2)})`); }
        for (let n = splats.length - 1; n >= 0; n--) {
          const s = splats[n]; if (s.done && s.stays) continue; s.age += dt; const t = Math.min(1, s.age / 0.28), slide = 1 - Math.exp(-s.age * 1.6);
          if (s.age < 4) { s.blob.setAttribute("transform", `scale(${(0.3 + 0.7 * t + 0.35 * Math.sin(Math.PI * t)).toFixed(2)} ${(0.3 + 0.7 * t).toFixed(2)})`); s.runs.forEach(r => r.e.setAttribute("d", `M${r.x.toFixed(1)} 0V${(r.long * slide).toFixed(1)}`)); } else s.done = true;
          if (!s.stays && s.age > 13) { s.g.setAttribute("opacity", Math.max(0, 1 - (s.age - 13) / 3)); if (s.age > 16) { s.g.remove(); splats.splice(n, 1); } }
        }
      };
      const BODY = new Path2D(birds[1].g.children[0].getAttribute("d")), WING = new Path2D(birds[1].g.children[1].getAttribute("d"));
      const swarm = () => {      // hundreds of birds for a couple of seconds, on a canvas so that it stays smooth
        const svg = king.g.ownerSVGElement, q = svg.getBoundingClientRect(), k = q.height / (2 * H), over = document.createElement("canvas"), pen = over.getContext("2d"), LAST = 2.1, GONE = 1.3, rand = (a, b) => a + (b - a) * Math.random(), W = innerWidth, T = innerHeight, dpr = Math.min(2, devicePixelRatio || 1);
        over.width = W * dpr; over.height = T * dpr; over.setAttribute("aria-hidden", "true"); over.setAttribute("class", "swarm"); over.style.cssText = "position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:9"; document.body.append(over);
        const here = flock.filter(b => b !== king && !b.away), count = Math.round(clamp(W * T / 1600, 260, 900)), wide = Math.min(460, W * 0.6);
        const mob = Array.from({ length: count }, (_, n) => {
          const b = here[n], side = n % 4, p = b ? [q.left + q.width / 2 + b.p[0] * k, q.top + q.height / 2 + b.p[1] * k] : [side < 2 ? rand(0, W) : side === 2 ? -80 : W + 80, side > 1 ? rand(0, T) : side ? -80 : T + 80], near = n % 5 < 3;      // most mob the cursor, the rest fill the screen
          return { p, v: [rand(-200, 200), rand(-300, 0)], size: rand(1, near ? 2 : 3) * (W < 700 ? 0.72 : 1), wait: b ? rand(0, 0.15) : rand(0, 0.7), near, r: near ? 20 + wide * Math.random() : rand(0.1, 0.62), a: rand(0, 6.3), w: rand(1.6, 3.6) * (Math.random() < 0.5 ? -1 : 1), beat: rand(22, 34), top: rand(1100, 1900), face: 1 };
        }).sort((a, b) => a.size - b.size);
        flock.forEach(b => { if (b !== king) { b.away = LAST + rand(0.4, 2); b.g.setAttribute("opacity", 0); } }); angry = LAST + 2; raid = 2.4; const plops = [];
        let before = performance.now(), age = 0;
        const run = now => {
          const dt = clamp((now - before) / 1000, 0, 0.05); before = now; age += dt; if (!svg.clientHeight) { age = Math.max(age, LAST); angry = Math.min(angry, 1); flock.forEach(b => { b.away = Math.min(b.away, 1); }); raid = 0; }
          pen.setTransform(1, 0, 0, 1, 0, 0); pen.clearRect(0, 0, over.width, over.height); pen.lineWidth = 1.4; pen.lineJoin = "round"; pen.strokeStyle = INK;
          const ease = 1 - Math.exp(-6 * dt);
          for (const m of mob) {
            if (age < m.wait) continue; m.a += m.w * dt; let to;
            if (age > LAST) { const d = [m.p[0] - W / 2, m.p[1] - T / 2 - 1], n = Math.hypot(...d) || 1; to = [m.p[0] + d[0] / n * 900, m.p[1] + d[1] / n * 900 - 200]; }
            else to = m.near ? [mouse[0] + m.r * Math.cos(m.a), mouse[1] + 0.8 * m.r * Math.sin(m.a * 1.3)] : [W / 2 + W * m.r * Math.cos(m.a * 0.7), T / 2 + T * m.r * Math.sin(m.a * 0.9 + m.r * 9)];
            const dx = to[0] - m.p[0], dy = to[1] - m.p[1], far = Math.hypot(dx, dy) || 1, go = Math.min(m.top, far * 5);
            m.v[0] += (dx / far * go - m.v[0]) * ease; m.v[1] += (dy / far * go - m.v[1]) * ease; m.p[0] += m.v[0] * dt; m.p[1] += m.v[1] * dt;
            if (Math.abs(m.v[0]) > 60) m.face = Math.sign(m.v[0]);
            if (m.p[0] < -90 || m.p[0] > W + 90 || m.p[1] < -90 || m.p[1] > T + 90) continue;
            const turn = clamp(m.v[1] / 22, -30, 30) * Math.PI / 180, c = Math.cos(turn) * m.size * dpr, z = Math.sin(turn) * m.size * dpr;
            pen.setTransform(m.face * c, z, -m.face * z, c, m.p[0] * dpr, (m.p[1] + 4 * Math.sin(age * 9 + m.a)) * dpr);
            pen.fillStyle = "#b9bfc6"; pen.fill(BODY); pen.stroke(BODY);
            pen.translate(0, -4); pen.scale(1.3, 2.6 * Math.sin(age * m.beat + m.a) || 0.01); pen.fillStyle = "#7f8992"; pen.fill(WING); pen.stroke(WING);
          }
          if (age > 0.3 && age < LAST + 0.4) for (let n = Math.floor(150 * dt + Math.random()); n > 0; n--) { const m = mob[Math.floor(Math.random() * mob.length)]; if (age > m.wait) plops.push({ x: m.p[0], y: m.p[1] + 6 * m.size, v: 60, r: 2.2 * m.size }); }
          pen.setTransform(dpr, 0, 0, dpr, 0, 0); pen.fillStyle = POO; pen.lineWidth = 1;
          for (const o of plops) { o.v += 1300 * dt; o.y += o.v * dt; if (o.y > T + 40) continue; pen.beginPath(); pen.ellipse(o.x, o.y, o.r, o.r * (1.3 + o.v / 700), 0, 0, 7); pen.fill(); pen.stroke(); }
          if (age < LAST + GONE) requestAnimationFrame(run); else { over.remove(); settle(); }
        };
        requestAnimationFrame(run);
      };
      /* Once there has been a swarm, one of them stays behind. It stands on the top right corner of the black box, whatever slide is showing. */
      let lodger = null;
      const settle = () => {
        if (lodger) return;
        const box = document.querySelector(".stage"), nest = document.createElementNS(NS, "svg"), g = birds[1].g.cloneNode(true), TAU = Math.PI * 2, title = document.createRange(); lodger = nest; title.selectNodeContents(document.querySelector("h1"));
        nest.setAttribute("aria-hidden", "true"); nest.setAttribute("class", "lodger"); nest.setAttribute("viewBox", "-110 -60 130 60"); nest.style.cssText = "position:absolute;right:0;bottom:100%;top:auto;left:auto;margin:0;overflow:visible;pointer-events:none;z-index:7;fill:none;stroke-linecap:round;stroke-linejoin:round;cursor:default";
        g.setAttribute("opacity", 0); nest.append(g); box.append(nest);
        const put = (into, tag, a) => { const e = document.createElementNS(NS, tag); for (const n in a) e.setAttribute(n, a[n]); into.append(e); return e; };
        const [skin, wing, legs] = g.children, body = document.createElementNS(NS, "g"); g.prepend(body); body.append(skin, wing);
        put(body, "path", { d: "M12.5 -10.5h0", stroke: "#17110f", "stroke-width": 2.6 }); const brow = put(body, "path", { d: "M8.5 -15.5L15 -12.5", stroke: "#17110f", "stroke-width": 2.2, opacity: 0 }), hit = put(g, "circle", { cx: 1, cy: 0, r: 23, fill: "#fff", "fill-opacity": 0, stroke: "none" }); hit.style.cssText = "pointer-events:all;cursor:pointer;touch-action:manipulation";
        const talk = put(nest, "g", { opacity: 0 }), bubble = put(talk, "path", { fill: "#fff", stroke: "#17110f", "stroke-width": 1.6 }), words = put(talk, "text", { "text-anchor": "middle", style: "font-size:11px;font-weight:700;fill:#17110f" });
        const CROSS = ["Oi.", "Do you mind?", "I live here now.", "Coo off.", "Right. That’s it."], small = matchMedia("(max-width:800px)");
        let x = -20, to = -20, way = -1, age = 0, wait = 1.5, peck = 0, walk = 0, before = performance.now(), mad = 0, pokes = 0, strain = 0, urge = 5, volley = 0;
        const size = () => { nest.style.width = small.matches ? "137px" : "195px"; nest.style.height = small.matches ? "63px" : "90px"; }; size(); small.addEventListener("change", size);
        const reach = () => { const q = box.getBoundingClientRect(), unit = nest.clientWidth / 130 || 1; return clamp(47 - (q.right - title.getBoundingClientRect().right - 6) / unit, -300, -8); };      // as far along as the title lets it
        const drop = () => {      // off the back, in front of everything and out of the bottom of the page
          const { over, tall } = pageLayer(nest), q = nest.getBoundingClientRect(), unit = q.width / 130, px = q.right + scrollX - (20 - (x - way * 18)) * unit + (volley ? (Math.random() - 0.5) * 26 : 0), e = put(over, "path", { d: "M0 -9C1 -4 4 -1 4 2A4 4 0 0 1 -4 2C-4 -1 -1 -4 0 -9Z", fill: POO, stroke: "#17110f", "stroke-width": 0.9 }), big = (1.5 + Math.random() * 0.7) * Math.max(0.85, unit / 1.5); let y = q.bottom + scrollY - 9 * unit, v = 40, last = performance.now(); over.classList.add("dropping");
          const fall = now => { const dt = clamp((now - last) / 1000, 0, 0.05); last = now; v = Math.min(900, v + 760 * dt); y += v * dt; e.setAttribute("transform", `translate(${px.toFixed(1)} ${y.toFixed(1)}) scale(${big.toFixed(2)} ${(big * (1 + v / 1100)).toFixed(2)})`); if (y < tall + 30) requestAnimationFrame(fall); else over.remove(); };
          requestAnimationFrame(fall);
        };
        hit.addEventListener("click", e => {
          e.stopPropagation(); if (age < 1.5) return; const n = pokes++ % CROSS.length; mad = 1.9; peck = 0; to = x; words.textContent = CROSS[n]; way = -way;
          if (n === CROSS.length - 1) volley = 14; else strain = 0.3;
        });
        const live = now => {
          const dt = clamp((now - before) / 1000, 0, 0.05); before = now; age += dt; const land = Math.min(1, age / 1.5), e = 1 - (1 - land) ** 2; let y = 0, bob = 0, tip = 0, squat = 0;
          if (land < 1) { y = -230 * (1 - e) ; tip = 12 * (1 - e); wing.setAttribute("transform", `translate(0 -4) scale(1.3 ${(2.6 * Math.sin(age * 27)).toFixed(2)})`); legs.setAttribute("opacity", land > 0.8 ? 1 : 0); }
          else {
            legs.setAttribute("opacity", 1); wing.setAttribute("transform", mad > 0 ? `translate(0 -4) scale(1.3 ${(2.4 * Math.sin(age * 34)).toFixed(2)})` : "");
            if (mad > 0) { mad -= dt; y = -7 * Math.abs(Math.sin(mad * 9)); tip = 7 * Math.sin(age * 40); }
            else if (strain <= 0 && Math.abs(to - x) > 0.5) { way = Math.sign(to - x); x += way * Math.min(Math.abs(to - x), 24 * dt); walk += dt * 13; bob = -1.2 * Math.abs(Math.sin(walk)); tip = 5 * Math.sin(walk); }
            else if (peck > 0) { peck -= dt; tip = 30 * Math.max(0, Math.sin((1.2 - peck) * TAU / 0.6)); }
            else if ((wait -= dt) < 0) { wait = 0.8 + 2.6 * Math.random(); const pick = Math.random(), far = reach(); if (pick < 0.6) to = clamp(x + (Math.random() < 0.5 ? -1 : 1) * (15 + 80 * Math.random()), far, -5); else if (pick < 0.85) peck = 1.2; else way = -way; }
            if (x < reach() - 1) { x = to = reach(); }
            if (volley > 0) { const was = Math.ceil(volley); volley = Math.max(0, volley - dt * 9); if (Math.ceil(volley) < was) drop(); }
            else if (strain > 0) { strain -= dt; squat = Math.sin(Math.PI * clamp(1 - strain / 0.6, 0, 1)); if (strain <= 0) drop(); }
            else if ((urge -= dt) < 0) { urge = 4 + 6 * Math.random(); strain = 0.6; }
          }
          const s = 1.15 * (mad > 0 ? 1.22 : 1), fly = land < 1 ? 150 * (1 - e) : 0, cross = mad > 0;
          g.setAttribute("opacity", 1); g.setAttribute("transform", `translate(${(x - fly).toFixed(2)} ${(y - 13 * s).toFixed(2)}) scale(${(land < 1 ? 1 : way) * s} ${s})`); body.setAttribute("transform", `translate(0 ${(bob + 2.5 * squat).toFixed(2)}) rotate(${(tip + 9 * squat).toFixed(1)} 2 6)`);
          brow.setAttribute("opacity", cross ? 1 : 0); skin.setAttribute("fill", cross ? "#f08a7c" : "#b9bfc6"); wing.setAttribute("fill", cross ? "#cf5a4c" : "#7f8992");
          talk.setAttribute("opacity", cross ? 1 : 0); if (cross) { const w = words.textContent.length * 5.9 + 14, mx = Math.min(x, 17 - w / 2); words.setAttribute("x", mx); words.setAttribute("y", -57); bubble.setAttribute("d", `M${mx - w / 2} -70H${mx + w / 2}V-51H${x + 5}L${x + 1} -45L${x - 4} -51H${mx - w / 2}Z`); }
          const step = Math.abs(to - x) > 0.5 && land === 1 && !cross && strain <= 0 ? 2.8 * Math.sin(walk) : 0; legs.setAttribute("d", `M0 5L${step.toFixed(1)} 12M4 5L${(4 - step).toFixed(1)} 12`);
          requestAnimationFrame(live);
        };
        requestAnimationFrame(live);
      };
      const escape = b => {
        const { over, k, wide, tall, at } = pageLayer(b.g.ownerSVGElement), copy = b.g.cloneNode(true), [x0, y0] = at(...b.p), way = r() < 0.5 ? -1 : 1, x2 = way < 0 ? -70 : wide + 70, y2 = clamp(y0 - 260 + 620 * r(), 60, tall - 60), y1 = Math.min(tall - 40, y0 + (150 + 260 * r()) * k), x1 = x0 + way * wide * 0.08;
        copy.children[1].setAttribute("transform", ""); copy.children[2].setAttribute("opacity", 0); over.append(copy); b.away = 4 + 3 * r(); b.g.setAttribute("opacity", 0);
        const long = Math.max(1.6, (Math.hypot(x1 - x0, y1 - y0) + Math.hypot(x2 - x1, y2 - y1)) / 330); let before = performance.now(), t = 0;
        const fly = now => {
          t += clamp((now - before) / 1000, 0, 0.05) / long; before = now; const u = 1 - t, x = u * u * x0 + 2 * u * t * x1 + t * t * x2, y = u * u * y0 + 2 * u * t * y1 + t * t * y2 + 5 * Math.sin(t * long * 9), rise = (2 * u * (y1 - y0) + 2 * t * (y2 - y1)) / wide;
          copy.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(way * k * (1.15 + 0.9 * t)).toFixed(3)} ${(k * (1.15 + 0.9 * t)).toFixed(3)}) rotate(${clamp(rise * 45, -28, 28).toFixed(1)})`);
          copy.children[1].setAttribute("transform", `translate(0 -4) scale(1.3 ${(2.6 * Math.sin(t * long * 24)).toFixed(2)})`);
          if (t < 1) requestAnimationFrame(fly); else over.remove();
        };
        requestAnimationFrame(fly);
      };
      return { home: () => [0, 40], draw(s, x, y, dt, active) {
        if (half !== s.half) {
          half = s.half; const wide = half > 420, k = wide ? 0.9 : 0.66, py = 160 - 200 * k, edge = wide ? half - 125 : half - 20;
          portico.setAttribute("transform", `translate(0 ${py}) scale(${k})`); mess.setAttribute("transform", `translate(0 ${py}) scale(${k})`); scale = k; low = half / k - 8; ground.setAttribute("d", `M${-edge} 160H${edge}`);
          spots = [[-150, -57], [-60, -83], [100, -72], [-280, -24], [-225, -24], [250, -24], [295, -24], [-120, 143], [-190, 156], [40, 130], [150, 169], [-40, 182], [215, 182]].map(([u, v]) => [u * k, py + v * k - 12, 0]);
          for (let gap = 60; spots.length < (wide ? 38 : 24);) { const p = [(r() * 2 - 1) * edge, 160 + r() * 48, 1]; if (spots.every(q => Math.hypot(p[0] - q[0], 2 * (p[1] - q[1])) > gap)) spots.push(p); else gap *= 0.99; }
          flock = birds.slice(0, wide ? 26 : 14); birds.forEach((b, i) => b.g.setAttribute("opacity", i < flock.length ? 1 : 0));
          const order = spots.map((_, n) => n).sort(() => r() - 0.5); flock.forEach((b, i) => { b.spot = order[i]; b.p = [...spots[b.spot]]; b.t = 1; b.away = 0; b.way = r() < 0.5 ? -1 : 1; });
          const front = spots.map((_, n) => n).filter(n => spots[n][2] && Math.abs(spots[n][0]) < edge * 0.7 && !flock.some(b => b.spot === n)); if (front.length) { king.spot = front[0]; king.p = [...spots[king.spot]]; }
        }
        time += dt; bored -= dt; angry = Math.max(0, angry - dt);
        if (!still.matches) {
          digest(dt); urge -= dt;
          if (urge <= 0 && !angry) { urge = between(0.2, 0.7); const ready = flock.filter(b => !b.away && !b.strain), high = ready.filter(b => b.t < 1 || !spots[b.spot][2]), from = high.length && Math.random() < 0.65 ? high : ready; if (from.length) from[Math.floor(Math.random() * from.length)].strain = 0.55; }
        }
        const close = active ? Math.hypot(s.gx - king.p[0], s.gy - king.p[1] + 6) : 999, reach = half > 420 ? 34 : 46;
        if (!angry && close > reach + 30) armed = true;      // one swarm per visit, however long the cursor stays
        if (armed && !angry && close < reach && !still.matches) { armed = false; swarm(); }
        if (bored <= 0 && !still.matches) { bored = 5 + 4 * r(); const b = flock[Math.floor(r() * flock.length)]; if (b !== king && !b.away && b.t >= 1) escape(b); }
        flock.forEach((b, i) => {
          if (b.away) {             // a new one flies in from the side to take its place
            b.away -= dt; if (b.away > 0) return;
            b.away = 0; const side = r() < 0.5 ? -1 : 1; b.from = [side * (half + 30), -120 + 160 * r()]; b.p = [...b.from]; b.t = 0; b.way = -side; b.long = 1.1 + Math.abs(b.from[0] - spots[b.spot][0]) / 420; b.g.setAttribute("opacity", 1);
          }
          if (b !== king && active && b.t >= 1 && !still.matches && flock.filter(o => o.away).length < 3 && Math.hypot(x - b.p[0], y - b.p[1]) < 75 && r() < 0.25) { escape(b); return; }
          if (b !== king && b.t >= 1 && !still.matches && (active && Math.hypot(x - b.p[0], y - b.p[1]) < 75 || r() < dt * 0.025)) {
            const free = spots.map((_, n) => n).filter(n => !flock.some(o => o.spot === n) && (!active || Math.hypot(x - spots[n][0], y - spots[n][1]) > 110));
            if (free.length) { b.spot = free[Math.floor(r() * free.length)]; b.from = [...b.p]; b.t = 0; b.way = spots[b.spot][0] < b.p[0] ? -1 : 1; b.long = 0.7 + Math.hypot(spots[b.spot][0] - b.p[0], spots[b.spot][1] - b.p[1]) / 420; }
          }
          const up = b.t < 1, q = spots[b.spot];
          if (up) { b.t = Math.min(1, b.t + dt / b.long); const e = b.t * b.t * (3 - 2 * b.t); b.p = [b.from[0] + (q[0] - b.from[0]) * e, b.from[1] + (q[1] - b.from[1]) * e - 90 * Math.sin(Math.PI * e)]; b.since = time; }
          else if (q[2] && !still.matches) { const a = 0.5 + i % 4 * 0.1, w = time - (b.since || 0); b.p = [q[0] + 13 * Math.sin(w * a), q[1]]; b.way = Math.cos(w * a) < 0 ? -1 : 1; }
          let squat = 0;
          if (b.strain) {           // a little squat and a shake, then away it goes
            b.strain = Math.max(0, b.strain - dt); squat = up ? 0 : Math.sin(Math.PI * Math.min(1, (0.55 - b.strain) / 0.55));
            if (!b.strain) { const py = 160 - 200 * scale, u = (b.p[0] - b.way * 17) / scale, v = (b.p[1] + 5 - py) / scale, top = roof(u), floor = between(136, 196); if (!up && q[2]) poop(u, v, v + 9 / scale, between(3.5, 5), false, false); else if (v < top - 4 && Math.random() < 0.5) poop(u, v, top + 3, between(4, 7), false, top < 100); else if (v < 60 && Math.abs(u) < 300 && Math.random() < 0.4) poop(u, v, between(Math.max(v + 30, -10), 110), between(4, 7), false, true); else poop(u, v, floor, between(4, 7), false, false); }
          }
          const nod = up ? 0 : 1.6 * Math.max(0, Math.sin(time * 5 + i * 2)) * (Math.sin(time * 0.8 + i) > 0 ? 1 : 0);
          b.g.setAttribute("transform", `translate(${b.p[0].toFixed(1)} ${(b.p[1] + nod + 3 * squat).toFixed(1)}) scale(${b.way * (b === king ? 1.6 : 1.15)} ${(b === king ? 1.6 : 1.15) * (1 - 0.16 * squat)}) rotate(${(squat * (9 + 5 * Math.sin(time * 45))).toFixed(1)})`);
          b.wing.setAttribute("transform", up ? `translate(0 -4) scale(1.3 ${(2.6 * Math.sin(time * 26 + i)).toFixed(2)})` : ""); b.legs.setAttribute("opacity", up ? 0 : 1);
        });
        return !still.matches;
      } };
    },

    /* A short game on the Voronoi cells: a pass goes to whoever is closest to where it lands, which is whoever's cell it lands in.
       Nobody playing? Then it plays itself. */
    football(add) {
      const cellsOurs = add("path", { fill: "#2f8a55", "fill-opacity": 0.5, stroke: "none" }), has = add("path", { fill: "#fff", "fill-opacity": 0.3, stroke: "none" }), cells = add("path", { "stroke-width": 1.2, opacity: 0.5 });
      const DEEP = 66, REACH = 88, zone = add("path", { fill: "#3dff8b", stroke: "#3dff8b", "stroke-width": 2.6, "stroke-dasharray": "2 9" }), strike = add("text", { "text-anchor": "middle" }), pitch = add("path", { "stroke-width": 2.6 }), net = add("path", { "stroke-width": 7, stroke: "#3dff8b" }), aimLine = add("path", { "stroke-width": 3, "stroke-dasharray": "2 9" });
      const solid = add("path", { "stroke-width": 21 }), rings = add("path", { "stroke-width": 21 }), holes = add("path", { "stroke-width": 14, class: "hollow" }), glow = add("path", { "stroke-width": 5 }), secs = add("text", { "text-anchor": "middle" }), ball = add("circle", { r: 7.5, fill: "#ffd84d", stroke: "#111", "stroke-width": 3 });
      const OVER = "stroke:#111;stroke-width:10px;paint-order:stroke;", red = add("rect", { fill: "#ff2416", stroke: "none", opacity: 0 }), say = add("text", { "text-anchor": "middle", style: OVER + "font-size:34px" }), tally = add("text", { style: OVER + "font-size:24px" }), press = presses(ball);
      const TEAM = [[-0.95, 0], [-0.62, -0.7], [-0.68, -0.24], [-0.68, 0.26], [-0.6, 0.72], [-0.3, -0.42], [-0.38, 0.04], [-0.28, 0.5], [0.2, -0.66], [0.3, 0.08], [0.16, 0.7]], FEW = [0, 1, 4, 6, 8, 10], h = 205, r = random(3);
      let half = 0, w, n, base, men, b, time = 0, goals = 0, passes = 0, word = "", hold = 0, idle = 0, hands = 0, was = false;
      const to = (m, x, y, v, dt) => { const dx = x - m[0], dy = y - m[1], d = Math.hypot(dx, dy); if (d > 0.5) { const go = Math.min(d, v * dt); m[0] += dx / d * go; m[1] += dy / d * go; } };
      const gap = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), closest = (p, a, z) => { let k = a; for (let i = a; i < z; i++) if (gap(men[i], p) < gap(men[k], p)) k = i; return k; };
      const limit = () => Math.max(1.8, 4 - 0.3 * goals), kick = () => { men = base.map((p, i) => [p[0] * w * (i < n ? 1 : 0.94) + (i < n ? 0 : 0.05 * w), p[1] * h]); b = { at: [...men[n > 6 ? 6 : 3]], who: n > 6 ? 6 : 3 }; passes = 0; idle = 1.2; hold = 0; b.clock = b.most = 5; };
      let bad = false; const over = (text, lost = false) => { word = text; bad = lost; hold = 1.5; b.dead = true; };
      const send = (p, shot) => { const from = [...b.at], d = gap(from, p); b = { at: from, from, to: p, t: 0, long: Math.max(0.18, d / (shot ? 620 : 430)), shot, by: b.who }; };
      return { home: () => [0, 0], draw(s, x, y, dt, active) {
        if (half !== s.half) { half = s.half; w = Math.min(half - 18, 430); const team = half > 420 ? TEAM : FEW.map(i => TEAM[i]); n = team.length; base = [...team, ...team.map(([a, c]) => [-a, -c * 0.9])]; press.length = 0; word = ""; kick(); }
        const size = half > 420 ? 1 : 0.72, mouth = 42, g = [s.gx, s.gy], playing = active || hands > 0; hands -= dt; if (playing && !was && !b.dead) { kick(); word = ""; } was = playing;
        const target = q => q[0] > w - DEEP && Math.abs(q[1]) < REACH ? [[w + 6, clamp(q[1], -mouth + 5, mouth - 5)], true] : [[clamp(q[0], 10 - w, w - 10), clamp(q[1], 10 - h, h - 10)], false];
        while (press.length) { const q = press.shift(); hands = 9; if (!hold && b.who !== undefined) send(...target(q)); }
        if (dt && (!still.matches || hands > 0)) {
          time += dt;
          if (hold > 0) { hold -= dt; if (hold <= 0) { hold = 0; word = ""; kick(); } }
          const lead = b.at[0] / w, chase = b.to ? closest(b.to, n + 1, 2 * n) : closest(b.at, n + 1, 2 * n), run = b.to && !b.shot ? closest(b.to, 0, n) : -1;
          men.forEach((m, i) => {
            const own = i < n, keeper = i === 0 || i === n; if (i === b.who) { if (!hold) to(m, w * 0.8, m[1] * 0.9, 20 * size, dt); return; }
            if (keeper) { if (i === n && b.shot) to(m, w - 10, b.to[1], 64, dt); else to(m, own ? 12 - w : w - 12, clamp(b.at[1] * 0.25, -28, 28), 40, dt); return; }
            if (i === run) { to(m, ...b.to, 135, dt); return; } if (i === chase && !hold) { to(m, ...(b.to || b.at), b.to ? 95 : playing ? Math.max(0, gap(m, b.at) - 22) / Math.max(0.05, b.clock) : 26 * size, dt); return; }
            const p = base[i]; to(m, clamp((p[0] + (own ? 0.16 + 0.42 * lead : 0.02 + 0.34 * lead)) * w + 16 * Math.sin(time * 0.7 + i * 2.4), 14 - w, w - 30), clamp(p[1] * h + 20 * Math.sin(time * 0.6 + i * 1.7), 14 - h, h - 14), 46 * size, dt);
          });
          for (let i = 0; i < 2 * n; i++) for (let j = 0; j < i; j++) { const d = gap(men[i], men[j]) || 1, room = 23; if (d < room && i !== b.who) { men[i][0] += (men[i][0] - men[j][0]) / d * (room - d) * 0.3; men[i][1] += (men[i][1] - men[j][1]) / d * (room - d) * 0.3; } }
          if (b.who !== undefined) {
            b.at = [men[b.who][0] + 9, men[b.who][1] + 5];
            if (!hold) {
              if (playing) { b.clock -= dt; if (b.clock <= 0) over("tackled!", true); }      // the nearest defender runs just fast enough to arrive at zero
              idle -= dt; if (!playing && idle <= 0) {          // the machine's turn: the most forward safe pass, or a shot
                idle = 0.9 + 0.5 * r(); const me = men[b.who];
                if (me[0] > w * 0.42) send([w + 6, me[1] > 0 ? -mouth + 6 : mouth - 6], true);
                else { const ok = men.slice(1, n).filter(m => m !== me && gap(m, me) > 40 && gap(m, me) < w * 0.8 && Math.min(...men.slice(n).map(o => gap(o, m))) > 25).sort((a, c) => c[0] - a[0]); if (ok.length) send([...ok[Math.floor(r() * Math.min(2, ok.length))]], false); }
              }
            }
          } else if (b.to && !b.dead) {
            b.t = Math.min(1, b.t + dt / b.long); b.at = [b.from[0] + (b.to[0] - b.from[0]) * b.t, b.from[1] + (b.to[1] - b.from[1]) * b.t];
            if (b.t === 1) {
              if (b.shot) { if (Math.abs(men[n][1] - b.to[1]) < 16) over("saved!", true); else { if (playing) goals++; over(`GOAL! ${passes} pass${passes === 1 ? "" : "es"}`); } }
              else { const k = closest(b.to, 0, 2 * n); if (k < n) { if (k !== b.by) passes++; b = { at: b.at, who: k }; b.clock = b.most = limit(); idle = 0.8; } else over("their zone, their ball", true); }
            }
          }
        }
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
        const [aim, shot] = target(g), live = active && b.who !== undefined && !hold;
        cellsOurs.setAttribute("d", cell.slice(0, n).join("")); cells.setAttribute("d", cell.join("")); has.setAttribute("d", live && !shot ? cell[closest(aim, 0, 2 * n)] : b.to && !b.shot ? cell[closest(b.to, 0, 2 * n)] : "M0 0");
        aimLine.setAttribute("d", live ? line([b.at, aim]) : "M0 0"); aimLine.setAttribute("opacity", live ? 1 : 0);
        solid.setAttribute("d", dots(men.slice(0, n))); rings.setAttribute("d", dots(men.slice(n))); holes.setAttribute("d", dots(men.slice(n)));
        pitch.setAttribute("d", `M${-w} ${-h}H${w}V${h}H${-w}ZM0 ${-h}V${h}M-52 0a52 52 0 1 0 104 0a52 52 0 1 0 -104 0M${-w} -105h${w * 0.27}v210h${-w * 0.27}M${w} -105h${-w * 0.27}v210h${w * 0.27}`);
        net.setAttribute("d", `M${w} ${-mouth}h13v${2 * mouth}h-13`); net.setAttribute("stroke-width", live && shot ? 11 : 7);
        zone.setAttribute("d", `M${w} ${-REACH}h${-DEEP}v${2 * REACH}h${DEEP}`); zone.setAttribute("fill-opacity", live && shot ? 0.65 : 0.3); strike.textContent = "shoot"; strike.setAttribute("transform", `translate(${w - DEEP + 28} 0) rotate(-90)`); strike.setAttribute("style", "font-size:22px;fill:#fff");
        const own = b.who !== undefined ? men[b.who] : [0, 999]; const f = b.who === undefined || hold || !playing ? 0 : clamp(b.clock / b.most, 0, 1), hue = b.clock < 1.2 ? "#ff5b4a" : "#ffd84d";
        glow.setAttribute("stroke", f ? hue : "#ffd84d"); glow.setAttribute("opacity", b.who === undefined ? 0 : 1); glow.setAttribute("d", line(range(0, f || 1, 40).map(u => [own[0] + 19 * Math.sin(2 * Math.PI * u), own[1] - 19 * Math.cos(2 * Math.PI * u)])));
        secs.textContent = f ? `${Math.max(0, b.clock).toFixed(1)}s` : ""; secs.setAttribute("x", clamp(own[0], 26 - w, w - 26)); secs.setAttribute("y", own[1] + (own[1] < -h + 62 ? 46 : -28)); secs.setAttribute("style", OVER + `font-size:${size < 1 ? 21 : 25}px;fill:${hue}`); ball.setAttribute("cx", b.at[0]); ball.setAttribute("cy", b.at[1]);
        const lift = b.to && !b.dead ? Math.sin(Math.PI * b.t) : 0; ball.setAttribute("r", 7.5 + 4 * lift);
        say.textContent = word || (active && !goals && !passes && b.who !== undefined ? "pass to a green zone, or shoot" : ""); say.setAttribute("y", word ? 12 : -h + 40); say.setAttribute("style", OVER + `font-size:${(word ? word.length < 9 && bad ? 56 : 38 : 24) * (size < 1 ? 0.75 : 1)}px;fill:${word && bad ? "#ff4b3e" : "#fff"}`);
        for (const [k, v] of Object.entries({ x: -half, y: -H, width: 2 * half, height: 2 * H, opacity: word && bad && playing && hold ? still.matches ? 0.25 : 0.12 + 0.4 * Math.max(0, Math.sin((1.5 - hold) * 4 * Math.PI)) : 0 })) red.setAttribute(k, v);      // two flashes a second, slow enough to be safe
        tally.textContent = goals ? `Goals ${goals}` : ""; tally.setAttribute("x", 12 - w); tally.setAttribute("y", h - 12);
        return !still.matches || hands > 0;
      } };
    },
    /* A small convolutional network that guesses what has been drawn. It learned from made-up doodles, see doodles/train.py.
       The drawing is shrunk to 24 by 24 dots, then: 8 filters, halve, 16 filters, halve, and one weighted vote per answer. */
    doodle(add, box, wake) {
      const NET = "CwH7gR/22/kf6vkFA/jQ8/Xr/wcM5DADickICQ3uRfEFLBAn/5IPAdrzDrQe69YELQMH0hv2RQxd+9P1+xg32QwJEyvZAhf2mxkhLfOyzvjqM9ueRR0e5NkmJs4iC062LDXLCOQ0DOFQQcv5AN+839xKFCbmn973D8TS6E0DGhrLxwD0CS4WB/rXDOnnUq3uNMbrJfDd4Pr0zNtV6brpDAgI+eEvNiEY9uAb5Rc1xU/qwSUeEB/ybRDM7hTU4QA/E7rrABXa8hOsJX8A1gDUT0T71wbMHfAZ8wX2B//6/hXTEiIX5gbgMAb78cgQ4gHz/QXa9rvz0+YKExLlJ8wN/O7vEwP//AQU9fXw/fAb4ib37+bu3Prl+c0Q8egWGuwIK93j8MkaATXTDtcXIAUQDuIX5/4b3foEB8QZDhUL3Q/g4SgI9//YBw/81Prq8Pr7ES8NCQby+hEP+NwS5QHqBeoeCRjo8cfMJhLfAxj958fcOtYD6wvmyRkFIuoKBAfq5RIMDf4bKBoM4v398wQa4iTlC+vz/eoXvf3wIOv8BBAIL7z/89sLLu3oHP4Y/voE4uIU6hX9BfUS9BIAC/blAgTdLyMVGRH5FTIUDRABB/biEygKMhkP/wnj3PwE+QHzCdcYEf0k7fkMG/0TJQYN964M0/QI9/vP//0X5vX19g7c+hwNA/kLyfnU9/D09BXsERnmFRTzFy7c2PP27wQN7wAtCg4MCQIe9i37BxMT4cj/3QT7A+3/7/IUKRns4PsNJeYTHvAkAtPa/wYcMPz9xgzx8u3bCukrAQLXEN78FvbqDzTtFurV+NTn+rn45fQa6gsQD/P18QUJAt4DFNj/CernANDz7wwO/PP2ChPt6Qb6EeH9wA4cA9X0E8jz4A/++OD46uMH9Pv/6eAV6xP3B/QR7DPutPj4Fc7uG/0Z4fL44/AA9gbhzP4A/+zTIvk3Ix70NuAHAfgj7bMb0/MbCvYVEP790/n06vcIwfjV4yG6JeYH37/yBxUI6O/xzRb69BjeyvwG+xbmsxsB9u76oPyd9uXzCgIK4/jiJeEe3v36+u7s4/EhDBHb3ekBHxABDf7b7BnoBBHy+x0a+DnK3QYCEu0L/+jnCv8Z5xH25xHbFN0aEiQK5wPM8Q4ZCBzvHfID0w3SzP78AQAIBQwH1c7t0gjquPkD9vgM9RMNJgUEGOnm0f8V/s6vDf4H6/sFBuPz5wMeLivu5PwB6QgHDgPuBusdHe8Q+uvrBfrjAwUdAQrOB+IG/QAFIRP49uDSBv8K/vwW/ucI+gYGHfMJ3frOFgzYGULuAgz4/NTgGAf9/wwODyYdHvT+3PPN5+RU1PoM/MP4GPH0E+UC2b329woMCMUR7N/gBtnyAALs6x0W/OYX/fINAvbc68jtFSX2CPLfDdjeFYsm9/Lewgfo8v0W/gvj1+PqJeYZ+eIZBvURDvkWK/w2/OkcGOHXB/sA9+8ZIu3yMdgp1dLz3v5EE+4g/SZO7yMRESgH99QJ7SrO+xEH6+H2Au8J1v/o0xMCCO3zBxIABeb4zCDqEqrK0AHl0v8GGOAEGPz6HdD3Cg/iv+rrC+UXgSPgB+7e3vz7Cg0GCf/gxxH+7Djt9xHkyxj7BAwUDQEVBS339eQX/xUGw+4iDPAF0SfG6/wr1UTvExrlAxAIEf4DAwz75CgI2fr5+OXt1cDwEgAe8B4eHAIF3QvE7SEX5wbYxQsD1SkNCtzu1xESBNoRDwgSGukF5vrK9a8l8+zPPtjFFBbUAfoaFvTf2QfhFPAO/z7zDt/S/BoPAyX7DQz6JPvy+yPe9pOZwqCRoKXg9X8SsyXGCN/i3t/2OfMk5R4WEiIpGBMXwOrn0gLgA/wCBPgGuxrMBuQVEhEBA/8P8tIG7goU4vf7/wT9BOL8ExIACgLm/fXzIRD1Euvl/hD4+f7tIgr64ektEPUqEAolAfuN6gLDxd8OEREJ7fX33ATy/PLc0+/xERoeAfz+DhL8Bgb/1eP9AQEJ9en69wD8Hhbq9gEPBeYG+wAEBxXVDgERCf//CAYDE/fvEggJCfwK7P/KDhMR5/LrCfUN7wcRLsr32x353QTj6+z7Kgr96BLwDAr6/fz67+/qFBIIEhro6+fm/yft/gwZF/7p+vX3BBD9Gg778/kN+AHuDg38DQzpAPbs8/71BxLs7gQMCAf82P7QHBbw9PQqFBcXHA4eHA2t1g++0dsQERMQ2OT02f0K+Pj4+f8NBfwJA+zu4/ns8PLu9NY0Gfct8x7v+hDqJf8c+AjoCu3pAuoG7wjo3f8r2yX8+gPzCez/FvYJEf8Q7vYFE9gc5QrU7/sRAwQCA/8G8iXuA/zz8gHr7xL8BwgEEQX+CQsDygTkAPwUEgbo+fb8LQMHH+wVIwjyBQD3FwEHHREOBgH38fj7JhH5Cwj4/gH4AP8EDAjuBwD7/wMWFwwD5en3CMbz8gIMHx0Q5gjB7f/D/vQLBgYO7dv85PsK7AT79/sN6AQL7fQG5gH/9P4BF8Mb+x4G6xrtAgnvCBAE/xfPE+oFCw4MzQnsz+QUCh4S3wnm8gjyCw7uEgwFBgMG48ou9NgVyQjW2PPpDgUfDgAeAxACBwn81/zwEvntFhICBAEM8vLT9Q8f/+rr4vEGRBDyAwEi+gEDCgYE4/H6CAAG+Pn28ObvJPoKFggGCA77AQICEwvpEQLk9RAHAwQILvrFBfv1B/UhEQcY5tjs6/H1/wkOCQgM/fD77vYA9Pbw1+bi6fQbAwYTARQJ/AYZCdQlxNvF9Q4A/AICCgbtBw0J7Pb0/vz68vbj6hAWBAgK+AT36w4H8OkoGgQHDw0I2OsG+P0A9fEECggC4gP+AQcmF/Ps+gABB/AX/wAIEQf2+wcE9gvu7vroFA4l4ewD6t3pFgIYHBsIBfkJ7+wW+P8c8vb/Bfz9BvjnBBb++v7t/O8EBugWHvUE9Qz3GggM+RHo+B/p3v0lAxQUztHM8PHU0/crGxMQzMr/6eTj9w4N+ucR4tYZ0NXV/Q77/Qv+/NsF+O4TA/T1/w32EAXoDQLl/OoCAwcMxQzj/87kDg0C8f/4Ff8L+PkT4wjk6eLS2CMlAg4xDf7z+PTt5fnfExgWAhv6B/wDD9sD+fn3Eg7yAQUC893+EB7uEQz99/H8+wvzDwf0EwX+7uv/Bg0VBCLt9AANFg4B9g7YENvh7AP8CQEB5BcJ4OXy7hToBfzs/x4Z4eHX2xr7BwkP7gYBAQ7Q6PoOCwwNBOnh+fYKAuYD/AcI4xIR++n16AD66OIF1/YjBBLp/hP0+gD6AQoKG+n2C/nv9PEM9/fqDuEUDQAJ/AETCvQHBPT+7gfx4wb08gss7/b9/QwBCf0Q9xoL9uzs8grz9P/z8f786QcJCCgC+gn/9wTeDeIa9SAJ+wbtChwbGQnnHfT28fcBFQcUGgfpDO0QBgwB/wLiHPDw9QL+BQIO+/QJAv3b9An6EwYN/e8GBNLc5g0K/Q8D9MbnBhmr/iELDQoRBO3d+fYH9PT+/vgT4hUK+fkA9gXv9fv+Dw06CADf7hMT7QryBwrsGRPnEOrq/gH78Q22Jgj5ABD96wnh5RUGzg8DBxsF9xAP8gMJ4Ov5CPTiBcwM0AAIEQryGRfw/QT9D9f9DQsA8BP/9f8BDQji/AoaAAAMBQsB/AYVFOXh6/YLAQsM/NgJ5vL5CgMDBP3y8/nzCgYJBgvp+PkFB/0MEwz3+wsBBwflGRLkAesG9+olBAAT79De3+L3DQsSCQgK6c774dzz7vUn3/oc7uUU6fXmAxLgAvgL5CEd+xD0BPnx+QsBHPITExLm+/rn9fjz7usLERMVGxbm+fzz7RsG/wcj+A4CDAgG8ewa7vsD5uX9DP3w8gXkBOoQGPrhC/L4CegC8CQNChDZ/Af+/xz79BTr4Bb22PEGJt757B40HhQW4+TTDNUcEx0GCgHfGCAL/hToB9Xdyg8fBf7pDvn3+u3o+QAME/z39w4J/O7U6vj1/xz/+gD5AuXk7g9GDRAA4q/Q8tCu7yr6+w4A9+0m7Qb+HwfTJOom+dUS8e/YFwLxBA38D/7nC/z7/fUF1vAV6B/7+vP+DA34DsbN+QMVIPMi5SAZ4ur1+BML9gUK9/L1DgUL/PneCwgU9Qj+Adf3FPUF+gDsCRP77iboAxT0293/ARoZ4SLh7xoG+fbA9/8MGfjhDwkI9RT68PzlDx0hBgnlBwHrB+gS3PsJCggLB/flDAMV2uYS/gUX+/bcAf8I+h8N+v3iC/bSwAYICAQV9O/TAvYQB+IU+gXp+hcG6QXu9/izIxoJBfUi6ALBDg0ADtIPBwP7Hxbh5g7G/NwlEvX2ERDnJPYBGOr1DQMU+gvu9QYN3+jtCP0QGQcD+wEI9QvS+RAF9wv2AQz29/0I8w4F3eP9BSELDe4P4+cM/ewS5hoNAg3q8h8READIAObcNuQEBgQI8f71Ev0BBhEL+xHeB/rq8/oj/wPgBwQKAQHk/wztGez/+BAMBPDx8wMpJvAX9/vaA+3Z0CT+DQ0V/vDfCf3y/+8M8Qjs+QEO7/j37wUH/PvsCxADBBD9/vP39PQCAwP+/eflCwoa6MUY1AwWEPEL4/kq4ub/+BX/5APfAwzOFboe+Q4gBgXvF/zcER4I+t/57/zxDfXcAQcDEOTx6/cFAx7lDvD8AfXdDO8aBioDFu8ACCMZBxQA7tjxF+0I88oB5uz/GgT98gD99xXQE/oA9RXxDPzjGP8I+gIK9g32BhTa8hz2HN4A2u/97/0ICtTz5hTvDxk5AQX95bfp7d/a2P/69yAE9wQcwszbE//xAvsM/+8J+Q4OAugUEb34EOwV/vj3AgMGCsEZ6zb78QAT+PsRDN7l+xIM9g//4QzBB60V+vowG+sODgHeEhnsCxL6EfrlAgLzCgIR/gzt6Rwe9Qr1BRMCAAfy+AgO8vcI8Rnq4/7wBeUb/woEBxAPE9UG3P0M+uW5z00j1e4DLPTt1BMq9PXu/v7pAOgC1hQX4OcV/gYgEvUMz9f78+vsBggM/PkM/i0o1SPu6fT25+P42h7z5BjWDCYXCP0a/wu6HfTk3bgSABUXMgvxCwfxBgX5CPn24wv98swfAOAIHBEkDPPmSY/rB+MAFDPq8CIM9w0QCQAL3foL8ef/APUF6/XiFf0gAfor8LfSFRHy/xP8LAXl/hv18hfo7w0J4QcJ+Q8NBAH1DuoH4fMLFBvSH9788gP28+nX+hccCvr5FQH3FfUS0P8SBwzjC/oGB+/+66Ya+v0oDfAE7ej10gEX9xrhDAni7BgLzzD5EM/yC/zzGvco2xzXGBET9PICCOHhBxHMA9ALFvsZE/vtCOkL+gASGg3f8APgD8ARyNIW/hkZMwXJMrf8GBocAwPpBwYFyOsvAvsf5PkC3xD+Gvu/DgnbHAEYB/7sGOUYAP8J/u7R/QKeKwDJFRkNAAQFDBUMAvwCBQP9CgYM/PLPLC7RIPHk7BXyFPUS3v4jBvvmEgv1AvgZ4Qf3/xb1Bv0A3grRL40DAuYzH+wZBvUT99UaByDP9QDV+wf6DAkb6trw9toH3+IovhjDGAwaAu39Du8M+Q32Cu4M8vsSAe73ErwD9woJEAfbFfrCGNX5wiMd7yMf8RIQ1t0bAwwZ7fjr5QL7B8kEC84d/w3/FgL5CQ/4CgPPCgoVFwERFKQp/uYN/gTUDRXcL/Lb7uPoDQDqACcR9ev25+QhLvUg9/jIMgnlCbrpEPArKRIX3/335/DCIgAN8hH98f/Z/ggXGfz44RwQ79/zytckGxH91+wICQIICwXH9O0ECBP8QCfU28UF4dCV5RfozR7x4CMg1Q0NCQEH/gkDDevw4P8KA9wmJYTgER3u0QflCRy8G/De9CwY5xgwvgEM+gwLBf8I9v0E4eylOYESBOwVAAAgPvCrDT/Q2R3WHhcWHgQE3C3S/fp/xatDDMo=", SCALE = [0.0084196, 0.0041559, 0.0097896, 0.0032444, 0.0059837, 0.003475], N = 24;
      const SAYS = [
        ["Smiley face", "Hasn’t opened the problem sheet yet.", "Must be the weekend.", "Somebody’s had a kebab."], ["Sad face", "It’s just landed in Luton.", "Problem sheet due at noon.", "The kebab shop was shut."],
        ["Neutral face", "British for “having a great time”.", "“Not bad.” High praise.", "Nine o’clock lecture face."], ["Shocked face", "Just seen the rent in London.", "Just found out the exam is today.", "Somebody divided by zero."],
        ["Cat", "My dogs won’t like this.", "It’s already ignoring you."], ["Kebab", "Finally, some real art.", "Extra garlic sauce, please.", "Full marks. No further questions."],
        ["Wiener sausage", "Also a real thing in probability. Look it up.", "The network is very sure, and a bit hungry.", "It’s a sausage. Let’s all move on."], ["House", "£2,400 a month, bills not included.", "Zone 5. The living room is a bedroom.", "Nobody my age can afford this."],
        ["Heart", "Aww. It likes you too.", "Gale and Shapley would be proud."], ["Potato", "Or a circle, if you’re being kind.", "Needs a face. Or some butter."],
        ["Stickman", "Has skipped leg day.", "Me, walking out of an exam."], ["Scribble", "That’s my handwriting in lectures.", "Tate Modern will be in touch.", "My fluids notes, page 12."], ["No idea", "It’s only a small network. Be nice.", "Even I can’t tell."]
      ], SHORT = ["happy", "sad", "neutral", "shocked", "cat", "kebab", "sausage", "house", "heart", "potato", "stickman", "scribble"], K = SHORT.length;
      const bytes = Uint8Array.from(atob(NET), c => c.charCodeAt(0)), whole = new Int8Array(bytes.buffer); let from = 0;
      const [W1, B1, W2, B2, W3, B3] = [200, 8, 1152, 16, 256 * K, K].map((n, i) => { const w = Float32Array.from(whole.subarray(from, from + n), v => v * SCALE[i]); from += n; return w; });
      const shrink = strokes => {
        const all = strokes.flat(), xs = all.map(p => p[0]), ys = all.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), k = (N - 4) / Math.max(x1 - x0, y1 - y0, 1e-6), out = new Float32Array(N * N);
        for (const s of strokes) {
          const q = s.map(p => [(p[0] - (x0 + x1) / 2) * k + N / 2 - 0.5, (p[1] - (y0 + y1) / 2) * k + N / 2 - 0.5]);
          for (let i = 0; i < Math.max(1, q.length - 1); i++) {
            const a = q[i], b = q[i + 1] || a, dx = b[0] - a[0], dy = b[1] - a[1], l = Math.max(dx * dx + dy * dy, 1e-9);
            for (let y = Math.max(0, Math.floor(Math.min(a[1], b[1]) - 1)); y <= Math.min(N - 1, Math.ceil(Math.max(a[1], b[1]) + 1)); y++) for (let x = Math.max(0, Math.floor(Math.min(a[0], b[0]) - 1)); x <= Math.min(N - 1, Math.ceil(Math.max(a[0], b[0]) + 1)); x++) {
              const t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / l, 0, 1); out[y * N + x] = Math.max(out[y * N + x], clamp(1.35 - Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy), 0, 1));
            }
          }
        }
        return out;
      };
      const conv = (a, n, c, k, W, B) => { const m = n - k + 1, d = B.length, out = new Float32Array(m * m * d); for (let y = 0; y < m; y++) for (let x = 0; x < m; x++) for (let f = 0; f < d; f++) { let v = B[f]; for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) for (let h = 0; h < c; h++) v += a[((y + i) * n + x + j) * c + h] * W[((i * k + j) * c + h) * d + f]; out[(y * m + x) * d + f] = Math.max(0, v); } return out; };
      const halve = (a, n, c) => { const m = n / 2, out = new Float32Array(m * m * c); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) for (let h = 0; h < c; h++) { const at = ((y >> 1) * m + (x >> 1)) * c + h; out[at] = Math.max(out[at], a[(y * n + x) * c + h]); } return out; };
      const think = image => {
        const seen = conv(image, N, 1, 5, W1, B1), last = halve(conv(halve(seen, 20, 8), 10, 8, 3, W2, B2), 8, 16), votes = Array.from(B3, (b, k) => { let v = b; for (let i = 0; i < 256; i++) v += last[i] * W3[i * K + k]; return v; });
        const top = Math.max(...votes), e = votes.map(v => Math.exp(v - top)), sum = e.reduce((a, b) => a + b); return { seen, odds: e.map(v => v / sum) };
      };
      box.guess = strokes => think(shrink(strokes)).odds;

      const pad = add("rect", { "stroke-width": 2.6 }), hint = add("text", { "text-anchor": "middle" }), ink = add("path", { "stroke-width": 9 }), verdict = add("text"), jokes = [add("text"), add("text")], label = add("text"); hint.textContent = "draw something here"; label.textContent = "What it’s looking at";
      const bars = [0, 1, 2].map(() => ({ name: add("text"), back: add("rect", { fill: "#fff", "fill-opacity": 0.2, stroke: "none" }), bar: add("rect", { fill: "#3dff8b", stroke: "none" }), odds: add("text") }));
      const tiles = add("path", { fill: "#fff", "fill-opacity": 0.1, stroke: "none" }), glow = [0.3, 0.6, 1].map(o => add("path", { fill: "#3dff8b", "fill-opacity": o, stroke: "none" }));
      let strokes = [], drawing = false, area, size, stale = true, wait = 0, seen = null, odds = null, who = -1, line_ = "", turn = 0;
      box.addEventListener("pointerdown", e => {
        const svg = e.target.closest("svg"); if (!svg || e.button || !area) return;
        if (size.gx < area[0] || size.gx > area[1] || size.gy < area[2] || size.gy > area[3]) return;
        svg.setPointerCapture(e.pointerId); drawing = true; strokes.push([spot()]); stale = true; wake();
      });
      const spot = () => [clamp(size.gx, area[0] + 6, area[1] - 6), clamp(size.gy, area[2] + 6, area[3] - 6)];
      box.addEventListener("pointermove", () => { if (!drawing) return; const p = spot(), s = strokes[strokes.length - 1], q = s[s.length - 1]; if (Math.hypot(p[0] - q[0], p[1] - q[1]) > 4) { s.push(p); stale = true; } wake(); });
      for (const t of ["pointerup", "pointercancel"]) box.addEventListener(t, () => { drawing = false; stale = true; wake(); });
      box.querySelector("button").addEventListener("click", () => { strokes = []; odds = seen = null; who = -1; wake(); });
      return { home: () => [0, 0], draw(s, x, y, dt) {
        const wide = s.half > 420, next = wide ? [-s.half + 125, -s.half + 125 + Math.min(560, s.half * 0.8), -205, 205] : [-s.half + 12, s.half - 12, -218, 84];
        if (area && next.some((v, i) => v !== area[i])) { strokes = []; odds = seen = null; who = -1; }
        area = next; size = s; const [l, r, t, b] = area, L = wide ? r + 50 : l, R = wide ? s.half - 125 : r;
        const put = (e, text, px, py, font, fill = "#fff") => { e.textContent = text; e.setAttribute("x", px); e.setAttribute("y", py); e.setAttribute("style", `font-size:${font}px;fill:${fill}`); }, rect = (e, a, c, w, h) => { e.setAttribute("x", a); e.setAttribute("y", c); e.setAttribute("width", Math.max(0, w)); e.setAttribute("height", h); };
        wait -= dt; const big = strokes.length && (all => Math.max(...all.map(p => p[0])) - Math.min(...all.map(p => p[0])) + Math.max(...all.map(p => p[1])) - Math.min(...all.map(p => p[1])))(strokes.flat()) > 40;
        if (stale && big && (wait <= 0 || !dt)) {
          stale = false; wait = 0.09; ({ seen, odds } = think(shrink(strokes))); const top = odds.indexOf(Math.max(...odds)), now = odds[top] < 0.45 ? K : top;
          if (now !== who) { who = now; const list = SAYS[who]; line_ = list[1 + turn++ % (list.length - 1)]; }
        }
        rect(pad, l, t, r - l, b - t); put(hint, strokes.length ? "" : "draw something here", (l + r) / 2, (t + b) / 2 + 8, 22);
        ink.setAttribute("d", strokes.length ? strokes.map(p => p.length > 1 ? line(p) : dots(p)).join("") : "M0 0"); ink.setAttribute("opacity", strokes.length ? 1 : 0);
        const sure = odds ? Math.round(100 * Math.max(...odds)) : 0, room = wide ? Math.floor((R - L) / 11.4) : 60;
        put(verdict, !odds ? "" : who === K ? SAYS[K][0] : `${SAYS[who][0]}, ${sure}%`, L, wide ? -166 : 116, wide ? Math.min(46, (R - L) / 11) : 28, "#3dff8b");
        const words = odds ? line_.split(" ") : [], rows = ["", ""]; for (const w of words) { const n = !rows[1] && (rows[0] + w).length < room ? 0 : 1; rows[n] += (rows[n] ? " " : "") + w; }
        jokes.forEach((e, i) => put(e, rows[i], L, wide ? -128 + 28 * i : 141, wide ? 23 : 19));
        const order = odds ? odds.map((_, i) => i).sort((a, c) => odds[c] - odds[a]) : [0, 1, 5], tab = wide ? 105 : 74, W = wide ? Math.min(300, R - L - tab - 60) : 88;
        bars.forEach((e, i) => { const y0 = wide ? -52 + 32 * i : 172 + 22 * i, v = odds ? odds[order[i]] : 0; put(e.name, SHORT[order[i]], L, y0, wide ? 20 : 16); rect(e.back, L + tab, y0 - (wide ? 14 : 11), W, wide ? 14 : 11); rect(e.bar, L + tab, y0 - (wide ? 14 : 11), W * v, wide ? 14 : 11); put(e.odds, odds ? `${Math.round(100 * v)}%` : "", L + tab + W + 8, y0, wide ? 20 : 16); });
        const tile = wide ? 62 : 34, gap = tile + (wide ? 8 : 4), X = wide ? L : r - 4 * gap + 4, Y = wide ? 68 : 156, one = tile / 20, paint = ["", "", ""]; put(label, wide ? "What it’s looking at" : "", L, 54, 18);
        let base = ""; for (let f = 0; f < 8; f++) {
          const ox = X + (f % 4) * gap, oy = Y + (f >> 2) * gap; base += `M${ox} ${oy}h${tile}v${tile}h${-tile}Z`; if (!seen) continue; let top = 0; for (let i = f; i < 3200; i += 8) top = Math.max(top, seen[i]); if (top < 0.05) continue;
          for (let i = 0; i < 400; i++) { const v = seen[i * 8 + f] / top; if (v > 0.15) paint[v > 0.7 ? 2 : v > 0.4 ? 1 : 0] += `M${(ox + (i % 20) * one).toFixed(1)} ${(oy + Math.floor(i / 20) * one).toFixed(1)}h${one.toFixed(2)}v${one.toFixed(2)}h${-one.toFixed(2)}Z`; }
        }
        tiles.setAttribute("d", base); glow.forEach((e, i) => e.setAttribute("d", paint[i] || "M0 0"));
        return stale && big;
      } };
    },

    /* An arcade round: hit the lit number before the time runs out, on a board that starts to slide and then to spin. Three misses and it is over.
       Every dart misses by a normally distributed amount, and the ring, which shrinks and grows, is two standard deviations wide.
       The columns count how far left or right of the middle each dart landed, and the line is the shape to expect from every throw so far. */
    darts(add) {
      const ORDER = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5], MM = 1.09, BIN = 14, EDGE = 16, OVER = "stroke:#111;stroke-width:9px;paint-order:stroke;", LEFT = "\u2665\uFE0E", GONE = "\u2661\uFE0E";
      const board = add("g"), on = (tag, attrs) => { const e = add(tag, attrs); board.append(e); return e; }, press = [];
      /* A mouse throws on the click. A finger throws when it lets go: a quick tap goes where it landed, and holding on floats the ring up above the finger. */
      const svg = board.ownerSVGElement; let held = null;
      const place = e => { const q = svg.getBoundingClientRect(), u = 460 / q.height; return [(e.clientX - q.left - q.width / 2) * u, (e.clientY - q.top) * u - 230, 74 * u]; };
      const aim = () => [held.x, held.y - held.up * clamp((performance.now() - held.t - 160) / 160, 0, 1)];
      const hold = e => { const [x, y, up] = place(e); held = { x, y, up, t: held ? held.t : performance.now() }; };
      svg.addEventListener("pointerdown", e => { if (e.pointerType === "touch" && mode === "play") { held = null; hold(e); } else press.push(place(e)); });
      svg.addEventListener("pointermove", e => { if (held) hold(e); });
      svg.addEventListener("pointerup", e => { if (!held) return; hold(e); if (mode === "play") press.push(aim()); held = null; });
      svg.addEventListener("pointercancel", () => { held = null; });
      const WIDER = 0.75, wedge = (i, a, b, o = 0.5) => { const p = (r, t) => `${(r * MM * Math.sin(t)).toFixed(1)} ${(-r * MM * Math.cos(t)).toFixed(1)}`, l = (i - o) * Math.PI / 10, h = (i + o) * Math.PI / 10; return `M${p(a, l)}L${p(b, l)}A${b * MM} ${b * MM} 0 0 1 ${p(b, h)}L${p(a, h)}A${a * MM} ${a * MM} 0 0 0 ${p(a, l)}Z`; };
      const paint = (fill, odd, bands) => on("path", { fill, stroke: "none", d: ORDER.map((_, i) => i % 2 === odd ? bands.map(b => wedge(i, ...b)).join("") : "").join("") });
      paint("#efe6d2", 1, [[15.9, 99], [107, 162]]); paint("#262626", 0, [[15.9, 99], [107, 162]]); const lit = on("path", { fill: "#3dff8b", stroke: "none" }); paint("#c8372d", 0, [[99, 107], [162, 170]]); paint("#2f8a55", 1, [[99, 107], [162, 170]]);
      on("circle", { r: 15.9 * MM, fill: "#2f8a55", stroke: "none" }); on("circle", { r: 6.35 * MM, fill: "#c8372d", stroke: "none" });
      for (const r of [6.35, 15.9, 99, 107, 162, 170]) on("circle", { r: r * MM, "stroke-width": 1.2, opacity: 0.8 });
      const digits = ORDER.map((n, i) => { const t = i * Math.PI / 10, e = on("text", { "text-anchor": "middle", style: "font-size:17px" }); e.textContent = n; return { e, x: 204 * Math.sin(t), y: -204 * Math.cos(t) }; });
      const stuck = on("path", { "stroke-width": 7, stroke: "#111" }), pricks = on("path", { "stroke-width": 4, stroke: "#ffd84d" });
      const dart = into => { const g = add("g", { opacity: 0 }), put = (d, stroke, width, fill = "none") => g.append(add("path", { d, stroke, "stroke-width": width, fill })); into?.append(g); put("M0 0L5 13", "#ddd", 2.4); put("M5 13L14 37", "#111", 9); put("M5 13L14 37", "#c9a23a", 5.5); put("M14 37L19 50", "#eee", 2.6); put("M17 45L10 62L22 58L34 54L24 42Z", "#111", 2, "#ff7a45"); return g; };
      const fresh = dart(board), flying = dart(), ring = add("circle", { "stroke-width": 3.4, stroke: "#ffd84d" }), cross = add("path", { "stroke-width": 3, stroke: "#ffd84d" }), shout = add("text", { "text-anchor": "middle" });
      const heap = add("path"), bell = add("path", { "stroke-width": 3 }), base = add("path", { "stroke-width": 1.6 }), fuse = add("path", { "stroke-width": 8, stroke: "#ffd84d" });
      const words = ["left", "bullseye", "right"].map((t, i) => { const e = add("text", { "text-anchor": ["start", "middle", "end"][i] }); e.textContent = t; return e; }), task = add("text"), lives = add("text", { "text-anchor": "end" }), tally = add("text"), how = add("text", { "text-anchor": "middle" }), about = add("text", { "text-anchor": "middle" }), thumbs = matchMedia("(pointer: coarse)");
      let grow = 0;      // on a phone the board fills the box during a round, and makes room for the columns afterwards
      const r = random(Date.now() | 0), grid = range(-EDGE - 0.5, EDGE + 0.5, 132), expect = grid.map(() => 0);
      let mode = "ready", goal = 0, hits = 0, points = 0, hearts = 3, left = 0, best = 0, spin = 0, clock = 0, slide = 0, shot = null, darts = [], pile = [], flash = 0, cry = [0, 0, "", "#fff"], shake = 0, pause = 0;
      const count = (x, sd) => grid.forEach((b, i) => { expect[i] += BIN / sd / Math.sqrt(2 * Math.PI) * Math.exp(-(((b * BIN - x) / sd) ** 2) / 2); });
      const land = (x, from, sd, fall) => { pile.push({ bin: clamp(Math.round(x / BIN), -EDGE, EDGE), fall }); count(from, sd); };
      for (let i = 0; i < 80; i++) land(normal(r) * 26, 0, 26, 0);
      const worth = ([x, y]) => { const d = Math.hypot(x, y) / MM, turn = (Math.atan2(x, -y) / (2 * Math.PI) + 1) * 20, off = Math.abs((turn - goal + 50) % 20 - 10), n = mode === "play" && off <= WIDER ? ORDER[goal] : ORDER[Math.round(turn) % 20];      // the target is a bit wider than its real slice
        return d < 6.35 ? [50, "BULLSEYE!", 0] : d < 15.9 ? [25, "outer bull", 0] : d > 170 ? [0, "off the board", -1] : d > 162 ? [2 * n, `double ${n}!`, n] : d > 99 && d < 107 ? [3 * n, `TRIPLE ${n}!`, n] : [n, `${n}`, n]; };
      const limit = () => Math.max(2.6, 7 - 0.35 * hits), next = () => { let n; do n = Math.floor(r() * 20); while (n === goal); goal = n; left = limit(); };
      const lose = text => { hearts--; cry = [cry[0], cry[1], text, "#ff8a7d"]; flash = 1.2; if (hearts <= 0) { mode = "over"; best = Math.max(best, points); pause = 0.8; } else next(); };
      return { home: () => [0, 0], draw(s, x, y, dt, active) {
        const wide = s.half > 420, on_ = mode === "play", calm = still.matches, aimed = !wide && on_ ? 1 : 0; grow = wide ? 0 : calm ? aimed : grow + clamp(aimed - grow, -4 * dt, 4 * dt);
        const big_ = grow * grow * (3 - 2 * grow), k = wide ? Math.min(1, (2 * s.half - 220) / 930) : 0.55 + 0.33 * big_, col = BIN * (wide ? k : 0.55); clock += dt; pause = Math.max(0, pause - dt);
        const amp = on_ && !calm ? Math.min(wide ? 44 : Math.max(0, s.half - 192), Math.max(0, hits - 1) * 13) : 0, turn = on_ && !calm ? Math.min(1.1, Math.max(0, hits - 3) * 0.16) * (Math.floor(hits / 4) % 2 ? -1 : 1) : 0;
        slide += dt * (0.9 + 0.09 * hits); spin += turn * dt; if (!on_) spin *= Math.exp(-4 * dt);
        const cx = (wide ? -Math.min(300, s.half - 110 - 222 * k) : 0) + amp * Math.sin(slide), cy = wide ? 0 : -100 + 122 * big_, hx = wide ? Math.min(250, s.half - 110 - 228 * k) : 0, floor = wide ? 172 : 192;
        const c = Math.cos(spin), q = Math.sin(spin), size = calm ? 26 : 29 + 15 * Math.cos(clock * (4.4 + 0.25 * hits)), wob = on_ && !calm ? Math.min(16, 3 + 1.6 * hits) : 0, sight = p => [p[0] + wob * k * Math.sin(clock * 2.3), p[1] + wob * k * Math.sin(clock * 3.1 + 1)];
        while (press.length) {
          const p = press.shift(); if (shot || pause) continue;
          if (mode !== "play") { mode = "play"; hits = points = 0; hearts = 3; darts = []; pile = []; expect.fill(0); spin = slide = 0; goal = -1; next(); cry = [cx, cy, "go!", "#fff"]; flash = 0.8; continue; }
          const a = sight(p); shot = { aim: a, sd: size / 2, to: [a[0] + normal(r) * size / 2 * k, a[1] + normal(r) * size / 2 * k], t: 0 };
        }
        if (shot) {
          shot.t = calm ? 1 : Math.min(1, shot.t + dt / 0.28); const u = 1 - (1 - shot.t) ** 1.6; flying.setAttribute("transform", `translate(${shot.to[0] * u + (cx * 0.5) * (1 - u)} ${shot.to[1] * u + 300 * (1 - u) - 60 * Math.sin(Math.PI * u)}) scale(${k * (1.15 + 3.4 * (1 - u))})`);
          if (shot.t === 1) {      // the board has moved on by now, so aim ahead of it
            const X = (shot.to[0] - cx) / k, Y = (shot.to[1] - cy) / k, at = [X * c + Y * q, Y * c - X * q], w = worth(at); land(X, (shot.aim[0] - cx) / k, shot.sd, 1); if (w[2] >= 0) { darts.push(at); shake = 1; } shot = null; cry = [clamp(cx + X * k, 90 - s.half, s.half - 90), cy + Y * k];
            if (on_) { if (w[2] === ORDER[goal] || w[2] === 0) { hits++; points += w[0]; cry.push(`${w[1]} +${w[0]}`, "#ffd84d"); flash = 1.2; next(); } else lose(`not ${ORDER[goal]}!`); }
          }
        } else if (on_ && !calm) { left -= dt; if (left <= 0) { cry = [cx, cy]; lose("too slow!"); } }
        shake = Math.max(0, shake - dt * 5); flash = Math.max(0, flash - dt);
        board.setAttribute("transform", `translate(${cx + 5 * shake * Math.sin(clock * 70)} ${cy - 3 * shake}) scale(${k}) rotate(${spin * 57.2958})`);
        lit.setAttribute("d", mode === "play" ? wedge(goal, 15.9, 162, WIDER) : "M0 0"); lit.setAttribute("opacity", 0.8 + 0.2 * Math.sin(clock * 9));
        digits.forEach((d, i) => { const big = mode === "play" && i === goal; d.e.setAttribute("transform", `translate(${d.x} ${d.y}) rotate(${-spin * 57.2958}) translate(0 ${big ? 8 : 6})`); d.e.setAttribute("style", `font-size:${big ? 27 : 17}px;fill:${big ? "#3dff8b" : "#fff"}`); });
        const old = dots(darts.slice(0, -1)) || "M0 0"; for (const e of [stuck, pricks]) { e.setAttribute("d", old); e.setAttribute("opacity", darts.length > 1 ? 1 : 0); }
        const last = darts[darts.length - 1]; fresh.setAttribute("opacity", last ? 1 : 0); if (last) fresh.setAttribute("transform", `translate(${last[0]} ${last[1]}) rotate(${-spin * 57.2958 + 9 * shake * Math.sin(clock * 60)}) scale(1.15)`); flying.setAttribute("opacity", shot ? 1 : 0);
        const a = sight(held ? aim() : [s.gx, s.gy]), aiming = active && !shot; for (const e of [ring, cross]) e.setAttribute("opacity", aiming ? 1 : 0); ring.setAttribute("cx", a[0]); ring.setAttribute("cy", a[1]); ring.setAttribute("r", size * k); cross.setAttribute("d", `M${a[0] - 6} ${a[1]}h12M${a[0]} ${a[1] - 6}v12`);
        shout.textContent = flash ? cry[2] : ""; shout.setAttribute("x", cry[0]); shout.setAttribute("y", clamp(cry[1] - 20 - 26 * (1.2 - flash), -190, 200)); shout.setAttribute("style", OVER + `font-size:${wide ? 34 : 23}px;fill:${cry[3]}`);
        const piles = {}; let falling = false, tall = 9; for (const d of pile) tall = Math.max(tall, d.n = piles[d.bin] = (piles[d.bin] || 0) + 1);
        const row = (wide ? 235 : 96) / Math.max(tall, ...expect); heap.setAttribute("stroke-width", Math.min(col * 0.82, row * 0.9)); heap.setAttribute("opacity", pile.length ? 1 - big_ : 0); for (const e of [bell, base, ...words]) e.setAttribute("opacity", 1 - big_);
        heap.setAttribute("d", dots(pile.map(d => { const end = floor - (d.n - 0.45) * row, top = wide ? -60 : 70; d.fall = Math.max(0, d.fall - dt * 2.6); if (d.fall) falling = true; return [hx + d.bin * col, end + (Math.min(top, end) - end) * (1 - (1 - d.fall) ** 2)]; })) || "M0 0");
        bell.setAttribute("d", line(grid.map((b, i) => [hx + b * col, floor - (expect[i] + 0.2) * row]))); base.setAttribute("d", line([[hx - (EDGE + 0.5) * col, floor], [hx + (EDGE + 0.5) * col, floor]]));
        words.forEach((e, i) => { e.setAttribute("x", hx + (i - 1) * (EDGE + 0.5) * col); e.setAttribute("y", floor + (wide ? 30 : 24)); e.setAttribute("style", `font-size:${wide ? 21 : 18}px`); });
        const L = wide ? hx - (EDGE + 0.5) * col : 14 - s.half, R = wide ? hx + (EDGE + 0.5) * col : s.half - 14, T = wide ? -176 : -198, say = (e, t, x, y, size) => { e.textContent = t; e.setAttribute("x", x); e.setAttribute("y", y); e.setAttribute("style", OVER + `font-size:${size}px`); };
        say(task, mode === "play" ? `Hit ${ORDER[goal]}` : mode === "over" ? `${points} points` : thumbs.matches ? "Tap to start" : "Click to start", L, T, wide ? 38 : 24); say(lives, mode === "play" ? LEFT.repeat(hearts) + GONE.repeat(3 - hearts) : "", R, T, wide ? 32 : 24);
        say(tally, mode === "play" ? `${points}` + (wide ? " points" : "") : mode === "over" ? wide ? `best ${best}. ${thumbs.matches ? "Tap" : "Click"} to play again` : `best ${best}` : "", L, T + (wide ? 34 : 24), wide ? 22 : 18);
        say(how, thumbs.matches && mode === "ready" ? "Hold to aim, let go to throw" : "", wide ? hx : cx, wide ? T + 34 : 46, wide ? 22 : 20);
        say(about, "Each dot shows how far left or right a dart landed", hx, wide ? -86 : 74, wide ? Math.min(20, (R - L) / 25) : 17); about.setAttribute("opacity", 1 - big_);
        const f = clamp(left / limit(), 0, 1); fuse.setAttribute("opacity", mode === "play" && !calm ? 1 : 0); fuse.setAttribute("stroke", f < 0.35 ? "#ff5b4a" : "#ffd84d"); fuse.setAttribute("d", wide ? `M${L} ${T + 54}h${Math.max(0.1, f * (R - L))}` : `M${L} ${38 + 183 * big_}h${Math.max(0.1, f * (R - L))}`);
        return !calm && (active || mode === "play" || falling || !!shot || flash > 0 || grow > 0 || pause > 0 || Math.abs(spin) > 0.01) || falling && calm;
      } };
    },

    /* Drilling for oil. The line through the ball is dynamic programming: the cheapest left-to-right path over the ink.
       The outer curves pinch together over the best rock, so the oil is under one of the narrowest places.
       Every miss buys another clue about the plot number. Each clue is picked to leave about 8, then 3, then 1 plot, so three goes are enough. */
    wells(add, box, wake) {
      const STEP = 7, ROWS = 63, REACH = 5, TINT = { oil: "#f0a92e", water: "#3f8fe0", shale: "#8b8580" }, OVER = "stroke:#111;stroke-width:9px;paint-order:stroke;", TRIES = 3;
      const bands = add("g"), hover = add("rect", { y: -H, height: 2 * H, fill: "#fff", stroke: "none", opacity: 0.1 }), ink = add("path", { "stroke-width": 3.6, opacity: 0.6 }), path = add("path", { "stroke-width": 6 }), hole = add("path", { "stroke-width": 9, stroke: "#c9c9c9", "stroke-dasharray": "7 5", "stroke-linecap": "butt" }), pin = add("path", { "stroke-width": 24 }), eye = add("path", { "stroke-width": 13, class: "hollow" });
      const rig = add("g"), put = (tag, a) => { const e = add(tag, a); rig.append(e); return e; }; put("path", { d: "M-22 58L-5 0H5L22 58M-17 41H17M-11 21H11M-17 41L11 21M17 41L-11 21", stroke: "#111", "stroke-width": 8 }); put("path", { d: "M-22 58L-5 0H5L22 58M-17 41H17M-11 21H11M-17 41L11 21M17 41L-11 21", stroke: "#ffd84d", "stroke-width": 3.5 });
      const bit = add("path", { d: "M-11 -12H11L7 2L0 14L-7 2Z", fill: "#ffd84d", stroke: "#111", "stroke-width": 3 }), say = add("text", { "text-anchor": "middle" }), hint = add("text", { "text-anchor": "middle" }), marks = range(1, 20, 19).map(n => { const e = add("text", { "text-anchor": "middle", y: 222 }); e.textContent = n; return e; }), clues = range(1, 2, 1).map(() => add("text", { "text-anchor": "middle" })), loot = add("g"), purse = add("text"), tries = add("text", { "text-anchor": "end" }), press = presses(rig, "click"); rig.ownerSVGElement.addEventListener("click", () => wake());
      let half = 0, edge = 14, cols, cost, kind, plots, oil, drill = null, money = 0, left = TRIES, word = "", tone = "#fff", flash = 0, over = false, won = false, clock = 0, spent = [], seed = 4, told = [], maybe = [], used = [], pinched = [], found = [], items = [], ending = "", again = "";
      const pickOne = a => a[Math.floor(Math.random() * a.length)], factors = n => Array.from({ length: n }, (_, i) => i + 1).filter(d => n % d === 0).length;
      const askAbout = (n, last) => {      // every true thing worth saying about plot n: [kind of clue, test, words]
        const out = [], yes = (type, test, a, b) => out.push(test(n) ? [type, test, a] : [type, m => !test(m), b]), prime = m => m > 1 && factors(m) === 2, sum = m => [...String(m)].reduce((a, d) => a + +d, 0);
        yes("pinch", m => pinched.includes(m - 1), "The lines pinch together right above it", "The lines don’t pinch together above it");
        yes("odd", m => m % 2 === 1, "It’s an odd number. Odd place for oil", "It’s an even number. Even my dogs know that");
        yes("prime", prime, "It’s a prime number. Obviously", "It’s not a prime number. Shame");
        yes("three", m => m % 3 === 0, "It divides by 3", "It doesn’t divide by 3. I tried");
        yes("one", m => String(m).includes("1"), "There’s a 1 in the number", "There’s no 1 in the number");
        if ([1, 2, 3, 5, 8, 13].includes(n)) out.push(["fib", m => [1, 2, 3, 5, 8, 13].includes(m), "It’s a Fibonacci number. The rabbits told me"]);
        for (const d of [4, 5, 7]) out.push(["mod", m => m % d === n % d, n % d ? `Divide it by ${d} and you get ${n % d} left over` : `It divides by ${d}. Lovely`]);
        out.push(["factors", m => factors(m) === factors(n), factors(n) === 1 ? "It only has one factor. Lonely" : `It has exactly ${factors(n)} factors`], ["sum", m => sum(m) === sum(n), `Its digits add up to ${sum(n)}`]);
        for (const c of [5, 8, 11, 14]) if (c < plots - 1) yes("size", m => m > c, `A pigeon landed on it. It’s past ${c}`, `It’s ${c} or lower. The pigeon was wrong`);
        // the hard ones are all A-level Further Maths
        const hard = (type, test, a, b) => { if (test(n)) out.push([type, test, a, true]); else if (b) out.push([type, m => !test(m), b, true]); }, only = m => m === n, other = pickOne(range(1, plots, plots - 1).filter(m => m !== n)), turn = n % 4, sixth = n % 6;
        hard("roots", m => m === n || m === other, `It’s α or β, where α + β = ${n + other} and αβ = ${n * other}`);
        hard("series", only, pickOne([`1² + 2² + 3² + … up to it makes ${n * (n + 1) * (2 * n + 1) / 6}`, `1³ + 2³ + 3³ + … up to it makes ${(n * (n + 1) / 2) ** 2}`]));
        hard("matrix", only, `The matrix (x 2 ; 3 4) has determinant ${String(4 * n - 6).replace("-", "−")}. It’s x`);
        hard("mean", only, `The mean value of 3x² from 0 to it is ${n * n}`);
        if (n > 1) hard("polar", only, `The polar curve r = cos(it × θ) has ${n % 2 ? n : 2 * n} petals`);
        hard("mod", m => m % 4 === turn, `i to that power is ${["1", "i", "−1", "−i"][turn]}`);
        hard("omega", m => m % 3 === n % 3, `If ω = e^(2πi/3), ω to that power is ${["1", "ω", "ω²"][n % 3]}`);
        if (sixth % 3 === 0) hard("moivre", m => m % 6 === sixth, `(√3 + i) to that power is ${sixth ? "purely imaginary" : "real"}`); else hard("moivre", m => m % 3 !== 0, "(√3 + i) to that power isn’t real or purely imaginary");
        hard("fifth", m => m % 5 === 0, "(cos π/5 + i sin π/5) to that power is real", "(cos π/5 + i sin π/5) to that power isn’t real");
        hard("maclaurin", m => m % 2 === 1, "It’s n, and sin x has an xⁿ term in its Maclaurin series", "It’s n, and cosh x has an xⁿ term in its Maclaurin series");
        hard("unity", m => m % 4 === 0, "It’s n, and z = i is a root of zⁿ = 1", "It’s n, and z = i isn’t a root of zⁿ = 1");
        hard("cosh", m => m > 7, "cosh of it is more than 1000", "cosh of it is less than 1000");
        hard("arg", m => m > 10, "The argument of 10 + (it)i is more than π/4", "The argument of 10 + (it)i isn’t more than π/4");
        if (last) { yes("side", m => m < last, `You overshot. It’s left of ${last}`, `Keep walking. It’s right of ${last}`); for (const w of [2, 3, 4, 6]) yes("warm", m => Math.abs(m - last) <= w, `Warm. It’s within ${w} of ${last}`, `Freezing. It’s more than ${w} from ${last}`); }
        return out;
      };
      const nextClue = last => {
        const goal = [8, 3, 1][told.length], all = askAbout(oil + 1, last).filter(c => !used.includes(c[0])).map(([type, test, words, hard]) => ({ type, words, hard, rest: maybe.filter(test) })), miss = c => Math.abs(c.rest.length - goal) + (c.rest.length === maybe.length && maybe.length > 1 ? 50 : 0), best = Math.min(...all.map(miss));
        const good = all.filter(c => miss(c) <= best + (goal > 5 ? 2 : goal > 1 ? 1 : 0)), tough = good.filter(c => c.hard), easy = good.filter(c => !c.hard), one = pickOne(tough.length && (!easy.length || Math.random() < [0.4, 0.65, 0.8][told.length]) ? tough : easy); used.push(one.type); maybe = one.rest; told.push(one.words);
      };
      const FINDS = [["A bone. The dogs want it.", g => { g("M-13 -5A8 8 0 1 0 -23 -1A8 8 0 1 0 -13 7L13 7A8 8 0 1 0 23 3A8 8 0 1 0 13 -5Z", "#fff"); }], ["A Nokia. Still on 80%.", g => { g("M-13 -25H13Q16 -25 16 -21V22Q16 27 11 27H-11Q-16 27 -16 22V-21Q-16 -25 -13 -25Z", "#4c6a94"); g("M-10 -18H10V0H-10Z", "#b8d08a"); g("M-8 8h0M0 8h0M8 8h0M-8 17h0M0 17h0M8 17h0", "none", { stroke: "#fff", "stroke-width": 5 }); }], ["You hit the Northern line.", g => { g("M-20 24V-10Q-20 -26 0 -26Q20 -26 20 -10V24Z", "#e8e8e8"); g("M-15 -12Q-14 -19 -4 -20V0H-15ZM15 -12Q14 -19 4 -20V0H15Z", "#20242c"); g("M-20 6H20V24H-20Z", "#dc241f"); g("M-13 15h0M13 15h0", "none", { stroke: "#ffe9a3", "stroke-width": 7 }); }], ["A sausage roll. Still warm.", g => { g("M-26 -8Q-26 -14 -18 -14H18Q26 -14 26 -8V8Q26 14 18 14H-18Q-26 14 -26 8Z", "#d99a4e"); g("M-14 -9L-8 9M-2 -9L4 9M10 -9L16 9", "none", { stroke: "#8f5a22", "stroke-width": 3 }); }], ["Richard III. Not again.", g => { g("M-20 14L-24 -14L-10 0L0 -20L10 0L24 -14L20 14Z", "#ffd84d"); g("M-11 8h0M0 8h0M11 8h0", "none", { stroke: "#dc241f", "stroke-width": 6 }); }]];
      const PUDDLES = ["Water. That was a mains pipe.", "Just water. Very hydrating.", "Someone’s swimming pool."], OILY = ["Oil! You’re basically Texas now.", "Oil! First go. Show-off.", "Oil! The maths degree paid off."];
      // striking oil after a miss brings back the last thing you dug up
      const CALLBACK = { bone: "Oil! The dogs want a cut.", Nokia: "Oil! Ring home on the Nokia.", Northern: "Oil! Mind the gap.", sausage: "Oil! And you got lunch.", Richard: "Oil! Richard III wants half.", mains: "Oil! That’ll pay for the pipe.", hydrating: "Oil! Much less hydrating.", pool: "Oil! You can fix their pool." };
      const cheer = () => { const last = found[found.length - 1]; return last ? CALLBACK[Object.keys(CALLBACK).find(k => last.includes(k))] : pickOne(OILY); };
      const bury = (x, make) => { const g = add("g"), e = { g, x, t: 0 }; loot.append(g); make((d, fill, more = {}) => g.append(add("path", { d, fill, stroke: "#111", "stroke-width": 2.5, ...more }))); items.push(e); };
      const Y = j => (j - (ROWS - 1) / 2) * STEP, X = i => -half + edge + i * STEP, mid = p => Math.round((p + 0.5) * cols / plots - 0.5), plotOf = i => Math.min(plots - 1, Math.floor(i * plots / cols));
      const survey = () => {
        cols = Math.floor((2 * half - 2 * edge) / STEP) + 1; cost = new Float32Array(cols * ROWS).fill(1); plots = half > 420 ? 20 : 12; left = TRIES; over = won = false; spent = []; word = ""; told = []; used = []; found = []; items = []; loot.replaceChildren(); bands.replaceChildren();
        const r = random(seed), a = [r() * 6, r() * 6, r() * 6, r() * 6], specks = [], pinch = i => { const t = X(i) + 900; return 0.62 * Math.sin(t / 88 + a[0]) + 0.5 * Math.sin(t / 47 + a[1]); };
        const curves = [i => -112 + 44 * pinch(i) + 9 * Math.sin(X(i) / 15), i => 40 * Math.sin(X(i) / 70 + a[2]) + 18 * Math.sin(X(i) / 23 + a[3]), i => 112 - 44 * pinch(i) + 9 * Math.sin(X(i) / 17 + 2)].map(f => range(0, cols - 1, cols - 1).map(f));
        curves.forEach(c => { let gap = 0; c.forEach((v, i) => {
          if (gap > 0) gap--; else if (r() < 0.035) gap = 4;
          if (gap) return;
          const j = Math.round(v / STEP + (ROWS - 1) / 2); for (let d = -1; d < 2; d++) if (j + d >= 0 && j + d < ROWS) cost[i * ROWS + j + d] = Math.min(cost[i * ROWS + j + d], d ? 0.35 : 0.03);
          for (let n = 0; n < 3; n++) specks.push([X(i) + (r() - 0.5) * 7, v + normal(r) * 3]);
        }); });
        for (let n = 0; n < half * 0.7; n++) specks.push([(r() * 2 - 1) * (half - edge), (r() * 2 - 1) * 218]);
        ink.setAttribute("d", dots(specks));
        const tight = range(0, plots - 1, plots - 1).map(p => pinch(mid(p))), rank = range(0, plots - 1, plots - 1).sort((p, q) => tight[q] - tight[p]);
        const near = Math.round(plots * 0.4); pinched = rank.slice(0, near); oil = rank[Math.floor(r() * (near + 2))]; kind = tight.map((_, p) => p === oil ? "oil" : pinched.includes(p) ? "water" : "shale");
        maybe = range(1, plots, plots - 1); again = pickOne(["Click to dig up another field", "Click for a new field. This one’s ruined", "Click to try somewhere else"]); nextClue(0);
      };
      const gush = (x, k) => {      // up out of the top of the box and down the page
        const { over: top, k: scale, tall, at, stale } = pageLayer(ink.ownerSVGElement), [x0, y0] = at(x, -H + 8), oil = k === "oil", bits = [], spots = []; let before = performance.now(), age = 0;
        const make = (tag, a) => { const e = document.createElementNS(NS, tag); for (const n in a) e.setAttribute(n, a[n]); top.append(e); return e; }, fill = oil ? "#241509" : "#3f8fe0", rim = oil ? "#f0a92e" : "#d3e8ff";
        const run = t => {
          const dt = clamp((t - before) / 1000, 0, 0.04); before = t; age += dt;
          if (age < (oil ? 2.2 : 0.9)) for (let n = 0; n < (oil ? 4 : 2); n++) if (Math.random() < dt * 60) { const size = (4 + 8 * Math.random()) * Math.max(0.7, scale); bits.push({ e: make("path", { d: "M0 -1.5C.5 -.6 1 0 1 .5A1 1 0 1 1 -1 .5C-1 0 -.5 -.6 0 -1.5Z", fill, stroke: rim, "stroke-width": 0.16 }), x: x0 + (Math.random() - 0.5) * 12, y: y0, vx: (Math.random() - 0.5) * (oil ? 420 : 240), vy: -(oil ? 520 : 300) - 260 * Math.random(), size, stop: Math.random() < 0.3 ? y0 + Math.random() * (tall - y0) : Infinity }); }
          for (let n = bits.length - 1; n >= 0; n--) {
            const b = bits[n]; b.vy += 1150 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.e.setAttribute("transform", `translate(${b.x.toFixed(1)} ${b.y.toFixed(1)}) rotate(${(Math.atan2(b.vy, b.vx) * 57.3 - 90).toFixed(0)}) scale(${b.size.toFixed(1)})`);
            if (b.vy > 0 && b.y > b.stop) { const w = b.size * (1 + Math.random()); spots.push({ e: make("path", { stroke: fill, "stroke-width": w * 0.7 }), pool: make("ellipse", { cx: b.x, cy: b.y, rx: w * 1.6, ry: w, fill, stroke: "none" }), x: b.x, y: b.y, run: 0, most: 20 + 70 * Math.random() }); b.e.remove(); bits.splice(n, 1); } else if (b.y > tall + 20) { b.e.remove(); bits.splice(n, 1); }
          }
          for (const p of spots) { p.run = Math.min(p.most, p.run + 34 * dt); p.e.setAttribute("d", `M${p.x} ${p.y}v${p.run}`); }
          top.style.opacity = clamp((oil ? 7 : 3.5) - age, 0, 1); if (age < (oil ? 7 : 3.5) && !stale()) requestAnimationFrame(run); else top.remove();
        };
        requestAnimationFrame(run);
      };
      const strike = p => {
        const k = kind[p]; spent.push(p); left--; money += k === "oil" ? 9 : -1; tone = TINT[k]; flash = 2.8; won = k === "oil"; over = won || !left;
        const pool = k === "water" ? PUDDLES : FINDS.map(f => f[0]), fresh = pool.filter(t => !found.includes(t)); word = won ? cheer() : pickOne(fresh); found.push(word); if (k === "shale") bury(X(mid(p)), FINDS.find(f => f[0] === word)[1]);
        if (over && !won) ending = pickOne([`It was ${oil + 1}. The pigeon knew.`, `It was ${oil + 1}. Your friend said ${oil + 1}.`, "Actually, there was never any oil…"]); if (!over) { maybe = maybe.filter(m => !spent.includes(m - 1)); nextClue(p + 1); }
        bands.append(add("rect", { x: -half + edge - STEP / 2 + p * cols * STEP / plots, y: -H, width: cols * STEP / plots, height: 2 * H, fill: TINT[k], stroke: "none", opacity: k === "shale" ? 0.25 : 0.5 })); if (k !== "shale" && !still.matches) gush(X(mid(p)), k);
      };
      return { home: s => [-0.12 * s.half, -66], draw(s, x, y, dt, active) {
        const wide = s.half > 420; clock += dt; flash = Math.max(0, flash - dt);
        if (half !== s.half) { half = s.half; edge = wide ? 118 : 14; press.length = 0; drill = null; survey(); }
        const column = v => clamp(Math.round((v + half - edge) / STEP), 0, cols - 1);
        while (press.length) { const p = press.shift(); if (drill) continue; if (over) { if (flash < 0.6) { seed = Date.now() | 0; survey(); flash = 0; } continue; } const aim = plotOf(column(p[0])); if (spent.includes(aim)) continue; drill = { p: aim, i: mid(aim), t: 0 }; word = ""; if (still.matches) drill.t = 1; }
        if (drill) { drill.t += dt / 1.1; if (drill.t >= 1) { strike(drill.p); drill = null; } }
        const pi = column(x), pj = clamp(Math.round(y / STEP + (ROWS - 1) / 2), 0, ROWS - 1);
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
        pin.setAttribute("d", dots([[X(pi), Y(pj)]])); eye.setAttribute("d", dots([[X(pi), Y(pj)]]));
        const u = drill ? Math.min(1, drill.t) : 0, dx = X(drill ? drill.i : pi) + (drill ? 2.5 * Math.sin(clock * 90) : 0), top = -H + 58, deep = drill ? top + u * (2 * H - 74) : top;
        rig.setAttribute("transform", `translate(${dx} ${-H + 2})`); bit.setAttribute("transform", `translate(${dx} ${deep}) scale(${drill ? Math.cos(clock * 40) * 0.35 + 0.8 : 1} 1)`); for (const e of [rig, bit]) e.setAttribute("opacity", over && !flash ? 0.35 : 1);
        hole.setAttribute("d", (drill ? `M${dx} ${top}V${deep}` : "") + spent.map(p => `M${X(mid(p))} ${-H}V188`).join("") || "M0 0"); hole.setAttribute("opacity", drill || spent.length ? 0.9 : 0);
        const big = wide ? 1 : 0.68, sum = v => `${v < 0 ? "−" : ""}£${Math.abs(v)}m`, fit = (t, size) => Math.min(size * big, (2 * half - 30) / (t.length * 0.54)), never = over && !won && !flash, under = plotOf(pi);
        const shout = drill ? "" : flash ? word : never ? ending : "";
        const tell = drill ? "drilling…" : flash && over ? "" : over ? again : told[told.length - 1];
        say.textContent = shout; say.setAttribute("y", 14); say.setAttribute("style", OVER + `font-size:${fit(shout || "-", 44)}px;fill:${never || tone === TINT.shale ? "#fff" : tone}`);
        hint.textContent = tell; hint.setAttribute("y", 180); hint.setAttribute("style", OVER + `font-size:${fit(tell || "-", 23)}px`);
        marks.forEach((e, p) => { const on = p < plots; e.setAttribute("opacity", on ? 1 : 0); if (!on) return; e.setAttribute("x", -half + edge - STEP / 2 + (p + 0.5) * cols * STEP / plots); const hot = !over && !drill && p === under; e.setAttribute("style", OVER + `font-size:${wide ? 17 : 15}px;fill:${hot ? "#ffd84d" : "#fff"}`); });
        clues.forEach((e, n) => { const t = over ? "" : told[told.length - 2 - n] || ""; e.textContent = t; if (t) { e.setAttribute("y", 180 - 27 * big * (n + 1) - 3); e.setAttribute("opacity", 0.65); e.setAttribute("style", OVER + `font-size:${fit(t, 19)}px`); } });
        for (const e of items) { e.t = Math.min(1, e.t + dt / 0.6); const u = still.matches ? 1 : e.t, s = (wide ? 1.15 : 0.85) * (1 + 0.5 * Math.sin(Math.PI * u) * (1 - u)) * Math.min(1, u * 3); e.g.setAttribute("transform", `translate(${clamp(e.x, 30 - half, half - 30)} ${84 - 70 * Math.sin(Math.PI * u) * (1 - u)}) rotate(${(360 * (1 - u) ** 2 - 8).toFixed(0)}) scale(${s.toFixed(3)})`); }
        hover.setAttribute("x", -half + edge - STEP / 2 + under * cols * STEP / plots); hover.setAttribute("width", cols * STEP / plots); hover.setAttribute("opacity", over || drill || spent.includes(under) ? 0 : 0.1);
        purse.textContent = sum(money); purse.setAttribute("x", wide ? 16 - half : 12 - half); purse.setAttribute("y", -194); purse.setAttribute("style", OVER + `font-size:${32 * big}px;fill:${money < 0 ? "#ff8a7d" : "#fff"}`);
        tries.textContent = over ? "" : `${left} ${left === 1 ? "go" : "goes"} left`; tries.setAttribute("x", wide ? half - 16 : half - 12); tries.setAttribute("y", -194); tries.setAttribute("style", OVER + `font-size:${24 * big}px`);
        return !!drill || flash > 0;
      } };
    },

    /* Newton's law of cooling, T = 20 + 73 exp(-kt), with k chosen so that the curve goes through the cursor.
       On a shelf at the top right a pour-over drips into a jug, which steams more the hotter the coffee is.
       Nobody stops pouring, so the jug overflows and the coffee runs down the page. Pull the curve up into it and it gets knocked off. */
    coffee(add) {
      const ROOM = 20, START = 93, END = 40;
      const band = add("rect", { class: "tint" }), axis = add("path", { "stroke-width": 1.6 }), room = add("path", { "stroke-dasharray": "2 9" });
      const curve = add("path", { "stroke-width": 5 }), dot = add("path", { "stroke-width": 22 }), read = add("text"), drink = add("text", { "text-anchor": "middle", style: "font-size:19px" });
      const hot = add("text", { style: "font-size:19px;font-weight:400" }), cold = add("text", { "text-anchor": "end", style: "font-size:19px;font-weight:400" });
      hot.textContent = "93°C"; cold.textContent = "room temperature";
      const shelf = add("path", { "stroke-width": 5 }), set = add("g"), on = (tag, attrs) => { const e = add(tag, attrs); set.append(e); return e; };
      const FLOOR = 178, LIP = 14, wall = v => 34 + 40 * Math.min(1, (v - LIP) / 95);
      const BROWN = "#8f5a34", coffee = on("path", { stroke: "none", fill: BROWN }), slurry = on("path", { stroke: "none", fill: "#6d4327" }), stream = on("path", { "stroke-width": 3.4 }), steam = on("path", { "stroke-width": 3 });
      on("path", { "stroke-width": 3.4, d: line([...range(LIP, FLOOR, 30).map(v => [-wall(v), v]), ...range(FLOOR, LIP, 30).map(v => [wall(v), v])]) + "M66 74C108 62 112 146 74 146" });
      on("path", { "stroke-width": 3.4, d: "M-72 -112L-17 -6H17L72 -112ZM-56 0H56M70 -94C100 -100 98 -58 52 -62" }); on("path", { "stroke-width": 1.6, opacity: 0.6, d: "M-44 -108L-10 -14M-15 -108L-3 -14M15 -108L3 -14M44 -108L10 -14" });
      const spout = on("path", { "stroke-width": 9, d: "M0 -186C-4 -204 -22 -206 -38 -196S-66 -176 -90 -178" }), beads = range(0, 3, 3).map(() => on("path", { stroke: "none", fill: "#b87a4c", d: "M0 -9C5 -2 6 1 6 4A6 6 0 0 1 -6 4C-6 1 -5 -2 0 -9Z" })), splash = on("path", { "stroke-width": 2.4 });
      const drips = range(0, 17, 17).map(() => ({ e: add("circle", { fill: BROWN, stroke: "none", opacity: 0 }), age: 9 }));
      let clock = 0, full = 0.3, spill = null, emptying = false, body = null, arrive = 1, jug, lastY;
      const pourOut = (tx, ty, size, each, floor) => {      // floor: where a fallen jug lies, instead of a full one standing at tx, ty
        const svg = coffee.ownerSVGElement, { over, k, wide, tall, at, stale } = pageLayer(svg), r = random(Math.floor(clock * 1000)), state = { on: true };
        const runs = [-1, 1].flatMap(side => range(1, each, each - 1).map(n => {
          const pts = floor ? [at(floor[0] + side * 4, floor[1]), at(floor[0] + side * (16 + 14 * n), floor[1] + 2)] : [...range(LIP, FLOOR, 12).map(v => [side * (wall(v) + 3), v]), [side * (84 + n * 4), FLOOR + 3 + n]].map(([u, v]) => at(tx + u * size, ty + v * size));
          const [x0, y0] = pts[pts.length - 1], out = side * ((n - 1) * 46 + 14 * r()) * k * size, a = 5 + 8 * r(), b = r() * 6, c = 0.011 + 0.008 * r(), lean = (r() - 0.5) * 0.12;
          for (let u = 0.25; u <= 1; u += 0.25) pts.push([x0 + out * u, y0 + 2 * u]);
          for (let y = y0 + 12; y < tall + 8; y += 9) { const d = y - y0; pts.push([clamp(x0 + out + (a * (Math.sin(d * c + b) - Math.sin(b)) + 4 * Math.sin(d * 0.05 + b) - 4 * Math.sin(b)) * Math.min(1, d / 60) + d * lean, 10, wide - 10), y]); }
          const width = (9 + 8 * r()) * Math.max(0.75, k * size), draw = (stroke, w, opacity) => { const e = document.createElementNS(NS, "path"); e.setAttribute("d", line(pts)); e.setAttribute("style", `stroke:${stroke};stroke-width:${w};opacity:${opacity}`); over.append(e); return e; };
          const flow = [draw(BROWN, width, 1), draw("#d9a273", width * 0.2, 0.7)], long = flow[0].getTotalLength(), drop = document.createElementNS(NS, "ellipse"), pool = document.createElementNS(NS, "ellipse");
          for (const e of [pool, drop]) { e.setAttribute("style", `fill:${BROWN};stroke:none`); over.append(e); }
          flow.forEach(e => e.setAttribute("stroke-dasharray", `${long} ${long + 50}`));
          return { flow, long, drop, pool, width, go: 0, wait: floor ? (n - 1) * 0.25 : (n - 1) * 1.3 + r() * 0.8, speed: 150 + 90 * r(), beat: r() * 6, end: pts[pts.length - 1][0], sat: 0 };
        }));
        let before = performance.now(), age = 0, done = 0, fade = 0;
        const run = t => {
          const dt = clamp((t - before) / 1000, 0, 0.05); before = t; age += dt;
          for (const e of runs) {
            if (age > e.wait) e.go = Math.min(e.long, e.go + e.speed * dt * (0.35 + 1.1 * Math.max(0, Math.sin(age * 2.1 + e.beat))));
            if (e.go >= e.long) e.sat += dt;
            const p = e.flow[0].getPointAtLength(e.go), wet = 1 - Math.exp(-e.sat / 2.2);
            e.flow.forEach(f => { f.setAttribute("stroke-dashoffset", e.long - e.go); f.style.visibility = e.go ? "" : "hidden"; });
            e.drop.setAttribute("cx", p.x); e.drop.setAttribute("cy", p.y); e.drop.setAttribute("rx", e.go ? e.width * 0.72 : 0); e.drop.setAttribute("ry", e.go ? e.width * 0.95 : 0);
            e.pool.setAttribute("cx", e.end); e.pool.setAttribute("cy", tall); e.pool.setAttribute("rx", e.sat ? 14 + 120 * wet : 0); e.pool.setAttribute("ry", e.sat ? 4 + 14 * wet : 0);
          }
          if (runs.every(e => e.go >= e.long)) done += dt;
          if (done > 4 || fade || !svg.clientHeight || stale()) fade += dt;      // mop it up
          over.style.opacity = clamp(1 - fade / 1.4, 0, 1);
          if (fade < 1.4) requestAnimationFrame(run); else { over.remove(); state.on = false; }
        };
        requestAnimationFrame(run); return state;
      };
      const brew = (dt, T, tx, ty, size, each) => {
        clock += dt;
        if (body) { if (body.rest) full = Math.max(0, full - dt / 0.8); }
        else if (emptying) { full = Math.max(0, full - dt / 1.2); if (!full) emptying = false; }
        else if (spill) { if (!spill.on) { spill = null; emptying = true; } }
        else { full = Math.min(1, full + dt / 15); if (full >= 1) spill = pourOut(tx, ty, size, each); }
        const level = FLOOR - 4 - full * (FLOOR - 4 - LIP), sway = 26 * Math.sin(clock * 1.5), top = -82, w = 17 + 55 * (-6 - top) / 106;
        coffee.setAttribute("d", line([...range(level, FLOOR, 24).map(v => [-wall(v), v]), ...range(FLOOR, level, 24).map(v => [wall(v), v])]) + "Z");
        slurry.setAttribute("d", `M${-w} ${top}Q0 ${top + 5} ${w} ${top}L17 -6H-17Z`);
        spout.setAttribute("transform", `translate(${sway} 0)`); stream.setAttribute("d", `M${sway} -182V${top}`);
        beads.forEach((e, i) => { const u = (clock * 1.25 + i / 4) % 1, v = 6 + Math.max(0, level - 6) * u * u; e.setAttribute("transform", `translate(0 ${v}) scale(${Math.min(1, 0.3 + u * 4)})`); });
        const ring = (clock * 5) % 1; splash.setAttribute("d", `M${-6 - 24 * ring} ${level + 1}H${6 + 24 * ring}`); splash.setAttribute("opacity", 1 - ring);
        const hot = clamp((T - 30) / 60, 0, 1);
        steam.setAttribute("opacity", 0.15 + 0.75 * hot); steam.setAttribute("d", [-52, 0, 52].map((c, i) => { const base = i === 1 ? -120 : -128, tall = 8 + 46 * hot; return line(range(0, 1, 14).map(u => [c + 9 * u * Math.sin(u * 6 - clock * 2.6 + i * 2), base - tall * u])); }).join(""));
      };
      const Y = T => 172 - (T - ROOM) / (START - ROOM) * 340;
      const plot = s => s.half > 420 ? [-s.half + 125, s.half - 125] : [-s.half + 18, s.half - 16], SHELF = 6, SIZE = 0.44;
      return { home: s => { const [a, b] = plot(s); return [a + 0.32 * (b - a), Y(58)]; }, draw(s, x, y, dt) {
        const roomy = s.half > 420, [from, to] = plot(s), w = to - from, X = t => from + t / END * w;
        const T = clamp(ROOM + (172 - y) / 340 * (START - ROOM), 23, 91), t = clamp((x - from) / w * END, 1, END - 0.5);
        const k = -Math.log((T - ROOM) / (START - ROOM)) / t, when = T => -Math.log((T - ROOM) / (START - ROOM)) / k;
        const a = Math.min(when(65), END), b = Math.min(when(50), END);
        band.setAttribute("x", X(a)); band.setAttribute("y", Y(START)); band.setAttribute("width", Math.max(0, X(b) - X(a))); band.setAttribute("height", Y(ROOM) - Y(START));
        // the pour-over on its shelf, until the curve gets it
        const jx = to - (roomy ? 74 : 50), high = u => Y(ROOM + (START - ROOM) * Math.exp(-k * Math.max(0, u - from) / w * END)), top = high(jx - 36), step = still.matches ? 0 : dt, pull = lastY === undefined || !dt ? 0 : (lastY - top) / dt; lastY = top; jug = [jx, SHELF - FLOOR * SIZE, SIZE, 2];
        shelf.setAttribute("d", `M${jx - 48} ${SHELF + 3}H${jx + 48}`);
        if (!body) { arrive = Math.min(1, arrive + step / 0.5); if (arrive === 1 && top < SHELF && step) { if (spill) { spill = null; emptying = false; full = Math.max(full, 0.6); } full = Math.max(full, 0.5); body = { x: jx, y: jug[1], vx: -70 - 60 * Math.random(), vy: -clamp(0.35 * pull, 130, 330), a: 0, va: -3.2 - 1.5 * Math.random(), rest: 0 }; } }
        else if (!body.rest) {
          body.vy += 900 * step; body.x += body.vx * step; body.y += body.vy * step; body.a += body.va * step; body.x = Math.max(from + 60, body.x);
          const d = drips.reduce((p, q) => p.age > q.age ? p : q); if (d.age > 0.6) Object.assign(d, { age: 0, x: body.x + 30 * Math.sin(body.a), y: body.y - 30 * Math.cos(body.a), vx: body.vx + 160 * (Math.random() - 0.5), vy: body.vy * 0.5 - 90 * Math.random() });
          if (body.y > 164 && body.vy > 0) { body.y = 164; if (body.vy > 260) { body.vy *= -0.28; body.vx *= 0.5; body.va *= 0.4; } else { body.rest = 0.01; body.flat = -Math.PI / 2 + 2 * Math.PI * Math.round((body.a + Math.PI / 2) / (2 * Math.PI)); spill = pourOut(0, 0, SIZE, 4, [body.x - 34, 200]); drips.forEach(d => Object.assign(d, { age: 0.1 * Math.random(), x: body.x - 40, y: 190, vx: 420 * (Math.random() - 0.6), vy: -120 - 240 * Math.random() })); } }
        } else { body.rest += step; body.a += (body.flat - body.a) * (1 - Math.exp(-14 * step)); if (spill && !spill.on) spill = null; if (!spill && body.rest > 1.5 && top > SHELF + 14) { body = null; full = 0.3; arrive = 0; } }
        for (const d of drips) { d.age += step; d.vy += 900 * step; d.x += d.vx * step; d.y += d.vy * step; d.e.setAttribute("opacity", d.age < 0.9 ? 1 : 0); if (d.age < 0.9) { d.e.setAttribute("cx", d.x); d.e.setAttribute("cy", d.y); d.e.setAttribute("r", 5.5 - 3 * d.age); } }
        const drop = 1 - (1 - arrive) ** 2; set.setAttribute("opacity", body ? clamp((body.rest ? 5 - body.rest : 5), 0, 1) : arrive); set.setAttribute("transform", body ? `translate(${body.x} ${body.y}) rotate(${body.a * 57.2958}) scale(${SIZE})` : `translate(${jug[0]} ${jug[1] - 60 * (1 - drop)}) scale(${SIZE})`);
        brew(step, T, ...jug); for (const e of [stream, spout, steam, splash, ...beads]) e.setAttribute("visibility", body ? "hidden" : "visible");
        drink.textContent = X(b) - X(a) > 100 ? "drink it now" : ""; drink.setAttribute("x", (X(a) + X(b)) / 2); drink.setAttribute("y", Y(START) + 26);
        axis.setAttribute("d", line([[X(0), Y(START)], [X(0), 200], [X(END), 200]]) + range(0, END, 8).map(t => line([[X(t), 200], [X(t), 208]])).join(""));
        room.setAttribute("d", line([[X(0), Y(ROOM)], [X(END), Y(ROOM)]]));
        curve.setAttribute("d", line(range(0, END, 160).map(t => [X(t), Y(ROOM + (START - ROOM) * Math.exp(-k * t))])));
        dot.setAttribute("d", dots([[X(t), Y(T)]]));
        const left = X(t) > s.half - 290;
        read.textContent = `${Math.round(T)}°C${roomy ? " after" : ","} ${Math.round(t)} min`;
        read.setAttribute("text-anchor", left ? "end" : "start"); read.setAttribute("x", left ? Math.max(X(t) - 20, from + (roomy ? 236 : 150)) : X(t) + 20); read.setAttribute("y", Math.max(-150, Y(T) + (left ? 40 : -18)));
        hot.setAttribute("x", X(0) + 8); hot.setAttribute("y", Y(START) - 12);
        cold.setAttribute("x", X(END)); cold.setAttribute("y", Y(ROOM) + 21);
        return !still.matches;
      } };
    }
  };

  for (const box of document.querySelectorAll("[data-graphic]")) {
    const svg = document.createElementNS(NS, "svg"), s = { half: 300, gx: 0, gy: 0 };
    svg.setAttribute("aria-hidden", "true");
    const g = KINDS[box.dataset.graphic]((tag, attrs = {}) => {
      const e = document.createElementNS(NS, tag);
      for (const k in attrs) e.setAttribute(k, attrs[k]);
      svg.append(e); return e;
    }, box, () => wake());
    box.prepend(svg);
    const above = { kebab: 92, dogs: 74 }[box.dataset.graphic] || 0;      // how many pixels above a finger the thing it holds is drawn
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
      s.gx = gx = clamp((e.clientX - r.left) / r.width * 2 - 1, -1, 1) * s.half; s.touch = e.pointerType === "touch";
      s.gy = gy = clamp((e.clientY - (s.touch ? above : 0) - r.top) / r.height * 2 - 1, -1, 1) * H;
      if (above && s.touch && e.type === "pointerdown") { x = gx; y = gy; }      // it appears there, rather than sliding across everything on the way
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

  /* Gale-Shapley with three boys and three girls. The boys ask, the girls keep the best offer so far.
     Letters are dragged along a list to reorder it, or moved with the left and right arrow keys. */
  for (const root of document.querySelectorAll(".match")) {
    const NAMES = ["Adam", "Ben", "Carl", "Ella", "Fay", "Grace"], boy = i => i < 3;
    const START = [[3, 4, 5], [3, 5, 4], [3, 4, 5], [1, 2, 0], [2, 0, 1], [0, 1, 2]];
    const make = (tag, cls, text, into) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; into.append(e); return e; };
    let lists = START.map(l => [...l]), partner = {}, turned = new Set(), asking = null, flow = null, timer = 0;

    const board = make("div", "board", "", root), ties = document.createElementNS(NS, "svg"), rows = [];
    ties.setAttribute("aria-hidden", "true");
    const sides = [0, 3].map(from => {
      const side = make("div", from ? "side girls" : "side boys", "", board);
      make("span", "head", "favourite first", side);
      for (let i = from; i < from + 3; i++) {
        const row = make("div", "person", "", side), who = make("span", "who", "", row);
        make("span", "", NAMES[i], who); const token = make("i", "", NAMES[i][0], who); token.setAttribute("aria-hidden", "true");
        const list = make("div", "list", "", row); list.setAttribute("role", "group"); list.setAttribute("aria-label", `${NAMES[i]}'s list, favourite first`);
        const chips = [0, 1, 2].map(k => {
          const c = make("button", "", "", list); c.type = "button";
          let from = 0, step = 0, to = k, held = false;
          const slide = dx => chips.forEach((o, n) => {
            const shift = n === k ? dx : n > k && n <= to ? -step : n < k && n >= to ? step : 0;
            o.style.transform = shift ? `translateX(${shift}px)` : "";
          });
          const place = (at, end) => {
            const l = lists[i]; l.splice(end, 0, ...l.splice(at, 1));
            reset(`${NAMES[l[end]]} is now ${NAMES[i]}’s ${["1st", "2nd", "3rd"][end]} choice.`);
          };
          const drop = keep => {
            if (!held) return;
            held = false; list.classList.remove("moving", "lifted"); c.classList.remove("held");
            const end = to; to = k; slide(0);
            if (keep && end !== k) place(k, end);
          };
          c.addEventListener("pointerdown", e => {
            if (e.button) return;
            held = true; list.classList.toggle("lifted", e.pointerType === "touch"); from = e.clientX; to = k; step = chips[1].offsetLeft - chips[0].offsetLeft;
            c.setPointerCapture(e.pointerId); c.classList.add("held"); list.classList.add("moving"); root.classList.remove("hint");
          });
          c.addEventListener("pointermove", e => {
            if (!held) return;
            const dx = clamp(e.clientX - from, -k * step, (2 - k) * step);
            to = k + Math.round(dx / step); slide(dx);
          });
          c.addEventListener("pointerup", () => drop(true)); c.addEventListener("pointercancel", () => drop(false));
          c.addEventListener("keydown", e => {
            const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!d) return;
            e.stopPropagation(); e.preventDefault(); root.classList.remove("hint");
            if (k + d >= 0 && k + d < 3) { place(k, k + d); chips[k + d].focus(); }
          });
          return c;
        });
        rows[i] = { row, token, chips };
      }
      return side;
    });
    sides[0].after(ties);
    const bar = make("div", "bar", "", root), run = make("button", "run", "Match them", bar), mix = make("button", "", "Shuffle", bar), say = make("span", "say", "", bar);
    run.type = mix.type = "button"; say.setAttribute("aria-live", "polite");

    /* The stage. The girls stand along the back, the boys queue at the front, and each step of the algorithm is acted out. */
    const theatre = make("div", "theatre", "", root); theatre.hidden = true;
    const scene = document.createElementNS(NS, "svg"); scene.setAttribute("class", "scene"); scene.setAttribute("aria-hidden", "true"); theatre.append(scene);
    const el = (tag, attrs, into) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); into.append(e); return e; };
    const floor = el("path", { "stroke-width": 2.6 }, scene), cast = el("g", {}, scene), air = el("g", {}, scene), talk = el("g", {}, scene), INK = "#111";
    const LOOKS = [["#f2c9a5", "#3b2a20", "#5ab1ff"], ["#8d5a3b", "#3d302c", "#c792ff"], ["#f6d5b8", "#c9762f", "#6fd08c"], ["#f3cda9", "#5a3822", "#ff7a8a"], ["#e6b58c", "#54443f", "#ffd84d"], ["#a56f49", "#4d3226", "#ff9ed0"]];
    const HAIR = [  // drawn on a head of radius 15 at the origin; long hair goes behind
      ["", "M-15 -2C-17 -20 17 -22 15 -2C10 -8 4 -10 -4 -9C-9 -8 -12 -6 -15 -2Z"], ["", "M-14 -5C-14 -19 14 -19 14 -5C8 -10 -8 -10 -14 -5Z"], ["", "M-15 -1L-17 -14L-9 -13L-6 -22L1 -15L9 -21L10 -13L17 -13L15 -1C8 -9 -8 -9 -15 -1Z"],
      ["M-17 0C-20 -22 20 -22 17 0L19 20C12 24 -12 24 -19 20Z", "M-15 0C-16 -20 16 -20 15 0C10 -4 2 -8 0 -12C-3 -7 -10 -3 -15 0Z"], ["M-14 -12A8 8 0 1 0 -22 -4ZM14 -12A8 8 0 1 1 22 -4Z", "M-15 -1C-16 -20 16 -20 15 -1C9 -10 -9 -10 -15 -1Z"], ["M-17 2C-22 -20 22 -20 17 2C18 12 12 14 10 10H-10C-12 14 -18 12 -17 2Z", "M-15 1C-16 -20 16 -20 15 1V-5H-15Z"]];
    const people = LOOKS.map(([skin, hair, wear], i) => {
      const g = el("g", {}, cast), shade = el("ellipse", { rx: 17, ry: 4, fill: "#000", "fill-opacity": 0.5, stroke: "none" }, g), all = el("g", {}, g), legs = el("path", { stroke: boy(i) ? "#7f8fb3" : skin, "stroke-width": 8 }, all), shoes = el("path", { stroke: "#fff", "stroke-width": 8 }, all);
      const top = el("g", {}, all), farArm = el("path", { stroke: skin, "stroke-width": 6 }, top), back = HAIR[i][0] ? el("path", { d: HAIR[i][0], fill: hair, stroke: INK, "stroke-width": 1.5, transform: "translate(0 -58)" }, top) : 0;
      el("path", { d: boy(i) ? "M-12 -40C-12 -45 12 -45 12 -40L13 -19H-13Z" : "M-9 -43C-6 -45 6 -45 9 -43L10 -31L19 -12H-19L-10 -31Z", fill: wear, stroke: INK, "stroke-width": 1.5 }, top);
      const arm = el("path", { stroke: skin, "stroke-width": 6 }, top), ring = el("g", { opacity: 0 }, top); el("circle", { r: 5, stroke: "#ffd84d", "stroke-width": 2.6, cy: 2 }, ring); el("path", { d: "M-5 -7L0 -2L5 -7L2 -11H-2Z", fill: "#bdf0ff", stroke: INK, "stroke-width": 1 }, ring);
      const head = el("g", {}, top); el("circle", { r: 15, fill: skin, stroke: INK, "stroke-width": 1.5 }, head); el("path", { d: "M-9 5h0M9 5h0", stroke: "#f08a8a", "stroke-width": 6, opacity: 0.55 }, head);
      const eyes = el("path", { stroke: INK, "stroke-width": 3.6 }, head), mouth = el("path", { stroke: INK, "stroke-width": 2 }, head); el("path", { d: HAIR[i][1], fill: hair, stroke: INK, "stroke-width": 1.5 }, head);
      const name = el("text", { y: 17, "text-anchor": "middle", class: "name" }, g); name.textContent = NAMES[i];
      return { i, g, shade, all, top, legs, shoes, arm, farArm, ring, head, eyes, mouth, name, x: 0, y: 0, to: [0, 0], fast: 150, walk: 0, kneel: false, mood: "ok", act: null, t: 0, face: 1, cloud: null };
    });
    const FACES = { ok: ["M-6 -1h0M6 -1h0", "M-4 6Q0 9 4 6"], shy: ["M-5 -2h0M7 -2h0", "M-2 7Q0 5 3 7"], love: ["M-9 0Q-6 -5 -3 0M3 0Q6 -5 9 0", "M-5 5Q0 13 5 5"], sad: ["M-7 0h0M7 0h0M-10 -6L-4 -8M10 -6L4 -8", "M-4 9Q0 4 4 9"], out: ["M-9 -4l6 6M-3 -4l-6 6M3 -4l6 6M9 -4l-6 6", "M-3 7h6"], cross: ["M-6 0h0M6 0h0M-10 -7L-3 -4M10 -7L3 -4", "M-4 7h8"] };
    const HEART = "M0 4C-3 -4 -14 -3 -13 6C-12 13 -4 18 0 23C4 18 12 13 13 6C14 -3 3 -4 0 4Z", bits = [];
    let wide_ = 300, size = 1, frame = 0, last = 0, clock = 0, joke = 0, party = false, bubble = null;
    const puff = (d, x, y, vx, vy, more = {}) => { const { life = 1.2, g = 0, spin = 0, scale = 1, ...a } = more; bits.push({ e: el("path", { d, stroke: INK, "stroke-width": 1.2, ...a }, air), x, y, vx, vy, g, spin, scale, life, t: 0 }); };
    const hearts = (x, y, n) => { for (let i = 0; i < n; i++) puff(HEART, x + (Math.random() - 0.5) * 30, y, (Math.random() - 0.5) * 60, -30 - 50 * Math.random(), { fill: ["#ff5c77", "#ff9ab0", "#ffd0da"][i % 3], life: 1.4 + 0.6 * Math.random(), scale: 0.4 + 0.5 * Math.random() }); };
    const speak = (p, text) => { bubble?.remove(); bubble = null; if (!text) return; bubble = el("g", {}, talk); const w = text.length * 8.6 + 22, x = clamp(p.x, w / 2 + 4 - wide_, wide_ - w / 2 - 4), y = Math.max(-131, p.y - 98 * size); el("path", { d: `M${x - w / 2} ${y - 13}H${x + w / 2}V${y + 13}H${p.x + 7}L${p.x} ${y + 23}L${p.x - 7} ${y + 13}H${x - w / 2}Z`, fill: "#fff", stroke: INK, "stroke-width": 2 }, bubble); el("text", { x, y: y + 6, "text-anchor": "middle", class: "speech" }, bubble).textContent = text; };
    const post = j => [(-1 + (2 * (j - 3) + 1) / 3) * wide_ + 15 * size, -4], queue = m => [-wide_ + (28 + m * 44) * size, 122], beside = j => { const [x, y] = post(j); return [x - 39 * size, y]; }, before = j => { const [x, y] = post(j); return [Math.min(x + 42 * size, wide_ - 16), y + 14 * size]; };
    const settle = snap => { for (const p of people) { if (p.act) continue; p.to = boy(p.i) ? partner[p.i] !== undefined ? beside(partner[p.i]) : queue(p.i) : post(p.i); if (snap || still.matches) [p.x, p.y] = p.to; } };
    const calm = p => { p.act = null; p.kneel = false; p.mood = "ok"; p.cloud = null; };
    const act = (p, name) => { p.act = name; p.t = 0; p.from = [p.x, p.y]; p.kneel = false; };
    const LINES = ["marry me?", "be mine?", "hey, fancy a kebab?", "I wrote you an essay"], NO = ["nope", "it’s not you…", "ew, no", "I have a boyfriend"], YES = ["yes!!", "go on then", "omg yes"];
    let asked = 0;
    const perform = e => {      // act out one step, and say how long it takes
      const m = people[e.m], w = people[e.w];
      if (e.type === "ask") { party = false; speak(); calm(m); for (const p of people) if (!boy(p.i)) p.mood = partner[p.i] === undefined ? "ok" : "love"; m.to = before(e.w); m.asking = e.w; m.mood = "shy"; settle(); m.to = before(e.w); if (still.matches) [m.x, m.y] = m.to; asked++; return 2100; }
      m.asking = undefined; m.kneel = false;
      if (e.type === "no") {
        speak(w, NO[joke % 4]); w.mood = "cross"; m.mood = "sad"; puff("M0 4C-3 -4 -14 -3 -13 6C-12 13 -4 18 0 23L-4 14L3 10Z", m.x - 4, m.y - 80 * size, -24, -20, { fill: "#ff5c77", g: 160, spin: -90 }); puff("M0 4C3 -4 14 -3 13 6C12 13 4 18 0 23L-4 14L3 10Z", m.x + 4, m.y - 80 * size, 24, -20, { fill: "#ff5c77", g: 160, spin: 90 });
        act(m, still.matches ? null : ["faint", "launch", "rain"][joke++ % 3]); if (still.matches) settle(); return 2500;
      }
      speak(w, YES[asked % 3]); m.mood = w.mood = "love"; hearts((m.x + w.x) / 2, w.y - 60 * size, 12); m.act = null; m.to = beside(e.w); if (still.matches) settle();
      act(w, "hop"); if (e.old !== undefined) { const o = people[e.old]; o.mood = "out"; act(o, still.matches ? null : "launch"); if (still.matches) { settle(); } for (let i = 0; i < 6; i++) puff("M0 -6L2 -2L6 0L2 2L0 6L-2 2L-6 0L-2 -2Z", o.x, o.y - 30 * size, 90 * Math.cos(i), 90 * Math.sin(i), { fill: "#ffd84d", life: 0.5 }); }
      return e.old === undefined ? 1700 : 2400;
    };
    const finale = () => { speak(); for (const p of people) { calm(p); p.mood = "love"; } settle(); party = true; };
    const paint = p => {
      const moving = Math.hypot(p.to[0] - p.x, p.to[1] - p.y) > 1 && !p.act, sw = moving ? 9 * Math.sin(p.walk) : 0; let hop = moving ? -3 * Math.abs(Math.sin(p.walk)) : 0, turn = 0, tilt = 0, lift = 0;
      if (p.act === "hop") hop = -16 * Math.abs(Math.sin(p.t * 9)) * Math.max(0, 1 - p.t);
      if (p.act === "faint") turn = p.t < 0.35 ? -90 * (p.t / 0.35) ** 2 : p.t < 1.5 ? -90 + (p.t < 0.5 ? 9 * Math.sin((p.t - 0.35) * 40) * (1 - (p.t - 0.35) / 0.15) : 0) : -90 * (1 - (p.t - 1.5) / 0.3);
      if (p.act === "launch") turn = -900 * Math.min(1, p.t / 1.25) ** 0.9;
      if (party) { const beat = clock * 7 + (boy(p.i) ? 0 : Math.PI); hop = -7 * Math.abs(Math.sin(beat / 2)); tilt = 9 * Math.sin(clock * 3.5); lift = 1; }
      const spin = p.act === "launch" ? 26 : 0;
      p.g.setAttribute("transform", `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) scale(${size})`); p.shade.setAttribute("transform", `scale(${p.act === "launch" ? 0.5 : 1})`);
      p.all.setAttribute("transform", `translate(0 ${hop.toFixed(1)}) rotate(${(turn + tilt).toFixed(1)} 0 ${-spin}) scale(${p.face} 1)`);
      const k = p.kneel; p.top.setAttribute("transform", `translate(0 ${k ? 11 : 0})`);
      p.legs.setAttribute("d", k ? "M4 -10L14 -10V-4M-5 -10L-7 -3L-17 -3" : `M-6 -19L${-6 + sw} -5M6 -19L${6 - sw} -5`); p.shoes.setAttribute("d", k ? "M14 -1h4M-18 -2h0" : `M${-6 + sw} -2h3M${6 - sw} -2h3`);
      const wave = 10 * Math.sin(clock * 16), up = lift || p.act === "launch" || p.act === "hop";
      p.arm.setAttribute("d", k ? "M9 -36L24 -42" : up ? `M9 -37L20 ${-54 + wave / 3}` : p.mood === "cross" ? "M9 -36L17 -28L10 -25" : `M9 -36L${13 - sw * 0.7} -22`); p.farArm.setAttribute("d", up ? `M-9 -37L-20 ${-54 - wave / 3}` : p.mood === "cross" ? "M-9 -36L-17 -28L-10 -25" : `M-9 -36L${-13 + sw * 0.7} -22`);
      p.ring.setAttribute("opacity", k ? 1 : 0); p.ring.setAttribute("transform", "translate(28 -47)");
      p.head.setAttribute("transform", `translate(0 -58) rotate(${p.mood === "sad" ? 10 : p.mood === "love" ? 5 * Math.sin(clock * 5) : 0})`); const f = FACES[p.act === "launch" || p.act === "faint" && p.t > 0.3 && p.t < 1.6 ? "out" : p.mood]; p.eyes.setAttribute("d", f[0]); p.mouth.setAttribute("d", f[1]);
      p.name.setAttribute("opacity", p.act === "launch" || p.act === "faint" ? 0 : 1);
    };
    const tick = t => {
      if (!scene.clientHeight || theatre.hidden) { frame = 0; return; }
      const dt = clamp((t - last) / 1000, 0, 0.05); last = t; clock += dt;
      for (const p of people) {
        if (p.act) {
          p.t += dt; const home = queue(p.i);
          if (p.act === "hop" && p.t > 1) p.act = null;
          if (p.act === "faint" && p.t > 1.8) { p.act = null; p.to = home; p.mood = "sad"; }
          if (p.act === "launch") { const u = Math.min(1, p.t / 1.25); p.x = p.from[0] + (home[0] - p.from[0]) * u; p.y = p.from[1] + (home[1] - p.from[1]) * u - 150 * Math.sin(Math.PI * u); if (u === 1) { p.act = null; p.to = home; p.mood = "sad"; for (let i = 0; i < 5; i++) puff("M-7 0A7 7 0 1 0 7 0A7 7 0 1 0 -7 0Z", p.x + (i - 2) * 7, p.y, (i - 2) * 30, -14, { fill: "#cfcfcf", life: 0.6 }); } }
          if (p.act === "rain") { p.act = null; p.cloud = 3.2; p.to = home; p.mood = "sad"; }
        }
        const dx = p.to[0] - p.x, dy = p.to[1] - p.y, d = Math.hypot(dx, dy);
        if (!p.act && d > 0.5) { const go = Math.min(d, (p.cloud ? 75 : 190) * dt); p.x += dx / d * go; p.y += dy / d * go; p.walk += dt * (p.cloud ? 7 : 13); if (Math.abs(dx) > 4) p.face = dx < 0 ? -1 : 1; }
        else if (p.asking !== undefined && !p.kneel) { p.kneel = true; p.face = -1; speak(p, LINES[asked % 4]); }
        else if (d <= 0.5 && !p.act && !p.kneel) p.face = 1;
        if (p.cloud) { p.cloud -= dt; if (p.cloud <= 0) p.cloud = null; else { if (Math.random() < dt * 5) puff("M-16 4C-24 4 -23 -7 -14 -7C-12 -17 4 -17 6 -8C16 -11 22 4 12 4Z", p.x, p.y - 92 * size, 0, 0, { fill: "#9aa3b0", life: 0.35 }); if (Math.random() < dt * 34) puff("M0 0V7", p.x + (Math.random() - 0.5) * 26, p.y - 84 * size, 0, 170, { stroke: "#6db8ff", "stroke-width": 2.4, life: 0.42 }); } }
        paint(p);
      }
      if (party && Math.random() < dt * 5) { const j = 3 + Math.floor(Math.random() * 3), [x, y] = post(j); hearts(x - 16 * size, y - 70 * size, 1); }
      const order = [...people].sort((a, b) => a.y - b.y || a.i - b.i); if (order.some((p, n) => cast.children[n] !== p.g)) cast.append(...order.map(p => p.g));
      for (let n = bits.length - 1; n >= 0; n--) { const b = bits[n]; b.t += dt; if (b.t > b.life) { b.e.remove(); bits.splice(n, 1); continue; } b.vy += b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.e.setAttribute("transform", `translate(${b.x.toFixed(1)} ${b.y.toFixed(1)}) rotate(${(b.spin * b.t).toFixed(0)}) scale(${b.scale * size})`); b.e.setAttribute("opacity", Math.min(1, 3 * (1 - b.t / b.life))); }
      frame = requestAnimationFrame(tick);
    };
    const roll = () => { if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); } };
    const curtain = up => { theatre.hidden = !up; board.hidden = up; root.classList.toggle("playing", up); mix.textContent = up ? "Back to lists" : "Shuffle"; if (up) fit(); };
    const fit = () => {
      if (!scene.clientHeight) return; const w = 150 * scene.clientWidth / scene.clientHeight, moved = w !== wide_; wide_ = w; size = clamp(w / 330, 0.72, 1.12); scene.setAttribute("viewBox", `${-w} -150 ${2 * w} 300`); floor.setAttribute("d", `M${-w} ${20 * size}H${w}`);
      if (moved) settle(true); roll();
    };
    new ResizeObserver(fit).observe(theatre);

    const show = () => {
      if (board.hidden) return;
      rows.forEach(({ row, chips }, i) => {
        row.classList.toggle("on", !!asking && asking.includes(i));
        chips.forEach((c, k) => {
          const j = lists[i][k], no = turned.has(boy(i) ? `${i}${j}` : `${j}${i}`);
          c.textContent = NAMES[j][0]; c.setAttribute("aria-label", `${NAMES[j]}, choice ${k + 1}. Use the left and right arrow keys to move.`); c.title = NAMES[j];
          c.classList.toggle("got", partner[i] === j); c.classList.toggle("no", no);
          c.classList.toggle("ask", !!asking && asking.includes(i) && asking.includes(j));
        });
      });
      const r = ties.getBoundingClientRect(); if (!r.width) return;
      const at = i => { const q = rows[i].token.getBoundingClientRect(); return [(boy(i) ? q.right : q.left) - r.left, q.top + q.height / 2 - r.top]; };
      ties.replaceChildren();
      const tie = (i, j, cls) => { const e = document.createElementNS(NS, "path"); e.setAttribute("d", line([at(i), at(j)])); e.setAttribute("class", cls); ties.append(e); };
      for (let i = 0; i < 3; i++) if (partner[i] !== undefined) tie(i, partner[i], "tie");
      if (asking) tie(...asking, "asking");
    };

    function* propose() {
      const next = [0, 0, 0], free = [0, 1, 2];
      while (free.length) {
        const m = free.shift(), w = lists[m][next[m]++], old = partner[w];
        asking = [m, w]; yield { type: "ask", m, w, text: `${NAMES[m]} asks ${NAMES[w]}.` };
        asking = null;
        if (old === undefined) { partner[m] = w; partner[w] = m; yield { type: "yes", m, w, text: `${NAMES[w]} is single, so she says yes for now.` }; }
        else if (lists[w].indexOf(m) < lists[w].indexOf(old)) {
          delete partner[old]; partner[m] = w; partner[w] = m; turned.add(`${old}${w}`); free.unshift(old);
          yield { type: "yes", m, w, old, text: `${NAMES[w]} likes ${NAMES[m]} more, so she leaves ${NAMES[old]}.` };
        } else { turned.add(`${m}${w}`); free.unshift(m); yield { type: "no", m, w, text: `${NAMES[w]} would rather stay with ${NAMES[old]}.` }; }
      }
    }
    const step = quick => {
      const s = flow.next();
      if (s.done) { flow = null; run.textContent = "Watch again"; say.textContent = "Done. No pair would rather run off together."; finale(); }
      else if (!quick) { say.textContent = s.value.text; timer = setTimeout(() => step(), perform(s.value)); }
    };
    const reset = text => { clearTimeout(timer); flow = null; asking = null; partner = {}; turned.clear(); run.textContent = "Match them"; say.textContent = text; show(); };
    run.addEventListener("click", () => {
      if (flow) { clearTimeout(timer); while (flow) step(true); return; }
      reset(""); party = false; for (const p of people) { calm(p); p.asking = undefined; } speak(); curtain(true); settle(true); flow = propose(); run.textContent = "Skip to end"; say.textContent = "The boys line up."; timer = setTimeout(() => step(), 900);
    });
    mix.addEventListener("click", () => {
      if (!board.hidden) shuffle(); else { if (flow) { clearTimeout(timer); while (flow) step(true); } curtain(false); run.textContent = "Match them"; say.textContent = "Drag the letters to change the order."; show(); }
    });
    const shuffle = () => {
      lists.forEach(l => { for (let k = 2; k; k--) { const n = Math.floor(Math.random() * (k + 1)); [l[k], l[n]] = [l[n], l[k]]; } });
      reset("New lists. The boys do the asking.");
    };
    root.append(bar); root.classList.add("hint"); reset("Drag the letters to change the order.");
    new ResizeObserver(show).observe(root);
  }

  const stage = document.querySelector(".stage"), slides = [...stage.querySelectorAll(".graphic")];
  let tapped = 0;      // two quick taps on a drawing must not zoom the page on a phone
  stage.addEventListener("touchend", e => { if (!e.target.closest(".graphic svg") || e.target.closest("button")) return; if (e.timeStamp - tapped < 400 && e.cancelable) e.preventDefault(); tapped = e.timeStamp; }, { passive: false });
  const count = stage.querySelector(".count");
  let at = 0;
  const go = step => { slides[at].hidden = true; at = (at + step + slides.length) % slides.length; slides[at].hidden = false; count.textContent = `${at + 1}/${slides.length}`; };
  stage.querySelector(".prev").addEventListener("click", () => go(-1));
  stage.querySelector(".next").addEventListener("click", () => go(1));
  stage.addEventListener("keydown", e => { if (e.key === "ArrowLeft") go(-1); else if (e.key === "ArrowRight") go(1); });
})();
