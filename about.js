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
  const presses = e => {
    const svg = e.ownerSVGElement, list = [];
    svg.addEventListener("pointerdown", p => { const q = svg.getBoundingClientRect(); list.push([((p.clientX - q.left) / q.width * 2 - 1) * H * q.width / q.height, ((p.clientY - q.top) / q.height * 2 - 1) * H]); });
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
    /* A globe seen from far away, with the great circle from Hong Kong to London. The cursor is a storm cloud:
       the plane follows the route, but steers away from the cloud and loops the loop if it gets caught. */
    flight(add) {
      const D = Math.PI / 180, unit = ([a, b]) => [Math.cos(b * D) * Math.cos(a * D), Math.cos(b * D) * Math.sin(a * D), Math.sin(b * D)];
      const p = unit([114.17, 22.3]), q = unit([-0.13, 51.5]), whole = Math.acos(p[0] * q[0] + p[1] * q[1] + p[2] * q[2]);
      const great = range(0, 1, 100).map(t => { const a = Math.sin((1 - t) * whole) / Math.sin(whole), b = Math.sin(t * whole) / Math.sin(whole); return [0, 1, 2].map(i => a * p[i] + b * q[i]); });
      const grid = [...range(-180, 160, 17).map(a => range(-80, 80, 32).map(b => unit([a, b]))), ...range(-60, 80, 7).map(b => range(-180, 180, 72).map(a => unit([a, b])))];
      const finer = c => c.flatMap((u, i) => { const v = c[(i + 1) % c.length], n = Math.max(1, Math.ceil(Math.hypot(u[0] - v[0], u[1] - v[1]) / 5)); return range(0, n - 1, Math.max(1, n - 1)).slice(0, n).map(k => unit([u[0] + (v[0] - u[0]) * k / n, u[1] + (v[1] - u[1]) * k / n])); });
      const coasts = COASTS.map(finer);
      const rim = add("circle", { "stroke-width": 2 }), lines = add("path", { "stroke-width": 1, opacity: 0.35 }), land = add("path", { class: "tint", "fill-rule": "evenodd" }), shore = add("path", { "stroke-width": 1.2, opacity: 0.8 });
      const route = add("path", { "stroke-width": 2.6, "stroke-dasharray": "2 9" }), trail = add("path", { "stroke-width": 4 }), ends = add("path", { "stroke-width": 16 });
      const names = ["Hong Kong", "UK"].map(t => { const e = add("text"); e.textContent = t; return e; });
      const plane = add("path", { class: "ball", d: "M27 0C27 -4 22 -5 17 -5L6 -5L-6 -25L-12 -25L-6 -5L-17 -5L-23 -12L-27 -12L-24 0L-27 12L-23 12L-17 5L-6 5L-12 25L-6 25L6 5L17 5C22 5 27 4 27 0Z" });
      const storm = add("g"), bolt = add("path", { d: "M4 16L-10 38H1L-6 58L16 31H5L13 16Z", fill: "#ffd84d", stroke: "#111", "stroke-width": 2.5 }), cloud = add("path", { d: "M-34 20C-54 20 -54 -6 -36 -8C-36 -30 -8 -36 2 -20C16 -32 38 -20 34 -4C52 -4 52 20 34 20Z", fill: "#aeb4bd", stroke: "#111", "stroke-width": 3 });
      const face = add("path", { d: "M-15 -4L-7 0M15 -4L7 0M-10 5h0M10 5h0M-6 14Q0 9 6 14", stroke: "#111", "stroke-width": 3 }); storm.append(bolt, cloud, face);
      const say = add("text", { "text-anchor": "middle", y: 206, style: "stroke:#111;stroke-width:9px;paint-order:stroke;font-size:24px" });
      let half = 0, path, km, at, head, been, flown, loop, landed = 0, clock = 0;
      const depart = () => { at = [...path[0]]; head = Math.atan2(path[6][1] - at[1], path[6][0] - at[0]); been = [[...at]]; flown = loop = 0; };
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
          names.forEach((e, n) => { const c = path[n * 100]; e.setAttribute("text-anchor", n ? "end" : wide ? "start" : "middle"); e.setAttribute("x", n ? Math.max(c[0] - 16, 44 - half) : wide ? c[0] + 18 : clamp(c[0], 74 - half, half - 74)); e.setAttribute("y", c[1] + (n ? 8 : wide ? 24 : 34)); });
          depart(); if (still.matches) { at = [...path[45]]; been = path.slice(0, 46); head = Math.atan2(path[46][1] - at[1], path[46][0] - at[0]); }
        }
        const k = wide ? 1 : 0.68, c = [s.gx, s.gy], dx = active ? at[0] - c[0] : 1e4, dy = active ? at[1] - c[1] : 0, far = Math.hypot(dx, dy) || 1, near = clamp(1 - far / (190 * k), 0, 1);
        if (dt && !still.matches) {
          clock += dt;
          if (landed > 0) { landed -= dt; if (landed <= 0) depart(); }
          else {
            let j = 0; path.forEach((v, i) => { if (Math.hypot(v[0] - at[0], v[1] - at[1]) < Math.hypot(path[j][0] - at[0], path[j][1] - at[1])) j = i; });
            const goal = path[Math.min(100, j + 9)], gx = goal[0] - at[0], gy = goal[1] - at[1], g = Math.hypot(gx, gy) || 1, turn = gx * dy - gy * dx > 0 ? 1 : -1;
            let ux = gx / g + near * (3.4 * dx - 1.6 * turn * dy) / far, uy = gy / g + near * (3.4 * dy + 1.6 * turn * dx) / far;
            const wx = half - 40, wy = 190; ux -= 5 * clamp((Math.abs(at[0]) - wx + 40) / 40, 0, 1.5) * Math.sign(at[0]) * near; uy -= 5 * clamp((Math.abs(at[1]) - wy + 40) / 40, 0, 1.5) * Math.sign(at[1]) * near;
            const off = Math.atan2(Math.sin(Math.atan2(uy, ux) - head), Math.cos(Math.atan2(uy, ux) - head)), most = (2.6 + 9 * near) * dt; head += clamp(off, -most, most);
            const go = (92 + 230 * near) * k * dt; at[0] = clamp(at[0] + Math.cos(head) * go, -wx, wx); at[1] = clamp(at[1] + Math.sin(head) * go, -wy - 15, wy); flown += go * km;
            if (far < 34 * k && loop <= 0) loop = 1; if (loop > 0) loop -= dt / 0.7;
            const last = been[been.length - 1]; if (Math.hypot(at[0] - last[0], at[1] - last[1]) > 4) been.push([...at]); if (been.length > 900) been.shift();
            if (Math.hypot(at[0] - path[100][0], at[1] - path[100][1]) < 16 * k) { landed = 2.8; at = [...path[100]]; }
          }
        }
        trail.setAttribute("d", line([...been, at]));
        const roll = loop > 0 ? 1 - loop : 0, big = (wide ? 1.15 : 0.85) * (1 + 0.55 * Math.sin(Math.PI * roll));
        plane.setAttribute("transform", `translate(${at[0]} ${at[1]}) rotate(${head / D + 360 * roll}) scale(${big} ${big * (roll ? Math.cos(2 * Math.PI * roll) : 1)})`);
        storm.setAttribute("opacity", active ? 1 : 0); storm.setAttribute("transform", `translate(${c[0]} ${c[1]}) scale(${k})`); bolt.setAttribute("opacity", near > 0.3 && Math.sin(clock * 26) > -0.2 ? 1 : 0);
        const trip = v => (Math.round(v / 100) * 100).toLocaleString("en-GB");
        say.textContent = landed > 0 ? flown > 10300 ? `Made it. ${trip(flown - 9640)} km further than planned` : "Landed, right on time" : loop > 0 ? "Missed me!" : flown > 26000 ? "This is your captain. We’re a bit lost" : active ? `${trip(flown)} km flown` : "";
        return !still.matches;
      } };
    },

    /* Pursuit curves: both dogs always run straight at the treat, wherever it is right now.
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

      const pack = [choc, cream]; let turn = 2.2, half = 0, k = 1, crowded = false, time = 0;
      const run = (g, dt) => {
        const aim = [clamp(g[0], -half + 60 * k, half - 60 * k), clamp(g[1], -230 + 112 * k, 224 - 146 * k)];
        for (const d of pack) {
          const dx = aim[0] - d.at[0], dy = aim[1] - d.at[1], far = Math.hypot(dx, dy) || 1, stop = 112 * k, go = crowded && far < stop * 1.8 ? 0 : Math.min(Math.max(0, far - stop), d.speed * dt * clamp((far - stop) / 40, 0, 1));
          d.at[0] += dx / far * go; d.at[1] += dy / far * go; d.going = go / Math.max(dt, 0.001) > 25; d.hop = d.going ? d.hop + go / 20 : 0; d.joy = clamp(d.joy + (far < stop * 1.9 ? dt : -2 * dt), 0, 1);
          if (go > 0.05) d.track.push([...d.at]); if (d.track.length > 200) d.track.shift();
        }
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
        time += dt; if (!active && !still.matches) turn += dt * 0.78;
        const g = active ? [s.gx, s.gy] : idle();
        if (dt && !still.matches) run(g, dt);
        treat.setAttribute("transform", `translate(${g[0]} ${g[1]}) rotate(-24)`);
        pack.forEach((d, i) => {
          const dx = g[0] - d.at[0], dy = g[1] - d.at[1], far = Math.hypot(dx, dy) || 1, m = Math.min(1, far / 60), step = Math.sin(d.hop), up = Math.abs(step), glad = d.joy > 0.55;
          d.wink -= dt; if (d.wink < -0.14) d.wink = 1.6 + 3 * r();
          d.trail.setAttribute("d", d.track.length > 1 ? line(d.track) : "");
          d.body.setAttribute("transform", `translate(${d.at[0]} ${d.at[1] - up * 11 * k}) scale(${k * (1 - 0.03 * up)} ${k * (1 + 0.04 * up)})`); d.shade.setAttribute("transform", `translate(0 ${up * 11})`);
          d.legs.forEach((l, n) => l.setAttribute("transform", `translate(0 ${d.going ? -9 * Math.max(0, n ? step : -step) : 0})`));
          d.tail.setAttribute("transform", `rotate(${still.matches ? 0 : (glad ? 17 : 8) * Math.sin(time * (glad ? 19 : 9) + i)} 44 116)`);
          d.head.setAttribute("transform", `rotate(${clamp(dx / 30, -9, 9) + (glad ? 7 * Math.sin(time * 1.9 + i * 2) : 0)} 0 34)`);
          d.ears.forEach((e, n) => e.setAttribute("transform", `rotate(${(n ? 1 : -1) * (d.going ? 9 * up : glad ? 3 * Math.sin(time * 5 + n) : 0)} ${n ? 40 : -40} -22)`));
          d.look.forEach(f => f(dx / far * m, dy / far * m, d.wink < 0 ? 0.08 : 1)); d.lick(8 + 3 * Math.sin(time * 13 + i), clamp((d.joy - 0.35) * 2.5, 0, 1));
          const u = (time * 0.55 + i * 0.5) % 1; d.heart.setAttribute("opacity", glad && !still.matches ? Math.min(1, 3 * (1 - u), 6 * u) : 0); d.heart.setAttribute("transform", `translate(${(i ? 34 : -34) + 7 * Math.sin(u * 7)} ${-84 - 46 * u}) scale(${0.5 + 0.4 * u})`);
        });
        const front = cream.at[1] >= choc.at[1] ? cream : choc;
        if (treat.previousSibling !== front.body) treat.before(front === cream ? choc.body : cream.body, front.body);
        return !still.matches;
      } };
    },

    /* Twelve 9s. Running over one turns it upside down, which makes it a 6, and it stays that way until you run over it again. */
    nines(add) {
      const all = range(0, 11, 11).map(() => { const e = add("text", { "text-anchor": "middle" }); e.textContent = "9"; return { e, turn: 0, goal: 0 }; });
      const mean = add("text"), label = add("text"); label.textContent = "average";
      let over = -1;
      return { home: () => [0, 0], draw(s, x, y, dt, active) {
        const wide = s.half > 420, cols = wide ? 6 : 4, size = wide ? 200 : 128, left = -s.half + (wide ? 185 : 58), right = wide ? s.half - 440 : s.half - 58;
        const spot = i => [left + (right - left) * (i % cols) / (cols - 1), wide ? (i < 6 ? -96 : 96) : -158 + 118 * Math.floor(i / cols)];
        const on = active ? all.findIndex((_, i) => { const [cx, cy] = spot(i); return Math.abs(s.gx - cx) < size * 0.3 && Math.abs(s.gy - cy) < size * 0.42; }) : -1;
        if (on >= 0 && on !== over) all[on].goal += 180;
        over = on;
        let sum = 0, moving = false;
        all.forEach((n, i) => {
          const d = n.goal - n.turn, [cx, cy] = spot(i);
          n.turn += d * (still.matches ? 1 : 1 - Math.exp(-9 * dt)); if (Math.abs(d) > 0.3) moving = true; else n.turn = n.goal;
          n.e.setAttribute("y", size * 0.355); n.e.setAttribute("style", `font-size:${size}px`);
          n.e.setAttribute("transform", `translate(${cx} ${cy}) rotate(${n.turn})`);
          sum += Math.round(n.turn / 180) % 2 ? 6 : 9;
        });
        mean.textContent = (sum / 12).toFixed(sum % 6 ? 2 : 1);
        mean.setAttribute("style", `font-size:${wide ? 72 : 36}px;letter-spacing:-.04em`); label.setAttribute("style", `font-size:${wide ? 22 : 20}px;font-weight:400`);
        mean.setAttribute("x", wide ? s.half - 325 : left - 32); mean.setAttribute("y", wide ? 8 : 207); label.setAttribute("x", wide ? s.half - 322 : left + 50); label.setAttribute("y", wide ? 40 : 205);
        return moving;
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
      let half = 0, people = [], vans = [], of = [], held = -1, solving = null, yours = 0, verdict = "", big = 1;
      const nearest = p => { let b = 0; vans.forEach((c, i) => { if (Math.hypot(p[0] - c[0], p[1] - c[1]) < Math.hypot(p[0] - vans[b][0], p[1] - vans[b][1])) b = i; }); return b; };
      const cost = () => Math.sqrt(people.reduce((n, p) => { const c = vans[nearest(p)]; return n + (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2; }, 0) / people.length) / PACE;
      const park = k => { while (vans.length > k) vans.pop(); while (vans.length < k) { const i = vans.length, wide = half > 420; vans.push(wide ? [-half + 150 + (i % 5) * 74, 150 - Math.floor(i / 5) * 52] : [-half + 36 + (i % 5) * 66, 180 - Math.floor(i / 5) * 46]); } };
      const stop = () => { solving = null; verdict = ""; button.textContent = "Run k-means"; };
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
            const u = Math.min(1, solving.t / (solving.rounds < 3 ? 0.6 : 0.3)), e = u * u * (3 - 2 * u); vans = solving.from.map((v, i) => [v[0] + (solving.to[i][0] - v[0]) * e, v[1] + (solving.to[i][1] - v[1]) * e]);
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
        return !!solving;
      } };
    },

    /* Tones as pitch curves on the usual five-level scale. The drawn line is compared with every tone and the closest one in each language lights up.
       The button plays the drawn line as pitch, from 120 Hz at the bottom to 240 Hz at the top. */
    tones(add, box, wake) {
      const SETS = [
        ["Mandarin “ma”", [["媽", "mother", 5, 5], ["麻", "hemp", 3, 5], ["馬", "horse", 2, 1, 4], ["罵", "scold", 5, 1]]],
        ["Cantonese “si”", [["詩", "poem", 5, 5], ["史", "history", 2, 5], ["試", "try", 3, 3], ["時", "time", 2, 1], ["市", "market", 2, 3], ["事", "matter", 2, 2]]]
      ];
      const levels = add("path", { "stroke-width": 1.4, opacity: 0.45 }), ink = add("path", { "stroke-width": 8 }), pen = add("path", { "stroke-width": 20 });
      const say = (t, anchor = "start") => { const e = add("text", { "text-anchor": anchor }); e.textContent = t; return e; };
      const high = say("high"), low = say("low"), hint = say("draw a tone here", "middle");
      const rows = SETS.map(([name, words]) => ({ name: say(name), cells: words.map(([char, means, ...path]) => ({ path, back: add("rect", { stroke: "none", fill: "#fff" }), curve: add("path", { "stroke-width": 3 }), char: say(char, "middle"), means: say(means, "middle") })) }));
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
      let sound = null, audio;
      const play = () => {
        if (!area) return;
        if (!touched || trace.length < 2) { const p = DEMO[Math.floor(time / 3) % DEMO.length]; touched = true; trace = range(0, 1, 30).map(u => [area[0] + (area[1] - area[0]) * (0.14 + 0.72 * u), area[3] - (at(p, u) - 1) / 4 * (area[3] - area[2])]); }
        audio ||= new (window.AudioContext || window.webkitAudioContext)(); audio.resume();
        if (sound) { try { sound.voice.stop(); } catch { } }
        const now = audio.currentTime + 0.04, path = follow(range(0, 1, 60)), voice = audio.createOscillator(), loud = audio.createGain();
        voice.type = "sawtooth"; voice.frequency.setValueCurveAtTime(new Float32Array(path.map(p => hertz(level(p)))), now, LONG);
        for (const [f, q, g] of [[320, 0.7, 0.5], [760, 5, 1], [1180, 7, 0.6], [2500, 9, 0.25]]) { const band = audio.createBiquadFilter(), much = audio.createGain(); band.type = f < 400 ? "lowpass" : "bandpass"; band.frequency.value = f; band.Q.value = q; much.gain.value = g; voice.connect(band).connect(much).connect(loud); }      // roughly an "ah"
        loud.gain.setValueAtTime(0, now); loud.gain.linearRampToValueAtTime(0.3, now + 0.05); loud.gain.setValueAtTime(0.3, now + LONG - 0.12); loud.gain.linearRampToValueAtTime(0, now + LONG); loud.connect(audio.destination);
        voice.start(now); voice.stop(now + LONG + 0.02); sound = { voice, path, t: 0 }; wake();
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
        const wide = s.half > 420, cell = wide ? Math.min(86, (2 * s.half - 270) * 0.55 / 6) : (2 * s.half - 24) / 6, side = wide ? 125 : 12;
        const next = wide ? [-s.half + side + 48, s.half - side - 6 * cell - 45, -140, 140] : [-s.half + 58, s.half - 14, -205, -45];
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
        put(high, l - 48, Y(5) + 6, 18); put(low, l - 48, Y(1) + 6, 18); put(hint, (l + rt) / 2, wide ? b + 42 : b + 28, 18);
        rows.forEach((row, n) => {
          const left = wide ? s.half - side - 6 * cell : -s.half + side, top = wide ? -190 + n * 200 : 14 + n * 110, tall = wide ? 142 : 80, win = long && best(row.cells);
          put(row.name, left, top, wide ? 22 : 18);
          row.cells.forEach((c, i) => {
            const cx = left + (i + 0.5) * cell, on = c === win, fill = on ? "#111" : "#fff", w = cell * 0.27, mid = top + (wide ? 38 : 20), h = wide ? 7 : 4;
            c.back.setAttribute("x", cx - cell / 2 + 2); c.back.setAttribute("y", top + (wide ? 12 : 6)); c.back.setAttribute("width", cell - 4); c.back.setAttribute("height", tall - 8); c.back.setAttribute("opacity", on ? 1 : 0);
            c.curve.setAttribute("d", line(c.path.map((v, k) => [cx - w + 2 * w * k / (c.path.length - 1), mid - (v - 3) * h]))); c.curve.setAttribute("stroke", fill);
            put(c.char, cx, top + (wide ? 100 : 58), wide ? Math.min(42, cell * 0.55) : 28, fill); put(c.means, cx, top + (wide ? 129 : 75), wide ? Math.min(17, cell * 0.235) : 15.5, fill);
          });
        });
        return demo || !!sound;
      } };
    },

    /* Nearest bus stop with a k-d tree. The map is cut into boxes, and any box further away than the best stop so far is skipped.
       The next bus on that stop's road hurries over, waits a moment and drives on. */
    stops(add) {
      const road = add("path", { "stroke-width": 9, opacity: 0.2 }), boxes = add("path", { "stroke-width": 1.2, opacity: 0.45 }), looked = add("path", { class: "tint strong" });
      const all = add("path", { "stroke-width": 8 }), walk = add("path", { "stroke-width": 4 }), ring = add("circle", { r: 13, "stroke-width": 4 }), you = add("circle", { r: 13, class: "ball" });
      const cabs = range(1, 24, 23).map(() => add("path", { class: "ball", d: "M-19 -9H15Q19 -9 19 -5V9H-19ZM-13 -4H-6M-2 -4H5M9 -4H14" })), text = add("text", { style: "stroke:#111;stroke-width:9px;paint-order:stroke;font-size:22px" }), here = add("text", { "text-anchor": "middle", style: "stroke:#111;stroke-width:9px;paint-order:stroke;font-size:20px" });
      here.textContent = "your bus is here";
      let half = 0, routes, points, tree, buses, last;
      const build = (pts, x0, y0, x1, y1) => {
        const box = [x0, y0, x1, y1]; if (pts.length <= 3) return { box, pts };
        const axis = x1 - x0 > y1 - y0 ? 0 : 1, by = [...pts].sort((a, b) => a[axis] - b[axis]), m = by.length >> 1, cut = (by[m - 1][axis] + by[m][axis]) / 2;
        return { box, kids: axis ? [build(by.slice(0, m), x0, y0, x1, cut), build(by.slice(m), x0, cut, x1, y1)] : [build(by.slice(0, m), x0, y0, cut, y1), build(by.slice(m), cut, y0, x1, y1)] };
      };
      const gap = ([x0, y0, x1, y1], p) => Math.hypot(Math.max(x0 - p[0], 0, p[0] - x1), Math.max(y0 - p[1], 0, p[1] - y1));
      const rect = ([x0, y0, x1, y1]) => `M${x0.toFixed(1)} ${y0.toFixed(1)}H${x1.toFixed(1)}V${y1.toFixed(1)}H${x0.toFixed(1)}Z`;
      const leaves = n => n.kids ? n.kids.flatMap(leaves) : [n];
      return { home: s => [0.12 * s.half, -52], draw(s, x, y, dt) {
        if (half !== s.half) {
          half = s.half; const across = Math.max(2, Math.round(half / 150));
          routes = [...[-142, 4, 138].map((c, i) => u => [u, c + 30 * Math.sin(u / 95 + i * 2.1) + 14 * Math.sin(u / 41 + i)]), ...range(1, across, across - 1).map(i => u => [-half + (i - 0.5) * 2 * half / across + 34 * Math.sin(u / 80 + i * 1.8), u])].map((f, i) => ({ f, end: i < 3 ? half : 230, way: i % 2 ? -1 : 1 }));
          buses = routes.flatMap((q, i) => { const long = 2 * q.end + 80, n = Math.max(1, Math.round(long / 420)); return Array.from({ length: n }, (_, k) => ({ i, long, at: (k + 0.5 + 0.13 * i % 0.4) * long / n - q.end - 40, v: 32, wait: 0, done: null })); }).slice(0, cabs.length); last = null;
          points = routes.flatMap(({ f, end }, i) => { const out = []; for (let u = -end + 22 + i * 7 % 30; u < end - 10; u += 54) { const p = f(u); if (Math.abs(p[0]) < half - 8 && Math.abs(p[1]) < 222) out.push([p[0], p[1], i, u]); } return out; });
          tree = build(points, -half, -H, half, H);
          road.setAttribute("d", routes.map(({ f, end }) => line(range(-end - 10, end + 10, 90).map(f))).join("")); boxes.setAttribute("d", leaves(tree).map(n => rect(n.box)).join("")); all.setAttribute("d", dots(points));
        }
        const p = [x, y], seen = []; let near, best = Infinity, checked = 0;
        const search = n => {
          if (gap(n.box, p) >= best) return;
          if (n.kids) { [...n.kids].sort((a, b) => gap(a.box, p) - gap(b.box, p)).forEach(search); return; }
          seen.push(n.box); for (const q of n.pts) { checked++; const d = Math.hypot(q[0] - x, q[1] - y); if (d < best) { best = d; near = q; } }
        };
        search(tree);
        looked.setAttribute("d", seen.map(rect).join("")); walk.setAttribute("d", line([p, near]));
        ring.setAttribute("cx", near[0]); ring.setAttribute("cy", near[1]); you.setAttribute("cx", x); you.setAttribute("cy", y);
        if (near !== last) { last = near; buses.forEach(b => { b.done = null; b.wait = 0; }); }
        const road_ = routes[near[2]], goal = road_.way * near[3], ahead = b => { const a = ((goal - b.at) % b.long + b.long) % b.long; return a > b.long - 5 ? 0 : a; }, coming = buses.filter(b => b.i === near[2] && b.done !== near).sort((a, b) => ahead(a) - ahead(b))[0];
        let arrived = false;
        buses.forEach(b => {
          let want = 32;
          if (b === coming) {
            want = Math.min(210, Math.sqrt(260 * Math.max(0, ahead(b))));
            if (ahead(b) < 2) { b.at = goal; b.v = want = 0; b.wait += dt; arrived = true; if (b.wait > 3) { b.done = near; b.wait = 0; } }
          }
          for (const o of buses) if (o !== b && o.i === b.i) want = Math.min(want, Math.max(0, ((o.at - b.at + b.long) % b.long - 52) * 1.5));
          b.v += (want - b.v) * Math.min(1, dt * 7); if (!still.matches) b.at += b.v * dt;
          if (b.at > routes[b.i].end + 40) b.at -= b.long;
        });
        cabs.forEach((e, n) => {
          const b = buses[n]; if (!b) { e.setAttribute("opacity", 0); return; }
          const q = routes[b.i], w = q.way * b.at, c = q.f(w), d = q.f(w + 4 * q.way), turn = Math.atan2(d[1] - c[1], d[0] - c[0]) * 180 / Math.PI;
          e.setAttribute("opacity", 1); e.setAttribute("transform", `translate(${c[0].toFixed(1)} ${c[1].toFixed(1)}) rotate(${turn.toFixed(1)})${Math.abs(turn) > 90 ? " scale(1 -1)" : ""}`);
        });
        const under = near[1] < -170 || near[1] >= y && near[1] < 185;
        here.setAttribute("opacity", arrived ? 1 : 0); here.setAttribute("x", clamp(near[0], 95 - half, half - 95)); here.setAttribute("y", near[1] + (under ? 42 : -28));
        const left = x > half - 330; text.textContent = `checked ${checked} of ${points.length} stops`;
        text.setAttribute("text-anchor", half < 420 ? "middle" : left ? "end" : "start"); text.setAttribute("x", half < 420 ? clamp(x, 125 - half, half - 125) : x + (left ? -26 : 26)); text.setAttribute("y", half < 420 ? (under ? (y < -190 ? y + 40 : y - 26) : (y > 190 ? y - 26 : y + 40)) : clamp(y + 8, -200, 215));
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
       Now and then one leaves the box, crosses the page and is gone, and another comes in from the side. */
    ucl(add) {
      const INK = "#17110f", group = () => add("g"), into = g => (d, fill, more = {}) => { const e = add(d === "o" ? "ellipse" : "path", { fill, stroke: INK, "stroke-width": 2, ...more }); if (d !== "o") e.setAttribute("d", d); g.append(e); return e; };
      const portico = group(), stone = into(portico), W = "#fff", thin = { stroke: W, "stroke-width": 2.4 };
      stone("M-70 -118C-70 -176 -32 -196 0 -198C32 -196 70 -176 70 -118ZM-82 -118H82V-98H-82ZM0 -198V-214M-36 -186C-46 -166 -48 -140 -48 -118M36 -186C46 -166 48 -140 48 -118M0 -198V-118", "none", thin);
      stone("M-196 -44L0 -100L196 -44ZM-150 -52L0 -92L150 -52Z", "#111", thin); stone("M-200 -44H200V-24H-200Z", "#111", thin); stone("M-310 -24H-200V130H-310ZM200 -24H310V130H200Z", "#111", thin);
      stone("M-292 6H-262V60H-292ZM-248 6H-218V60H-248ZM218 6H248V60H218ZM262 6H292V60H262Z", "none", { ...thin, "stroke-width": 1.8 });
      stone(range(0, 9, 9).map(i => { const c = -180 + i * 40; return `M${c - 9} -20H${c + 9}M${c - 7} -20V126M${c + 7} -20V126M${c - 10} 126H${c + 10}`; }).join(""), "none", { ...thin, "stroke-width": 2.2 });
      stone(range(0, 5, 5).map(i => `M${-205 - i * 12} ${130 + i * 13}H${205 + i * 12}`).join(""), "none", thin); const ground = add("path", { "stroke-width": 2.4 });
      const r = random(31), birds = range(1, 26, 25).map(() => { const g = group(), draw = into(g), look = { "stroke-width": 1.4 }; draw("M-13 2C-10 -8 2 -9 7 -10C8 -16 16 -16 17 -10L22 -8L16 -6C14 4 4 8 -4 6L-18 8Z", "#b9bfc6", look); return { g, wing: draw("M-6 -3C-2 -8 6 -6 6 -1C2 4 -8 4 -12 4Z", "#7f8992", look), legs: draw("M0 6V12M4 6V12", "none", { stroke: "#e08a72", "stroke-width": 2 }) }; });
      let half = 0, spots = [], time = 0, flock = [], bored = 2.5;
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
          portico.setAttribute("transform", `translate(0 ${py}) scale(${k})`); ground.setAttribute("d", `M${-edge} 160H${edge}`);
          spots = [[-150, -57], [-60, -83], [100, -72], [-280, -24], [-225, -24], [250, -24], [295, -24], [-120, 143], [-190, 156], [40, 130], [150, 169], [-40, 182], [215, 182]].map(([u, v]) => [u * k, py + v * k - 12, 0]);
          for (let gap = 60; spots.length < (wide ? 38 : 24);) { const p = [(r() * 2 - 1) * edge, 160 + r() * 48, 1]; if (spots.every(q => Math.hypot(p[0] - q[0], 2 * (p[1] - q[1])) > gap)) spots.push(p); else gap *= 0.99; }
          flock = birds.slice(0, wide ? 26 : 14); birds.forEach((b, i) => b.g.setAttribute("opacity", i < flock.length ? 1 : 0));
          const order = spots.map((_, n) => n).sort(() => r() - 0.5); flock.forEach((b, i) => { b.spot = order[i]; b.p = [...spots[b.spot]]; b.t = 1; b.away = 0; b.way = r() < 0.5 ? -1 : 1; });
        }
        time += dt; bored -= dt;
        if (bored <= 0 && !still.matches) { bored = 5 + 4 * r(); const b = flock[Math.floor(r() * flock.length)]; if (!b.away && b.t >= 1) escape(b); }
        flock.forEach((b, i) => {
          if (b.away) {             // a new one flies in from the side to take its place
            b.away -= dt; if (b.away > 0) return;
            b.away = 0; const side = r() < 0.5 ? -1 : 1; b.from = [side * (half + 30), -120 + 160 * r()]; b.p = [...b.from]; b.t = 0; b.way = -side; b.long = 1.1 + Math.abs(b.from[0] - spots[b.spot][0]) / 420; b.g.setAttribute("opacity", 1);
          }
          if (active && b.t >= 1 && !still.matches && flock.filter(o => o.away).length < 3 && Math.hypot(x - b.p[0], y - b.p[1]) < 75 && r() < 0.25) { escape(b); return; }
          if (b.t >= 1 && !still.matches && (active && Math.hypot(x - b.p[0], y - b.p[1]) < 75 || r() < dt * 0.025)) {
            const free = spots.map((_, n) => n).filter(n => !flock.some(o => o.spot === n) && (!active || Math.hypot(x - spots[n][0], y - spots[n][1]) > 110));
            if (free.length) { b.spot = free[Math.floor(r() * free.length)]; b.from = [...b.p]; b.t = 0; b.way = spots[b.spot][0] < b.p[0] ? -1 : 1; b.long = 0.7 + Math.hypot(spots[b.spot][0] - b.p[0], spots[b.spot][1] - b.p[1]) / 420; }
          }
          const up = b.t < 1, q = spots[b.spot];
          if (up) { b.t = Math.min(1, b.t + dt / b.long); const e = b.t * b.t * (3 - 2 * b.t); b.p = [b.from[0] + (q[0] - b.from[0]) * e, b.from[1] + (q[1] - b.from[1]) * e - 90 * Math.sin(Math.PI * e)]; b.since = time; }
          else if (q[2] && !still.matches) { const a = 0.5 + i % 4 * 0.1, w = time - (b.since || 0); b.p = [q[0] + 13 * Math.sin(w * a), q[1]]; b.way = Math.cos(w * a) < 0 ? -1 : 1; }
          const nod = up ? 0 : 1.6 * Math.max(0, Math.sin(time * 5 + i * 2)) * (Math.sin(time * 0.8 + i) > 0 ? 1 : 0);
          b.g.setAttribute("transform", `translate(${b.p[0].toFixed(1)} ${(b.p[1] + nod).toFixed(1)}) scale(${b.way * 1.15} 1.15)`);
          b.wing.setAttribute("transform", up ? `translate(0 -4) scale(1.3 ${(2.6 * Math.sin(time * 26 + i)).toFixed(2)})` : ""); b.legs.setAttribute("opacity", up ? 0 : 1);
        });
        return !still.matches;
      } };
    },

    /* A short game on the Voronoi cells: a pass goes to whoever is closest to where it lands, which is whoever's cell it lands in.
       Nobody playing? Then it plays itself. */
    football(add) {
      const cellsOurs = add("path", { fill: "#2f8a55", "fill-opacity": 0.5, stroke: "none" }), has = add("path", { fill: "#fff", "fill-opacity": 0.3, stroke: "none" }), cells = add("path", { "stroke-width": 1.2, opacity: 0.5 });
      const pitch = add("path", { "stroke-width": 2.6 }), net = add("path", { "stroke-width": 5 }), aimLine = add("path", { "stroke-width": 3, "stroke-dasharray": "2 9" });
      const solid = add("path", { "stroke-width": 21 }), rings = add("path", { "stroke-width": 21 }), holes = add("path", { "stroke-width": 14, class: "hollow" }), glow = add("circle", { r: 17, "stroke-width": 3, stroke: "#ffd84d" }), ball = add("circle", { r: 7.5, fill: "#ffd84d", stroke: "#111", "stroke-width": 3 });
      const OVER = "stroke:#111;stroke-width:10px;paint-order:stroke;", say = add("text", { "text-anchor": "middle", style: OVER + "font-size:34px" }), tally = add("text", { style: OVER + "font-size:24px" }), press = presses(ball);
      const TEAM = [[-0.95, 0], [-0.62, -0.7], [-0.68, -0.24], [-0.68, 0.26], [-0.6, 0.72], [-0.3, -0.42], [-0.38, 0.04], [-0.28, 0.5], [0.2, -0.66], [0.3, 0.08], [0.16, 0.7]], FEW = [0, 1, 4, 6, 8, 10], h = 205, r = random(3);
      let half = 0, w, n, base, men, b, time = 0, goals = 0, passes = 0, word = "", hold = 0, idle = 0, hands = 0, press_ = 0, was = false;
      const to = (m, x, y, v, dt) => { const dx = x - m[0], dy = y - m[1], d = Math.hypot(dx, dy); if (d > 0.5) { const go = Math.min(d, v * dt); m[0] += dx / d * go; m[1] += dy / d * go; } };
      const gap = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), closest = (p, a, z) => { let k = a; for (let i = a; i < z; i++) if (gap(men[i], p) < gap(men[k], p)) k = i; return k; };
      const kick = () => { men = base.map((p, i) => [p[0] * w * (i < n ? 1 : 0.94) + (i < n ? 0 : 0.05 * w), p[1] * h]); b = { at: [...men[n > 6 ? 6 : 3]], who: n > 6 ? 6 : 3 }; passes = 0; idle = 1.2; press_ = -1; hold = 0; };
      const over = text => { word = text; hold = 1.5; b.dead = true; };
      const send = (p, shot) => { const from = [...b.at], d = gap(from, p); b = { at: from, from, to: p, t: 0, long: Math.max(0.18, d / (shot ? 620 : 430)), shot, by: b.who }; };
      return { home: () => [0, 0], draw(s, x, y, dt, active) {
        if (half !== s.half) { half = s.half; w = Math.min(half - 18, 430); const team = half > 420 ? TEAM : FEW.map(i => TEAM[i]); n = team.length; base = [...team, ...team.map(([a, c]) => [-a, -c * 0.9])]; press.length = 0; word = ""; kick(); }
        const size = half > 420 ? 1 : 0.72, mouth = 42, g = [s.gx, s.gy], playing = active || hands > 0; hands -= dt; if (playing && !was && !b.dead) { kick(); word = ""; } was = playing;
        const target = q => q[0] > w - 24 && Math.abs(q[1]) < mouth + 14 ? [[w + 6, clamp(q[1], -mouth + 5, mouth - 5)], true] : [[clamp(q[0], 10 - w, w - 10), clamp(q[1], 10 - h, h - 10)], false];
        while (press.length) { const q = press.shift(); hands = 9; if (!hold && b.who !== undefined) send(...target(q)); }
        if (dt && (!still.matches || hands > 0)) {
          time += dt;
          if (hold > 0) { hold -= dt; if (hold <= 0) { hold = 0; word = ""; kick(); } }
          const lead = b.at[0] / w, chase = b.to ? closest(b.to, n + 1, 2 * n) : closest(b.at, n + 1, 2 * n), run = b.to && !b.shot ? closest(b.to, 0, n) : -1;
          men.forEach((m, i) => {
            const own = i < n, keeper = i === 0 || i === n; if (i === b.who) { if (!hold) to(m, w * 0.8, m[1] * 0.9, 20 * size, dt); return; }
            if (keeper) { if (i === n && b.shot) to(m, w - 10, b.to[1], 64, dt); else to(m, own ? 12 - w : w - 12, clamp(b.at[1] * 0.25, -28, 28), 40, dt); return; }
            if (i === run) { to(m, ...b.to, 135, dt); return; } if (i === chase && !hold) { to(m, ...(b.to || b.at), b.to ? 95 : (playing ? 34 : 26) * size, dt); return; }
            const p = base[i]; to(m, clamp((p[0] + (own ? 0.16 + 0.42 * lead : 0.02 + 0.34 * lead)) * w + 16 * Math.sin(time * 0.7 + i * 2.4), 14 - w, w - 30), clamp(p[1] * h + 20 * Math.sin(time * 0.6 + i * 1.7), 14 - h, h - 14), 46 * size, dt);
          });
          for (let i = 0; i < 2 * n; i++) for (let j = 0; j < i; j++) { const d = gap(men[i], men[j]) || 1, room = 23; if (d < room && i !== b.who) { men[i][0] += (men[i][0] - men[j][0]) / d * (room - d) * 0.3; men[i][1] += (men[i][1] - men[j][1]) / d * (room - d) * 0.3; } }
          if (b.who !== undefined) {
            b.at = [men[b.who][0] + 9, men[b.who][1] + 5];
            if (!hold) {
              press_ = gap(men[closest(men[b.who], n + 1, 2 * n)], men[b.who]) < 27 * size ? press_ + dt : 0; if (press_ > 0.9 && playing) over("tackled!");
              idle -= dt; if (!playing && idle <= 0) {          // the machine's turn: the most forward safe pass, or a shot
                idle = 0.9 + 0.5 * r(); const me = men[b.who];
                if (me[0] > w * 0.42) send([w + 6, me[1] > 0 ? -mouth + 6 : mouth - 6], true);
                else { const ok = men.slice(1, n).filter(m => m !== me && gap(m, me) > 40 && gap(m, me) < w * 0.8 && Math.min(...men.slice(n).map(o => gap(o, m))) > 25).sort((a, c) => c[0] - a[0]); if (ok.length) send([...ok[Math.floor(r() * Math.min(2, ok.length))]], false); }
              }
            }
          } else if (b.to && !b.dead) {
            b.t = Math.min(1, b.t + dt / b.long); b.at = [b.from[0] + (b.to[0] - b.from[0]) * b.t, b.from[1] + (b.to[1] - b.from[1]) * b.t];
            if (b.t === 1) {
              if (b.shot) { if (Math.abs(men[n][1] - b.to[1]) < 16) over("saved!"); else { if (playing) goals++; over(`GOAL! ${passes} pass${passes === 1 ? "" : "es"}`); } }
              else { const k = closest(b.to, 0, 2 * n); if (k < n) { if (k !== b.by) passes++; b = { at: b.at, who: k }; press_ = 0; idle = 0.8; } else over("their zone, their ball"); }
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
        net.setAttribute("d", `M${w} ${-mouth}h13v${2 * mouth}h-13`); net.setAttribute("stroke", live && shot ? "#ffd84d" : "#fff");
        const own = b.who !== undefined ? men[b.who] : [0, 999]; glow.setAttribute("cx", own[0]); glow.setAttribute("cy", own[1]); ball.setAttribute("cx", b.at[0]); ball.setAttribute("cy", b.at[1]);
        const lift = b.to && !b.dead ? Math.sin(Math.PI * b.t) : 0; ball.setAttribute("r", 7.5 + 4 * lift);
        say.textContent = word || (active && !goals && !passes && b.who !== undefined ? "click a green zone to pass" : ""); say.setAttribute("y", word ? 12 : -h + 40); say.setAttribute("style", OVER + `font-size:${(word ? 38 : 24) * (size < 1 ? 0.75 : 1)}px`);
        tally.textContent = goals ? `Goals ${goals}` : ""; tally.setAttribute("x", 12 - w); tally.setAttribute("y", h - 12);
        return !still.matches || hands > 0;
      } };
    },

    /* Press to throw. Each dart misses by a normally distributed amount, and the ring, which shrinks and grows, is two standard deviations wide.
       It then drops into a column for how far left or right it landed. The line is the shape to expect from every throw so far. */
    darts(add) {
      const ORDER = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5], MM = 1.09, BIN = 14, EDGE = 16, FULL = 80, MOST = 600, OVER = "stroke:#111;stroke-width:9px;paint-order:stroke;";
      const board = add("g"), on = (tag, attrs) => { const e = add(tag, attrs); board.append(e); return e; }, press = presses(board);
      const wedge = (i, a, b) => { const p = (r, t) => `${(r * MM * Math.sin(t)).toFixed(1)} ${(-r * MM * Math.cos(t)).toFixed(1)}`, l = (i - 0.5) * Math.PI / 10, h = (i + 0.5) * Math.PI / 10; return `M${p(a, l)}L${p(b, l)}A${b * MM} ${b * MM} 0 0 1 ${p(b, h)}L${p(a, h)}A${a * MM} ${a * MM} 0 0 0 ${p(a, l)}Z`; };
      const paint = (fill, odd, bands) => on("path", { fill, stroke: "none", d: ORDER.map((_, i) => i % 2 === odd ? bands.map(b => wedge(i, ...b)).join("") : "").join("") });
      paint("#efe6d2", 1, [[15.9, 99], [107, 162]]); paint("#262626", 0, [[15.9, 99], [107, 162]]); paint("#c8372d", 0, [[99, 107], [162, 170]]); paint("#2f8a55", 1, [[99, 107], [162, 170]]);
      on("circle", { r: 15.9 * MM, fill: "#2f8a55", stroke: "none" }); on("circle", { r: 6.35 * MM, fill: "#c8372d", stroke: "none" });
      for (const r of [6.35, 15.9, 99, 107, 162, 170]) on("circle", { r: r * MM, "stroke-width": 1.2, opacity: 0.8 });
      ORDER.forEach((n, i) => { const t = i * Math.PI / 10; on("text", { x: 204 * Math.sin(t), y: -204 * Math.cos(t) + 6, style: "font-size:17px", "text-anchor": "middle" }).textContent = n; });
      const DART = "M0 0L5 13", stuck = on("path", { "stroke-width": 7, stroke: "#111" }), pricks = on("path", { "stroke-width": 4, stroke: "#ffd84d" });
      const dart = () => { const g = on("g", { opacity: 0 }), put = (d, stroke, width, fill = "none") => g.append(add("path", { d, stroke, "stroke-width": width, fill })); put(DART, "#ddd", 2.4); put("M5 13L14 37", "#111", 9); put("M5 13L14 37", "#c9a23a", 5.5); put("M14 37L19 50", "#eee", 2.6); put("M17 45L10 62L22 58L34 54L24 42Z", "#111", 2, "#ff7a45"); return g; };
      const inHand = [dart(), dart(), dart()], ring = on("circle", { "stroke-width": 3.4, stroke: "#ffd84d" }), cross = on("path", { "stroke-width": 3, stroke: "#ffd84d" }), shout = on("text", { "text-anchor": "middle", style: OVER + "font-size:40px" });
      const heap = add("path"), bell = add("path", { "stroke-width": 3 }), base = add("path", { "stroke-width": 1.6 });
      const words = ["left", "middle", "right"].map((t, i) => { const e = add("text", { "text-anchor": ["start", "middle", "end"][i] }); e.textContent = t; return e; }), total = add("text", { style: OVER }), best = add("text", { style: OVER, "text-anchor": "end" });
      const r = random(Date.now() | 0), grid = range(-EDGE - 0.5, EDGE + 0.5, 132), expect = grid.map(() => 0);
      let aim = [0, 0], darts = [], begun = false, clock = 0, go = [], record = 0, shake = 0, flash = 0;
      const count = (x, sd, sign) => grid.forEach((b, i) => { expect[i] += sign * BIN / sd / Math.sqrt(2 * Math.PI) * Math.exp(-(((b * BIN - x) / sd) ** 2) / 2); });
      const toss = (sd, fall) => {
        const at = [aim[0] + normal(r) * sd, aim[1] + normal(r) * sd], d = { at, from: aim[0], sd, bin: clamp(Math.round(at[0] / BIN), -EDGE, EDGE), fall }; darts.push(d); count(aim[0], sd, 1);
        if (darts.length > MOST) { const o = darts.shift(); count(o.from, o.sd, -1); } return d;
      };
      const worth = ([x, y]) => {
        const d = Math.hypot(x, y) / MM, n = ORDER[Math.round((Math.atan2(x, -y) / (2 * Math.PI) + 1) * 20) % 20];
        return d < 6.35 ? [50, "BULLSEYE"] : d < 15.9 ? [25, "25"] : d > 170 ? [0, "missed"] : d > 162 ? [2 * n, `double ${n}`] : d > 99 && d < 107 ? [3 * n, `triple ${n}!`] : [n, `${n}`];
      };
      while (darts.length < FULL) toss(26, 0);
      return { home: () => [0, 0], draw(s, x, y, dt, active) {
        const wide = s.half > 420, k = wide ? Math.min(1, (2 * s.half - 220) / 930) : 0.55, col = BIN * k; clock += dt;
        const cx = wide ? -Math.min(300, s.half - 110 - 222 * k) : 0, cy = wide ? 0 : -108, hx = wide ? Math.min(250, s.half - 110 - 228 * k) : 0, floor = wide ? 172 : 192;
        const local = q => { let ax = (q[0] - cx) / k, ay = (q[1] - cy) / k; const far = Math.hypot(ax, ay) / (170 * MM); return far > 1 ? [ax / far, ay / far] : [ax, ay]; };
        const size = still.matches ? 28 : 30 + 16 * Math.cos(clock * 4.2);
        if (active) aim = local([s.gx, s.gy]);
        while (press.length) {
          aim = local(press.shift()); if (go.some(d => d.fly < 1) && go.length === 3) continue;
          if (!begun) { darts = []; expect.fill(0); begun = true; } if (go.length === 3) go = [];
          const d = toss(size / 2, 1); d.fly = still.matches ? 1 : 0; go.push(d); if (still.matches) { d.score = worth(d.at); flash = 1; }
        }
        let busy = false;
        for (const d of go) if (d.fly < 1) { busy = true; d.fly = Math.min(1, d.fly + dt / 0.26); if (d.fly === 1) { d.score = worth(d.at); shake = 1; flash = 1.1; } }
        shake = Math.max(0, shake - dt * 5); flash = Math.max(0, flash - dt);
        board.setAttribute("transform", `translate(${cx + 5 * shake * Math.sin(clock * 70)} ${cy - 3 * shake}) scale(${k})`);
        const old = dots(darts.filter(d => !go.includes(d)).map(d => d.at)) || "M0 0"; stuck.setAttribute("d", old); pricks.setAttribute("d", old); stuck.setAttribute("opacity", darts.length > go.length ? 1 : 0); pricks.setAttribute("opacity", darts.length > go.length ? 1 : 0);
        inHand.forEach((e, i) => {
          const d = go[i]; e.setAttribute("opacity", d ? 1 : 0); if (!d) return;
          const u = 1 - (1 - d.fly) ** 1.6, big = 1.15 + 3.2 * (1 - u); e.setAttribute("transform", `translate(${d.at[0] * (0.4 + 0.6 * u)} ${d.at[1] * u + 330 * (1 - u) - 70 * Math.sin(Math.PI * u)}) rotate(${d.fly === 1 && d === go[go.length - 1] ? 9 * shake * Math.sin(clock * 60) : 0}) scale(${big})`);
        });
        for (const e of [ring, cross]) e.setAttribute("opacity", active ? 1 : 0);
        ring.setAttribute("cx", aim[0]); ring.setAttribute("cy", aim[1]); ring.setAttribute("r", size); cross.setAttribute("d", `M${aim[0] - 6} ${aim[1]}h12M${aim[0]} ${aim[1] - 6}v12`);
        const down = go.filter(d => d.fly === 1), last = down[down.length - 1], sum = down.reduce((n, d) => n + d.score[0], 0); if (down.length === 3) record = Math.max(record, sum);
        shout.textContent = flash && last ? last.score[1] : ""; if (last) { shout.setAttribute("x", clamp(last.at[0], -110, 110)); shout.setAttribute("y", last.at[1] - 26 - 22 * (1.1 - flash)); }
        const landed = darts.filter(d => d.fly === undefined || d.fly === 1), piles = {}; let falling = false, tall = 9;
        for (const d of landed) tall = Math.max(tall, d.pile = piles[d.bin] = (piles[d.bin] || 0) + 1);
        const row = (wide ? 250 : 140) / Math.max(tall, ...expect);
        heap.setAttribute("stroke-width", Math.min(col * 0.82, row * 0.9)); 
        heap.setAttribute("d", dots(landed.map(d => {
          const end = floor - (d.pile - 0.45) * row, top = wide ? -70 : 30; d.fall = Math.max(0, d.fall - dt * 2.6); if (d.fall) falling = true;
          return [hx + d.bin * col, end + (Math.min(top, end) - end) * (1 - (1 - d.fall) ** 2)];
        })) || "M0 0"); heap.setAttribute("opacity", landed.length ? 1 : 0);
        bell.setAttribute("d", line(grid.map((b, i) => [hx + b * col, floor - (expect[i] + 0.2) * row])));
        base.setAttribute("d", line([[hx - (EDGE + 0.5) * col, floor], [hx + (EDGE + 0.5) * col, floor]]));
        words.forEach((e, i) => { e.setAttribute("x", hx + (i - 1) * (EDGE + 0.5) * col); e.setAttribute("y", floor + (wide ? 30 : 24)); e.setAttribute("style", `font-size:${wide ? 21 : 18}px`); });
        total.textContent = begun ? wide ? `${sum} with ${down.length} dart${down.length === 1 ? "" : "s"}` : `${sum}` : wide ? "Click to throw" : ""; best.textContent = record ? `best ${record}` : "";
        const big = wide ? 38 : 26; total.setAttribute("style", OVER + `font-size:${big}px`); best.setAttribute("style", OVER + `font-size:${wide ? 26 : 20}px`);
        total.setAttribute("x", wide ? hx - (EDGE + 0.5) * col : 14 - s.half); best.setAttribute("x", wide ? hx + (EDGE + 0.5) * col : s.half - 14); for (const e of [total, best]) e.setAttribute("y", wide ? -160 : -200);
        return active && !still.matches || falling || busy || shake > 0 || flash > 0;
      } };
    },

    /* Dynamic programming: the cheapest left-to-right path over the ink that also goes through the cursor.
       Across the depth of the well, a low first curve means sand, and a high last curve as well means oil rather than water. */
    wells(add) {
      const STEP = 7, ROWS = 63, REACH = 5, tints = { oil: "#f0a92e", water: "#3f8fe0" }, bands = add("g"), ink = add("path", { "stroke-width": 3.6, opacity: 0.6 }), path = add("path", { "stroke-width": 6 }), pin = add("path", { "stroke-width": 24 }), hole = add("path", { "stroke-width": 13, class: "hollow" });
      const OVER = "stroke:#111;stroke-width:9px;paint-order:stroke;", say = add("text", { style: OVER, "text-anchor": "middle" }), tally = add("text", { style: OVER, "text-anchor": "middle", y: -200 });
      let half = 0, edge = 14, cols, cost, zones = [], was = null;
      const Y = j => (j - (ROWS - 1) / 2) * STEP;
      return { home: s => [-0.12 * s.half, -66], draw(s, x, y, dt, active) {
        const X = i => -half + edge + i * STEP, wide = s.half > 420;
        if (half !== s.half) {
          half = s.half; edge = wide ? 118 : 14; cols = Math.floor((2 * half - 2 * edge) / STEP) + 1; cost = new Float32Array(cols * ROWS).fill(1); was = null;
          const r = random(4), specks = [], slow = (n, t) => 34 * Math.sin(t / 47 + n * 2) + 40 * Math.sin(t / 140 + n * 1.7), curves = [-128, 0, 126].map((c, n) => range(0, cols - 1, cols - 1).map(i => { const t = X(i); return clamp(c + slow(n, t) + 22 * Math.sin(t / 19 + n * 4), -208, 208); }));
          curves.forEach(c => { let gap = 0; c.forEach((v, i) => {
            if (gap > 0) gap--; else if (r() < 0.035) gap = 5;
            if (gap) return;
            const j = Math.round(v / STEP + (ROWS - 1) / 2); for (let d = -1; d < 2; d++) if (j + d >= 0 && j + d < ROWS) cost[i * ROWS + j + d] = Math.min(cost[i * ROWS + j + d], d ? 0.35 : 0.03);
            for (let n = 0; n < 3; n++) specks.push([X(i) + (r() - 0.5) * 7, v + normal(r) * 3]);
          }); });
          for (let n = 0; n < half * 0.7; n++) specks.push([(r() * 2 - 1) * (half - edge), (r() * 2 - 1) * 218]);
          ink.setAttribute("d", dots(specks));
          const kinds = range(0, cols - 1, cols - 1).map(i => slow(0, X(i)) < 8 ? "shale" : slow(2, X(i)) < 6 ? "oil" : "water"); zones = [];
          kinds.forEach((kind, i) => { const z = zones[zones.length - 1]; if (z && (z.kind === kind || i - z.a < 5)) { if (i - z.a < 5 && z.kind !== kind && i - z.a < 3) z.kind = kind; z.b = i; } else zones.push({ kind, a: i, b: i }); });
          zones = zones.reduce((l, z) => { const p = l[l.length - 1]; if (p && p.kind === z.kind) p.b = z.b; else l.push(z); return l; }, []);
          bands.replaceChildren(); for (const z of zones) if (tints[z.kind]) { z.e = add("rect", { x: X(z.a) - STEP / 2, y: -H, width: (z.b - z.a + 1) * STEP, height: 2 * H, fill: tints[z.kind], stroke: "none", opacity: 0 }); bands.append(z.e); }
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
        const here = zones.find(z => pi >= z.a && pi <= z.b), a = active && was !== null ? Math.min(was, pi) : pi, b = active && was !== null ? Math.max(was, pi) : pi; was = pi; let easing = false;
        for (const z of zones) {
          if (z.a <= b && z.b >= a) z.found = true; if (!z.e) continue;
          const want = z === here ? 0.62 : z.found ? 0.26 : 0; z.on = still.matches ? want : (z.on || 0) + (want - (z.on || 0)) * (dt ? 1 - Math.exp(-9 * dt) : 1); if (Math.abs(z.on - want) > 0.01) easing = true; z.e.setAttribute("opacity", z.on.toFixed(3));
        }
        const tint = tints[here.kind] || "#111"; pin.setAttribute("stroke", tints[here.kind] || "#fff"); 
        const oil = zones.filter(z => z.kind === "oil"), found = oil.filter(z => z.found).length;
        say.textContent = { oil: "pay zone: oil!", water: "just water", shale: "just shale" }[here.kind]; say.setAttribute("style", OVER + `font-size:${wide ? 28 : 21}px`); say.setAttribute("x", clamp(X(pi), -half + 95, half - 95)); say.setAttribute("y", Y(pj) + (Y(pj) > 150 ? -28 : 46));
        tally.textContent = found === oil.length ? "you found all the oil" : `oil found ${found} of ${oil.length}`; tally.setAttribute("style", OVER + `font-size:${wide ? 24 : 18}px`);
        return easing;
      } };
    },

    /* Newton's law of cooling, T = 20 + 73 exp(-kt), with k chosen so that the curve goes through the cursor.
       Next to it a pour-over drips into a jug, which steams more the hotter the coffee is.
       Nobody stops pouring, so the jug overflows and the coffee runs down the page. */
    coffee(add) {
      const ROOM = 20, START = 93, END = 40;
      const band = add("rect", { class: "tint" }), axis = add("path", { "stroke-width": 1.6 }), room = add("path", { "stroke-dasharray": "2 9" });
      const curve = add("path", { "stroke-width": 5 }), dot = add("path", { "stroke-width": 22 }), read = add("text"), drink = add("text", { "text-anchor": "middle", style: "font-size:19px" });
      const hot = add("text", { style: "font-size:19px;font-weight:400" }), cold = add("text", { "text-anchor": "end", style: "font-size:19px;font-weight:400" });
      hot.textContent = "93°C"; cold.textContent = "room temperature";
      const set = add("g"), on = (tag, attrs) => { const e = add(tag, attrs); set.append(e); return e; };
      const FLOOR = 178, LIP = 14, wall = v => 34 + 40 * Math.min(1, (v - LIP) / 95);
      const BROWN = "#8f5a34", coffee = on("path", { stroke: "none", fill: BROWN }), slurry = on("path", { stroke: "none", fill: "#6d4327" }), stream = on("path", { "stroke-width": 3.4 }), steam = on("path", { "stroke-width": 3 });
      on("path", { "stroke-width": 3.4, d: line([...range(LIP, FLOOR, 30).map(v => [-wall(v), v]), ...range(FLOOR, LIP, 30).map(v => [wall(v), v])]) + "M66 74C108 62 112 146 74 146" });
      on("path", { "stroke-width": 3.4, d: "M-72 -112L-17 -6H17L72 -112ZM-56 0H56M70 -94C100 -100 98 -58 52 -62" }); on("path", { "stroke-width": 1.6, opacity: 0.6, d: "M-44 -108L-10 -14M-15 -108L-3 -14M15 -108L3 -14M44 -108L10 -14" });
      const spout = on("path", { "stroke-width": 9, d: "M0 -186C-4 -204 -22 -206 -38 -196S-66 -176 -90 -178" }), beads = range(0, 3, 3).map(() => on("path", { stroke: "none", fill: "#b87a4c", d: "M0 -9C5 -2 6 1 6 4A6 6 0 0 1 -6 4C-6 1 -5 -2 0 -9Z" })), splash = on("path", { "stroke-width": 2.4 });
      let clock = 0, full = 0.3, spill = null, emptying = false;
      const pourOut = (tx, ty, size, each) => {
        const svg = coffee.ownerSVGElement, { over, k, wide, tall, at, stale } = pageLayer(svg), r = random(Math.floor(clock * 1000)), state = { on: true };
        const runs = [-1, 1].flatMap(side => range(1, each, each - 1).map(n => {
          const pts = [...range(LIP, FLOOR, 12).map(v => [side * (wall(v) + 3), v]), [side * (84 + n * 4), FLOOR + 3 + n]].map(([u, v]) => at(tx + u * size, ty + v * size));
          const [x0, y0] = pts[pts.length - 1], out = side * ((n - 1) * 46 + 14 * r()) * k * size, a = 5 + 8 * r(), b = r() * 6, c = 0.011 + 0.008 * r(), lean = (r() - 0.5) * 0.12;
          for (let u = 0.25; u <= 1; u += 0.25) pts.push([x0 + out * u, y0 + 2 * u]);
          for (let y = y0 + 12; y < tall + 8; y += 9) { const d = y - y0; pts.push([clamp(x0 + out + (a * (Math.sin(d * c + b) - Math.sin(b)) + 4 * Math.sin(d * 0.05 + b) - 4 * Math.sin(b)) * Math.min(1, d / 60) + d * lean, 10, wide - 10), y]); }
          const width = (9 + 8 * r()) * Math.max(0.75, k * size), draw = (stroke, w, opacity) => { const e = document.createElementNS(NS, "path"); e.setAttribute("d", line(pts)); e.setAttribute("style", `stroke:${stroke};stroke-width:${w};opacity:${opacity}`); over.append(e); return e; };
          const flow = [draw(BROWN, width, 1), draw("#d9a273", width * 0.2, 0.7)], long = flow[0].getTotalLength(), drop = document.createElementNS(NS, "ellipse"), pool = document.createElementNS(NS, "ellipse");
          for (const e of [pool, drop]) { e.setAttribute("style", `fill:${BROWN};stroke:none`); over.append(e); }
          flow.forEach(e => e.setAttribute("stroke-dasharray", `${long} ${long + 50}`));
          return { flow, long, drop, pool, width, go: 0, wait: (n - 1) * 1.3 + r() * 0.8, speed: 150 + 90 * r(), beat: r() * 6, end: pts[pts.length - 1][0], sat: 0 };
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
        if (emptying) { full = Math.max(0, full - dt / 1.2); if (!full) emptying = false; }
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
      const plot = s => s.half > 420 ? [-s.half + 370, s.half - 125] : [-s.half + 152, s.half - 16];
      return { home: s => { const [a, b] = plot(s); return [a + 0.32 * (b - a), Y(58)]; }, draw(s, x, y, dt) {
        const roomy = s.half > 420, [from, to] = plot(s), w = to - from, X = t => from + t / END * w;
        const T = clamp(ROOM + (172 - y) / 340 * (START - ROOM), 23, 91), t = clamp((x - from) / w * END, 1, END - 0.5);
        const jug = roomy ? [-s.half + 232, 14, 1, 3] : [-s.half + 72, 8, 0.78, 2];
        set.setAttribute("transform", `translate(${jug[0]} ${jug[1]}) scale(${jug[2]})`); brew(still.matches ? 0 : dt, T, ...jug);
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
        read.setAttribute("text-anchor", left ? "end" : "start"); read.setAttribute("x", left ? Math.max(X(t) - 20, from + 236) : X(t) + 20); read.setAttribute("y", Math.max(-150, Y(T) + (left ? 40 : -18)));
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

  /* Gale-Shapley with four boys and four girls. The boys ask, the girls keep the best offer so far.
     Letters are dragged along a list to reorder it, or moved with the left and right arrow keys. */
  for (const root of document.querySelectorAll(".match")) {
    const NAMES = ["Adam", "Ben", "Carl", "Dan", "Ella", "Fay", "Grace", "Hana"], boy = i => i < 4;
    const START = [[4, 5, 6, 7], [4, 6, 5, 7], [6, 4, 7, 5], [4, 6, 7, 5], [1, 3, 0, 2], [2, 0, 1, 3], [3, 1, 2, 0], [0, 2, 3, 1]];
    const make = (tag, cls, text, into) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; into.append(e); return e; };
    let lists = START.map(l => [...l]), partner = {}, turned = new Set(), asking = null, flow = null, timer = 0;

    const board = make("div", "board", "", root), ties = document.createElementNS(NS, "svg"), rows = [];
    ties.setAttribute("aria-hidden", "true");
    const sides = [0, 4].map(from => {
      const side = make("div", from ? "side girls" : "side boys", "", board);
      make("span", "head", "favourite first", side);
      for (let i = from; i < from + 4; i++) {
        const row = make("div", "person", "", side), who = make("span", "who", "", row);
        make("span", "", NAMES[i], who); const token = make("i", "", NAMES[i][0], who); token.setAttribute("aria-hidden", "true");
        const list = make("div", "list", "", row); list.setAttribute("role", "group"); list.setAttribute("aria-label", `${NAMES[i]}'s list, favourite first`);
        const chips = [0, 1, 2, 3].map(k => {
          const c = make("button", "", "", list); c.type = "button";
          let from = 0, step = 0, to = k, held = false;
          const slide = dx => chips.forEach((o, n) => {
            const shift = n === k ? dx : n > k && n <= to ? -step : n < k && n >= to ? step : 0;
            o.style.transform = shift ? `translateX(${shift}px)` : "";
          });
          const place = (at, end) => {
            const l = lists[i]; l.splice(end, 0, ...l.splice(at, 1));
            reset(`${NAMES[l[end]]} is now ${NAMES[i]}’s ${["1st", "2nd", "3rd", "4th"][end]} choice.`);
          };
          const drop = keep => {
            if (!held) return;
            held = false; list.classList.remove("moving"); c.classList.remove("held");
            const end = to; to = k; slide(0);
            if (keep && end !== k) place(k, end);
          };
          c.addEventListener("pointerdown", e => {
            if (e.button) return;
            held = true; from = e.clientX; to = k; step = chips[1].offsetLeft - chips[0].offsetLeft;
            c.setPointerCapture(e.pointerId); c.classList.add("held"); list.classList.add("moving"); root.classList.remove("hint");
          });
          c.addEventListener("pointermove", e => {
            if (!held) return;
            const dx = clamp(e.clientX - from, -k * step, (3 - k) * step);
            to = k + Math.round(dx / step); slide(dx);
          });
          c.addEventListener("pointerup", () => drop(true)); c.addEventListener("pointercancel", () => drop(false));
          c.addEventListener("keydown", e => {
            const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!d) return;
            e.stopPropagation(); e.preventDefault(); root.classList.remove("hint");
            if (k + d >= 0 && k + d < 4) { place(k, k + d); chips[k + d].focus(); }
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
    const LOOKS = [["#f2c9a5", "#3b2a20", "#5ab1ff"], ["#d9a077", "#4b4452", "#ffb13d"], ["#f6d5b8", "#c9762f", "#6fd08c"], ["#8d5a3b", "#3d302c", "#c792ff"], ["#f3cda9", "#5a3822", "#ff7a8a"], ["#e6b58c", "#54443f", "#ffd84d"], ["#f8dcc4", "#e3b45c", "#6fd3c8"], ["#a56f49", "#4d3226", "#ff9ed0"]];
    const HAIR = [  // drawn on a head of radius 15 at the origin; long hair goes behind
      ["", "M-15 -2C-17 -20 17 -22 15 -2C10 -8 4 -10 -4 -9C-9 -8 -12 -6 -15 -2Z"], ["", "M-15 0C-20 -8 -14 -14 -12 -17C-8 -21 -4 -18 0 -21C5 -19 9 -20 12 -16C17 -13 18 -6 15 0C12 -7 -11 -8 -15 0Z"], ["", "M-15 -1L-17 -14L-9 -13L-6 -22L1 -15L9 -21L10 -13L17 -13L15 -1C8 -9 -8 -9 -15 -1Z"], ["", "M-14 -5C-14 -19 14 -19 14 -5C8 -10 -8 -10 -14 -5Z"],
      ["M-17 0C-20 -22 20 -22 17 0L19 20C12 24 -12 24 -19 20Z", "M-15 0C-16 -20 16 -20 15 0C10 -4 2 -8 0 -12C-3 -7 -10 -3 -15 0Z"], ["M-14 -12A8 8 0 1 0 -22 -4ZM14 -12A8 8 0 1 1 22 -4Z", "M-15 -1C-16 -20 16 -20 15 -1C9 -10 -9 -10 -15 -1Z"], ["M12 -10C28 -14 28 8 21 20C18 10 15 2 12 -10Z", "M-15 0C-17 -20 17 -20 15 0C12 -8 6 -11 -2 -11C-8 -10 -12 -6 -15 0Z"], ["M-17 2C-22 -20 22 -20 17 2C18 12 12 14 10 10H-10C-12 14 -18 12 -17 2Z", "M-15 1C-16 -20 16 -20 15 1V-5H-15Z"]];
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
    const post = j => [(-1 + (2 * (j - 4) + 1) / 4) * wide_ + 15 * size, -4], queue = m => [-wide_ + (28 + m * 44) * size, 122], beside = j => { const [x, y] = post(j); return [x - 33 * size, y]; }, before = j => { const [x, y] = post(j); return [Math.min(x + 42 * size, wide_ - 16), y + 14 * size]; };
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
      if (party && Math.random() < dt * 5) { const j = 4 + Math.floor(Math.random() * 4), [x, y] = post(j); hearts(x - 16 * size, y - 70 * size, 1); }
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
      for (let i = 0; i < 4; i++) if (partner[i] !== undefined) tie(i, partner[i], "tie");
      if (asking) tie(...asking, "asking");
    };

    function* propose() {
      const next = [0, 0, 0, 0], free = [0, 1, 2, 3];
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
      lists.forEach(l => { for (let k = 3; k; k--) { const n = Math.floor(Math.random() * (k + 1)); [l[k], l[n]] = [l[n], l[k]]; } });
      reset("New lists. The boys do the asking.");
    };
    root.append(bar); root.classList.add("hint"); reset("Drag the letters to change the order.");
    new ResizeObserver(show).observe(root);
  }

  const stage = document.querySelector(".stage"), slides = [...stage.querySelectorAll(".graphic")];
  const count = stage.querySelector(".count");
  let at = 0;
  const go = step => { slides[at].hidden = true; at = (at + step + slides.length) % slides.length; slides[at].hidden = false; count.textContent = `${at + 1}/${slides.length}`; };
  stage.querySelector(".prev").addEventListener("click", () => go(-1));
  stage.querySelector(".next").addEventListener("click", () => go(1));
  stage.addEventListener("keydown", e => { if (e.key === "ArrowLeft") go(-1); else if (e.key === "ArrowRight") go(1); });
})();
