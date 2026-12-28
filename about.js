/* Thirteen drawings that follow the cursor, and a matching game.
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

    /* Pursuit curves: both dogs always run straight at the treat, wherever it is right now. */
    dogs(add) {
      const INK = "#17110f", treat = add("path", { class: "ball", d: "M-13 -5A8 8 0 1 0 -23 -1A8 8 0 1 0 -13 7L13 7A8 8 0 1 0 23 3A8 8 0 1 0 13 -5Z" });
      const pup = (speed, paint) => {
        const trail = add("path", { "stroke-width": 3.4, opacity: 0.85 }), body = add("g"), head = add("g");
        const into = g => (d, fill, more = {}) => { const e = add(d[0] === "M" ? "path" : "circle", { stroke: "none", fill, ...more }); if (d[0] === "M") e.setAttribute("d", d); g.append(e); return e; };
        const pen = g => (d, stroke, width, more = {}) => into(g)(d, "none", { stroke, "stroke-width": width, ...more });
        const moves = paint(into(body), into(head), pen(head), pen(body));
        body.append(head);      // the head goes on last, in front of the chest
        return { speed, trail, body, head, track: [], at: [0, 0], hop: 0, ...moves };
      };
      const eye = (fill, pen, x, y, r, rim, iris, dark) => {
        fill("o", rim, { cx: x, cy: y, r: r + 3 }); fill("o", "#f3ece6", { cx: x, cy: y, r });
        const parts = [[0, fill("o", iris, { r: r * 0.83 })], [0, fill("o", INK, { r: r * dark })], [-1, fill("o", "#fff", { r: r * 0.22 })], [1, fill("o", "#fff", { r: r * 0.1, opacity: 0.7 })]];
        return (dx, dy) => parts.forEach(([k, e]) => { e.setAttribute("cx", x + dx * r * 0.24 + k * r * 0.3); e.setAttribute("cy", y + dy * r * 0.24 + k * r * 0.32); });
      };

      /* Tan and white, one ear flopped out sideways, a white stripe, a frown and a bit of tongue. */
      const cream = pup(235, (b, h, line_, bline) => {
        const TAN = "#c08a5e", DEEP = "#8f5b3b", WHITE = "#faf5ee", SHADE = "#e4d8cb", RED = "#b32f42";
        b("M34 62C62 60 72 84 66 112C64 122 44 124 34 118Z", TAN); b("M60 104C80 104 92 92 92 78C100 92 92 116 62 118Z", WHITE);
        b("M-31 26C-46 50 -46 86 -36 112L38 112C48 86 46 50 31 26Z", WHITE);
        b("M-39 52C-46 74 -44 94 -38 106C-14 114 16 114 40 106C46 94 46 74 40 52C22 76 -20 76 -39 52Z", RED); bline("M-39 52C-20 76 22 76 40 52M-38 106C-14 114 16 114 40 106", INK, 3.4);
        b("M-31 104C-33 120 -33 130 -34 136C-34 144 -8 144 -9 136L-7 108Z", WHITE); b("M9 108L11 136C10 144 36 144 36 136C35 130 35 120 33 104Z", WHITE);
        bline("M-26 134V140M-18 134V140M19 134V140M27 134V140", "#8d7c70", 1.8); b("M-20 30C-12 48 12 48 20 30L14 58C6 66 -6 66 -14 58Z", SHADE, { opacity: 0.6 });
        h("M-36 -45C-52 -56 -80 -58 -96 -46C-106 -38 -100 -26 -90 -21C-80 -16 -76 -5 -66 -2C-58 1 -50 -3 -44 -8Z", TAN); h("M-46 -39C-60 -48 -80 -48 -89 -40C-90 -33 -81 -29 -76 -22C-70 -13 -62 -11 -50 -16Z", "#c99a86"); h("M-46 -39C-56 -42 -60 -32 -66 -22C-60 -14 -56 -13 -50 -16Z", DEEP, { opacity: 0.7 });
        h("M34 -48C46 -68 66 -86 82 -86C92 -72 82 -28 47 -8Z", TAN); h("M45 -43C54 -58 66 -72 76 -74C80 -60 70 -32 51 -20Z", "#d3a593"); h("M45 -43C52 -44 56 -36 58 -26L51 -20Z", DEEP, { opacity: 0.7 });
        h("M-53 -16C-57 -54 -32 -74 0 -74C32 -74 57 -54 53 -16C53 4 44 16 32 26C26 40 13 46 0 46C-13 46 -26 40 -32 26C-44 16 -53 4 -53 -16Z", TAN);
        h("M-50 2C-40 14 -34 14 -30 24C-24 40 -12 46 0 46C12 46 24 40 30 24C34 14 40 14 50 2C46 14 40 20 33 27C27 42 13 47 0 47C-13 47 -27 42 -33 27C-40 20 -46 14 -50 2Z", WHITE);
        h("M-9 -73C-3 -75 6 -75 12 -73C11 -58 7 -42 2 -26C0 -24 -1 -24 -2 -26C-4 -42 -8 -58 -9 -73Z", WHITE);
        h("M-46 -23C-42 -36 -26 -37 -13 -27C-22 -29 -34 -28 -46 -23Z", "#efdccb"); h("M46 -23C42 -36 26 -37 13 -27C22 -29 34 -28 46 -23Z", "#efdccb");
        h("M-29 26C-33 10 -17 0 0 0C17 0 33 10 29 26C25 40 12 45 0 45C-12 45 -25 40 -29 26Z", WHITE); h("M-13 4C-8 -6 8 -6 13 4C9 9 -9 9 -13 4Z", "#cfae98");
        line_("M-9 -24C-6 -20 -5 -17 -6 -12M9 -24C6 -20 5 -17 6 -12", DEEP, 2.6);
        const look = [eye(h, line_, -29, -8, 15.5, "#3a221a", "#2b1a15", 0.62), eye(h, line_, 29, -8, 15.5, "#3a221a", "#2b1a15", 0.62)];
        h("M-48 -18C-42 -29 -22 -29 -12 -12C-20 -19 -34 -21 -48 -18Z", TAN); h("M48 -18C42 -29 22 -29 12 -12C20 -19 34 -21 48 -18Z", TAN); line_("M-46 -17C-36 -21 -21 -19 -13 -10M46 -17C36 -21 21 -19 13 -10", INK, 2.6);
        const tongue = h("M0 0", "#dd6076", { stroke: INK, "stroke-width": 1.3 });
        line_("M-22 35C-18 27 -8 26 0 26C8 26 18 27 22 35M0 19V26", INK, 2.6);
        h("M-13 10C-14 1 14 1 13 10C12 17 5 21 0 21C-5 21 -12 17 -13 10Z", INK); h("M-7 5C-3 3 3 3 7 5C3 7 -3 7 -7 5Z", "#5d5552");
        for (const [x, y] of [[-20, 20], [-15, 24], [-23, 26], [20, 20], [15, 24], [23, 26]]) h("o", "#a08c80", { cx: x, cy: y, r: 1.1 });
        line_("M-22 22L-48 18M-23 27L-47 32M22 22L48 18M23 27L47 32", "#fff", 0.9, { opacity: 0.55 });
        return { look, lick: L => tongue.setAttribute("d", `M-15 29C-12 27 -8 26 -4 26V${27 + L}A5.6 6 0 0 1 -15 ${27 + L}Z`) };
      });

      /* Chocolate and tan, tall ears, tan eyebrows and a grey muzzle. */
      const choc = pup(196, (b, h, line_, bline) => {
        const COAT = "#5b3b2e", DARK = "#452b22", TAN = "#c98149", GREY = "#cdb4a8", PINK = "#c99c93";
        b("M34 58C64 56 74 84 66 114C62 124 42 124 32 118Z", DARK); b("M50 110C58 104 68 106 66 114C62 122 52 122 48 118Z", TAN);
        b("M-32 24C-50 52 -50 86 -40 114L40 114C50 86 50 52 32 24Z", COAT); b("M-25 34C-18 54 -8 62 0 64C8 62 18 54 25 34C12 48 -12 48 -25 34Z", TAN);
        b("M-41 84C-28 94 -12 96 -5 102C-16 106 -32 104 -40 98Z", TAN); b("M41 84C28 94 12 96 5 102C16 106 32 104 40 98Z", TAN);
        b("M-33 104C-34 120 -34 128 -36 136C-36 144 -9 144 -10 136L-8 106Z", TAN); b("M8 106L10 136C9 144 36 144 36 136C34 128 34 120 33 104Z", TAN); b("M-33 102L-35 124C-28 120 -26 112 -24 102ZM33 102L35 124C28 120 26 112 24 102Z", COAT);
        bline("M-28 134V140M-20 134V140M18 134V140M27 134V140", DARK, 1.8);
        h("M-24 -58C-34 -80 -52 -100 -68 -106C-74 -84 -70 -38 -48 -12Z", COAT); h("M-34 -56C-42 -74 -52 -86 -62 -92C-65 -74 -60 -44 -47 -27Z", PINK); h("M-34 -56C-42 -56 -48 -44 -47 -27L-34 -40Z", DARK, { opacity: 0.75 });
        h("M30 -54C50 -72 80 -82 100 -78C98 -54 78 -20 48 -4Z", COAT); h("M43 -49C58 -62 76 -69 90 -69C86 -52 70 -30 53 -19Z", PINK); h("M43 -49C52 -46 58 -36 53 -19L42 -34Z", DARK, { opacity: 0.75 });
        h("M-52 -14C-55 -50 -32 -70 0 -70C32 -70 55 -50 52 -14C52 6 43 18 32 27C26 41 13 47 0 47C-13 47 -26 41 -32 27C-43 18 -52 6 -52 -14Z", COAT);
        h("M-51 -4C-46 2 -42 12 -40 20C-48 14 -52 4 -51 -4ZM51 -4C46 2 42 12 40 20C48 14 52 4 51 -4Z", TAN);
        h("M-35 22C-36 8 -18 -4 0 -4C18 -4 36 8 35 22C28 41 13 47 0 47C-13 47 -28 41 -35 22Z", GREY); h("M-15 4C-10 -12 10 -12 15 4C9 9 -9 9 -15 4Z", "#94684f"); h("M-10 38C-5 34 5 34 10 38C6 44 -6 44 -10 38Z", "#8a675a");
        h("M-32 -30C-30 -42 -16 -42 -13 -30C-13 -24 -20 -23 -24 -26C-28 -28 -32 -26 -32 -30Z", "#e0a56f"); h("M32 -30C30 -42 16 -42 13 -30C13 -24 20 -23 24 -26C28 -28 32 -26 32 -30Z", "#e0a56f");
        const look = [eye(h, line_, -30, -8, 14.5, "#2c1a14", "#8a6a3f", 0.46), eye(h, line_, 30, -8, 14.5, "#2c1a14", "#8a6a3f", 0.46)];
        line_("M-46 -14C-40 -23 -23 -24 -15 -13M46 -14C40 -23 23 -24 15 -13", "#2c1a14", 2.6);
        line_("M-23 35C-16 29 -8 30 0 27C8 30 16 29 23 35M0 20V27", "#38211a", 2.6);
        h("M-14 9C-15 -1 15 -1 14 9C13 17 5 21 0 21C-5 21 -13 17 -14 9Z", "#6d4238"); h("M-10 11A3 2.4 0 1 0 -4 11A3 2.4 0 1 0 -10 11ZM4 11A3 2.4 0 1 0 10 11A3 2.4 0 1 0 4 11Z", "#2c1713"); h("M-7 3C-3 1 3 1 7 3C3 5 -3 5 -7 3Z", "#a57a6e");
        line_("M-24 22L-50 16M-25 27L-50 31M24 22L50 16M25 27L50 31", "#fff", 0.9, { opacity: 0.5 });
        return { look, lick() {} };
      });

      const pack = [choc, cream]; let turn = 2.2, half = 0, k = 1, crowded = false;
      const run = (g, dt) => {
        const aim = [clamp(g[0], -half + 60 * k, half - 60 * k), clamp(g[1], -230 + 104 * k, 224 - 144 * k)];
        for (const d of pack) {
          const dx = aim[0] - d.at[0], dy = aim[1] - d.at[1], far = Math.hypot(dx, dy) || 1, stop = 112 * k, go = crowded && far < stop * 1.8 ? 0 : Math.min(Math.max(0, far - stop), d.speed * dt * clamp((far - stop) / 40, 0, 1));
          d.at[0] += dx / far * go; d.at[1] += dy / far * go; d.hop = go > 0.3 ? d.hop + go / 26 : 0;
          if (go > 0.05) d.track.push([...d.at]); if (d.track.length > 260) d.track.shift();
        }
        const dx = cream.at[0] - choc.at[0], dy = cream.at[1] - choc.at[1], gap = Math.hypot(dx, dy * 0.7), need = 165 * k;      // personal space
        crowded = gap < need * 1.08;
        if (gap < need) { const push = Math.min((need - gap) * 0.5, 170 * dt), way = dx < 0 ? -1 : 1; cream.at[0] = clamp(cream.at[0] + way * push, -half + 60 * k, half - 60 * k); choc.at[0] = clamp(choc.at[0] - way * push, -half + 60 * k, half - 60 * k); }
      };
      const idle = () => [Math.cos(turn) * Math.min(half * 0.62, 450), Math.sin(turn) * 150 - 10];
      return { home: () => [0, 0], draw(s, x, y, dt, active) {
        if (half !== s.half) {
          half = s.half; k = half > 420 ? 0.92 : 0.62; turn = 2.2; pack.forEach((d, i) => { d.at = [i ? 60 : -140, 0]; d.track = []; });
          for (let i = 0; i < 480; i++) { turn += 0.013; run(idle(), 1 / 60); }
        }
        if (!active && !still.matches) turn += dt * 0.78;
        const g = active ? [s.gx, s.gy] : idle();
        if (dt && !still.matches) run(g, dt);
        treat.setAttribute("transform", `translate(${g[0]} ${g[1]}) rotate(-24)`);
        for (const d of pack) {
          const dx = g[0] - d.at[0], dy = g[1] - d.at[1], far = Math.hypot(dx, dy) || 1, m = Math.min(1, far / 60);
          d.trail.setAttribute("d", d.track.length > 1 ? line(d.track) : "");
          d.body.setAttribute("transform", `translate(${d.at[0]} ${d.at[1] - Math.abs(Math.sin(d.hop)) * 9 * k}) scale(${k})`);
          d.head.setAttribute("transform", `rotate(${clamp(dx / 30, -11, 11)} 0 30)`);
          d.look.forEach(f => f(dx / far * m, dy / far * m)); d.lick(5 + 8 * clamp(1 - (far - 120) / 160, 0, 1));
        }
        const front = cream.at[1] >= choc.at[1] ? cream : choc;
        if (treat.previousSibling !== front.body) treat.before(...pack.map(d => d.trail), front === cream ? choc.body : cream.body, front.body);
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

    /* k-means. Every stop joins its nearest centre and every centre moves to the middle of its stops, except the one under the cursor.
       The slider adds a centre at the stop furthest from all the others, or takes the newest one away. */
    buses(add, box, wake) {
      const spokes = add("path", { "stroke-width": 1.6, opacity: 0.6 }), stops = add("path", { "stroke-width": 7 });
      const rings = add("path", { "stroke-width": 26 }), holes = add("path", { "stroke-width": 19, class: "hollow" }), mine = add("path", { "stroke-width": 26 });
      const slider = box.querySelector("input"), shown = box.querySelector("output");
      let half = 0, points, centres, chosen = 0;
      slider.addEventListener("input", () => {
        chosen = +slider.value; shown.textContent = chosen;
        while (centres.length > chosen) centres.pop();
        while (centres.length < chosen) {
          const gap = p => Math.min(...centres.map(c => Math.hypot(p[0] - c[0], p[1] - c[1])));
          centres.push([...points.reduce((a, b) => gap(b) > gap(a) ? b : a)]);
        }
        wake();
      });
      slider.addEventListener("keydown", e => e.stopPropagation());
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
          const k = chosen || Math.min(+slider.max, Math.round(4 + half / 130)); slider.value = k; shown.textContent = k;
          centres = Array.from({ length: k }, (_, i) => [...points[Math.floor((i + 0.5) * points.length / k)]]);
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

    /* Tones as pitch curves on the usual five-level scale. The drawn line is compared with every tone and the closest one in each language lights up. */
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
      const best = cells => {       // the closest tone, judged on both pitch and shape
        const far = [0]; for (let i = 1; i < trace.length; i++) far.push(far[i - 1] + Math.abs(trace[i][0] - trace[i - 1][0]) + 0.02 * Math.abs(trace[i][1] - trace[i - 1][1]));
        const end = far[far.length - 1]; let i = 0;
        const mine = TIMES.map(t => { while (i < far.length - 2 && far[i + 1] < t * end) i++; const f = clamp((t * end - far[i]) / (far[i + 1] - far[i] || 1), 0, 1); return 5 - 4 * (trace[i][1] + f * (trace[i + 1][1] - trace[i][1]) - area[2]) / (area[3] - area[2]); });
        const mean = v => v.reduce((a, b) => a + b) / v.length, score = c => { const d = TIMES.map((t, k) => mine[k] - at(c.path, t)), m = mean(d); return mean(d.map(v => v * v)) + 1.5 * mean(d.map(v => (v - m) ** 2)); };
        return cells.reduce((a, b) => score(b) < score(a) ? b : a);
      };
      box.addEventListener("pointerdown", e => {
        const svg = e.target.closest("svg"); if (!svg || e.button) return;
        if (size.gx < area[0] - 30 || size.gx > area[1] + 30 || size.gy < area[2] - 30 || size.gy > area[3] + 30) return;
        svg.setPointerCapture(e.pointerId); touched = drawing = true; trace = [inside()]; wake();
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
        ink.setAttribute("d", trace.length > 1 ? line(trace) : "M0 0"); pen.setAttribute("d", trace.length ? dots([trace[trace.length - 1]]) : "M0 0");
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
        return demo;
      } };
    },

    /* Nearest bus stop with a k-d tree. The map is cut into boxes, and any box further away than the best stop so far is skipped. */
    stops(add) {
      const road = add("path", { "stroke-width": 9, opacity: 0.2 }), boxes = add("path", { "stroke-width": 1.2, opacity: 0.45 }), looked = add("path", { class: "tint strong" });
      const all = add("path", { "stroke-width": 8 }), walk = add("path", { "stroke-width": 4 }), ring = add("circle", { r: 13, "stroke-width": 4 }), you = add("circle", { r: 13, class: "ball" });
      const buses = range(1, 9, 8).map(() => add("path", { class: "ball", d: "M-19 -9H15Q19 -9 19 -5V9H-19ZM-13 -4H-6M-2 -4H5M9 -4H14" })), text = add("text", { style: "stroke:#111;stroke-width:9px;paint-order:stroke;font-size:22px" });
      let half = 0, routes, points, tree, time = 0;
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
          routes = [...[-142, 4, 138].map((c, i) => u => [u, c + 30 * Math.sin(u / 95 + i * 2.1) + 14 * Math.sin(u / 41 + i)]), ...range(1, across, across - 1).map(i => u => [-half + (i - 0.5) * 2 * half / across + 34 * Math.sin(u / 80 + i * 1.8), u])].map((f, i) => ({ f, end: i < 3 ? half : 230 }));
          points = routes.flatMap(({ f, end }, i) => { const out = []; for (let u = -end + 22 + i * 7 % 30; u < end - 10; u += 54) { const p = f(u); if (Math.abs(p[0]) < half - 8 && Math.abs(p[1]) < 222) out.push(p); } return out; });
          tree = build(points, -half, -H, half, H);
          road.setAttribute("d", routes.map(({ f, end }) => line(range(-end - 10, end + 10, 90).map(f))).join("")); boxes.setAttribute("d", leaves(tree).map(n => rect(n.box)).join("")); all.setAttribute("d", dots(points));
        }
        time += dt;
        const p = [x, y], seen = []; let near, best = Infinity, checked = 0;
        const search = n => {
          if (gap(n.box, p) >= best) return;
          if (n.kids) { [...n.kids].sort((a, b) => gap(a.box, p) - gap(b.box, p)).forEach(search); return; }
          seen.push(n.box); for (const q of n.pts) { checked++; const d = Math.hypot(q[0] - x, q[1] - y); if (d < best) { best = d; near = q; } }
        };
        search(tree);
        looked.setAttribute("d", seen.map(rect).join("")); walk.setAttribute("d", line([p, near]));
        ring.setAttribute("cx", near[0]); ring.setAttribute("cy", near[1]); you.setAttribute("cx", x); you.setAttribute("cy", y);
        buses.forEach((e, i) => {
          const q = routes[i]; if (!q) { e.setAttribute("opacity", 0); return; }
          const span = 2 * q.end + 80, u = (i * 211 + 260 + time * (30 + i % 3 * 7)) % span - q.end - 40, w = i % 2 ? -u : u, a = q.f(w), b = q.f(w + (i % 2 ? -4 : 4));
          const turn = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
          e.setAttribute("opacity", 1); e.setAttribute("transform", `translate(${a[0].toFixed(1)} ${a[1].toFixed(1)}) rotate(${turn.toFixed(1)})${Math.abs(turn) > 90 ? " scale(1 -1)" : ""}`);
        });
        const left = x > half - 330; text.textContent = `checked ${checked} of ${points.length} stops`;
        text.setAttribute("text-anchor", half < 420 ? "middle" : left ? "end" : "start"); text.setAttribute("x", half < 420 ? clamp(x, 125 - half, half - 125) : x + (left ? -26 : 26)); text.setAttribute("y", half < 420 ? (y < -150 ? y + 48 : y - 30) : clamp(y + 8, -200, 215));
        return !still.matches;
      } };
    },

    /* A doner is a solid of revolution, so the meat left is the integral of pi r^2. The cursor is the knife. */
    kebab(add) {
      const N = 60, TOP = -168, LOW = 140, FULL = 40, body = add("path", { class: "tint strong" }), spit = add("path", { "stroke-width": 5 }), layers = add("path", { "stroke-width": 1.6, opacity: 0.55 }), grain = add("path", { "stroke-width": 5, opacity: 0.8 }), rim = add("path", { "stroke-width": 4 });
      const heap = add("path", { "stroke-width": 5 }), knife = add("path", { class: "ball", d: "M-4 -74Q9 -40 5 26H-4ZM-6 26H7L8 74Q1 80 -6 74Z" }), left = add("text", { "text-anchor": "middle" });
      add("path", { class: "ball", d: "M-46 -168C-46 -204 -18 -208 0 -212C18 -208 46 -204 46 -168Z" }); add("path", { d: "M-24 -170C-24 -192 -10 -202 0 -210C10 -202 24 -192 24 -170M0 -170V-210", style: "stroke:#111;stroke-width:2" });
      const r = random(5), flecks = range(0, 69, 69).map(() => ({ a: r() * 2 * Math.PI, y: TOP + 12 + r() * (LOW - TOP - 34), w: 0.1 + r() * 0.16 })), Y = i => TOP + (LOW - TOP) * i / (N - 1);
      let wide, whole, now, turn = 0, bits = [], fresh = 0, owed = 0;
      const shape = i => { const t = i / (N - 1); return (wide ? 1.12 : 1) * (152 - 74 * t - 14 * t * t + 2.4 * Math.sin(t * 61) + 1.6 * Math.sin(t * 97)) * Math.sqrt(Math.min(1, 0.5 + t * 7, 0.5 + (1 - t) * 7)); };
      const volume = v => v.reduce((a, q) => a + q * q, 0);
      return { home: () => [186, -50], draw(s, x, y, dt, active) {
        const w = s.half > 420; if (w !== wide) { wide = w; whole = range(0, N - 1, N - 1).map(shape); now = [...whole]; bits = []; }
        let cutting = false;
        if (fresh > 0) { fresh -= dt; now = now.map((v, i) => v + (whole[i] - v) * (1 - Math.exp(-4 * dt))); if (fresh <= 0) { now = [...whole]; bits = []; } }
        else if (active) {
          const before = volume(now), away = Math.max(9, Math.abs(x));
          now = now.map((v, i) => { const near = Math.exp(-(((Y(i) - y) / 30) ** 2)); return v > away && near > 0.05 ? Math.max(away, v - 190 * near * dt) : v; });
          const lost = before - volume(now); cutting = lost > 0;
          owed += lost; const each = volume(whole) / 260;
          while (owed > each) { owed -= each; bits.push({ x: Math.sign(x || 1) * (away + 6), y: y + (r() - 0.5) * 40, to: Math.sign(x || 1) * (26 + r() * 150), end: 154 - r() * 16, tilt: (r() - 0.5) * 1.6, t: 0 }); if (bits.length > 200) bits.shift(); }
        }
        if (!still.matches) turn += dt * 0.55;
        let falling = false;
        heap.setAttribute("d", bits.map(b => { b.t = Math.min(1, b.t + dt * 1.9); if (b.t < 1) falling = true; const px = b.x + (b.to - b.x) * b.t, py = b.y + (b.end - b.y) * b.t * b.t, a = b.tilt + (1 - b.t) * 5; return line([[px - 9 * Math.cos(a), py - 9 * Math.sin(a)], [px + 9 * Math.cos(a), py + 9 * Math.sin(a)]]); }).join("") || "M0 0");
        heap.setAttribute("opacity", bits.length ? 1 : 0);
        const side = k => now.map((v, i) => [k * v, Y(i)]), outline = line([...side(1), ...side(-1).reverse()]) + "Z";
        body.setAttribute("d", outline); rim.setAttribute("d", outline);
        spit.setAttribute("d", `M0 -212V-226M0 ${LOW}V164M-196 164H196`);
        const radius = v => { const i = clamp((v - TOP) / (LOW - TOP) * (N - 1), 0, N - 1.001), k = Math.floor(i); return now[k] + (now[k + 1] - now[k]) * (i - k); };
        layers.setAttribute("d", range(1, 13, 12).map(k => { const v = TOP + k * (LOW - TOP) / 14, q = radius(v); return line(range(-1, 1, 24).map(u => [q * u, v + q * 0.13 * Math.sqrt(1 - u * u) + 2.2 * Math.sin(u * 9 + k * 2)])); }).join(""));
        grain.setAttribute("d", flecks.map(f => { const a = f.a + turn, b = a + f.w; if (Math.sin(a) < 0.12 || Math.sin(b) < 0.12) return ""; const q = radius(f.y), at = t => [q * Math.cos(t), f.y + q * 0.13 * Math.sin(t)]; return line([at(a), at((a + b) / 2), at(b)]); }).join(""));
        const many = Math.round(FULL * volume(now) / volume(whole));
        if (many < 3 && fresh <= 0) fresh = 1.6;
        left.textContent = fresh > 0 ? "putting a new one on" : `${many} kebabs left`; left.setAttribute("x", 0); left.setAttribute("y", 204);
        knife.setAttribute("transform", `translate(${x} ${y})${x < 0 ? " scale(-1 1)" : ""} rotate(-8)`);
        return !still.matches || cutting || falling || fresh > 0;
      } };
    },

    /* The conversion problem: standing d metres back and x metres to the side, the posts look widest when d^2 = x^2 - 2.8^2. */
    rugby(add) {
      const M = 6.1, WIDE = 35, POST = 2.8, wedge = add("path", { class: "tint strong" }), pitch = add("path", { "stroke-width": 2 }), dash = add("path", { "stroke-width": 1.6, "stroke-dasharray": "7 9", opacity: 0.6 });
      const good = add("path", { "stroke-width": 3.4, "stroke-dasharray": "2 9" }), track = add("path", { "stroke-width": 2, opacity: 0.6 }), posts = add("path", { "stroke-width": 11 }), spot = add("circle", { r: 9, "stroke-width": 3 });
      const ball = add("ellipse", { rx: 13, ry: 8.5, class: "ball" }), tee = add("circle", { r: 5, fill: "#fff", stroke: "none" });
      const over = { style: "stroke:#111;stroke-width:9px;paint-order:stroke;font-size:22px" }, text = add("text", over), call = add("text", { ...over, "text-anchor": "middle" });
      const r = random(12); let kick = null, rest = 0.3, shout = 0;
      return { home: s => s.half > 420 ? [-190, 118] : [-20, 118], draw(s, x, y, dt) {
        const both = s.half > 420, end = both ? 50 * M : s.half - 40, far = both ? end : s.half - 8, dir = both && x > 0 ? 1 : -1, goal = dir * end;
        const back = clamp((end - dir * x) / M, 2, both ? 50 : (end + far) / M), off = clamp(y / M, -WIDE, WIDE), p = [goal - dir * back * M, off * M], h = WIDE * M;
        const angle = Math.abs(Math.atan2(off + POST, back) - Math.atan2(off - POST, back)) * 180 / Math.PI, best = Math.abs(off) > POST + 0.4 ? Math.sqrt(off * off - POST * POST) : 0;
        const upright = v => both ? line([[v, -h], [v, h]]) + line([[-v, -h], [-v, h]]) : line([[v, -h], [v, h]]), ends = both ? [-1, 1] : [-1];
        pitch.setAttribute("d", `M${-end} ${-h}H${far}V${h}H${-end}Z` + upright(-end + 22 * M) + (both ? `M0 ${-h}V${h}` : ""));
        dash.setAttribute("d", upright(-end + 5 * M) + upright(-end + 40 * M));
        posts.setAttribute("d", ends.map(e => dots([[e * end, -POST * M], [e * end, POST * M]])).join(""));
        good.setAttribute("d", [-1, 1].map(k => line(range(POST, WIDE, 60).map(v => [goal - dir * Math.sqrt(v * v - POST * POST) * M, k * v * M]))).join(""));
        wedge.setAttribute("d", line([p, [goal, -POST * M], [goal, POST * M]]) + "Z"); track.setAttribute("d", line([[goal, p[1]], [goal - dir * (both ? 50 : (end + far) / M) * M, p[1]]]));
        spot.setAttribute("cx", goal - dir * best * M); spot.setAttribute("cy", p[1]); spot.setAttribute("opacity", best > 0 ? 1 : 0);
        tee.setAttribute("cx", p[0]); tee.setAttribute("cy", p[1]);
        const close = best > 0 && Math.abs(best - back) < 1.6;
        text.textContent = `${angle.toFixed(0)}° to aim at${close ? ", best spot" : ""}`;
        const low = p[1] > 170; text.setAttribute("text-anchor", "middle"); text.setAttribute("x", clamp(p[0], -s.half + 130, s.half - 130)); text.setAttribute("y", p[1] + (low ? -24 : 38));
        if (still.matches) { ball.setAttribute("cx", p[0]); ball.setAttribute("cy", p[1]); call.textContent = ""; return false; }
        shout -= dt; if (shout <= 0) call.textContent = "";
        if (!kick && (rest -= dt) <= 0) { const aim = Math.atan2(-p[1], goal - p[0]) + clamp(normal(r), -2, 2) * 0.1, d = (goal - p[0]) / Math.cos(aim); kick = { from: p, aim, d, t: 0, inside: Math.abs(p[1] + d * Math.sin(aim)) < POST * M }; }
        let c = p, big = 1, spin = 0;
        if (kick) {
          kick.t += dt * 1.15; const u = kick.t; c = [kick.from[0] + kick.d * u * Math.cos(kick.aim), kick.from[1] + kick.d * u * Math.sin(kick.aim)]; big = 1 + 1.6 * Math.max(0, u * (1.25 - u)); spin = u * 900;
          if (u >= 1.12) { call.textContent = kick.inside ? "it’s good" : "wide"; call.setAttribute("x", clamp(goal, -s.half + 60, s.half - 60)); call.setAttribute("y", -34); shout = 0.8; kick = null; rest = 0.6; c = p; big = 1; spin = 0; }
        }
        ball.setAttribute("transform", `translate(${c[0].toFixed(1)} ${c[1].toFixed(1)}) rotate(${spin.toFixed(0)}) scale(${big.toFixed(2)})`);
        return true;
      } };
    },

    /* Voronoi cells: every player owns the part of the pitch closest to them. The cursor is the ball.
       Everyone jogs slowly around their own position, and the ball drifts about until the cursor takes it. */
    football(add) {
      const ours = add("path", { class: "tint" }), has = add("path", { class: "tint strong" }), cells = add("path", { "stroke-width": 1.4, opacity: 0.75 });
      const pitch = add("path", { "stroke-width": 2.6 }), solid = add("path", { "stroke-width": 21 }), rings = add("path", { "stroke-width": 21 }), holes = add("path", { "stroke-width": 14, class: "hollow" });
      const ball = add("circle", { r: 8, class: "ball" });
      const TEAM = [[-0.93, 0], [-0.62, -0.7], [-0.68, -0.24], [-0.68, 0.26], [-0.6, 0.72], [-0.3, -0.42], [-0.38, 0.04], [-0.28, 0.5], [0.2, -0.66], [0.3, 0.08], [0.16, 0.7]];
      const BASE = [...TEAM, ...TEAM.map(([x, y]) => [-x * 0.94 + 0.03, -y * 0.88 + 0.07])];
      let time = 0, loose = 1;
      return { home: s => [Math.min(s.half - 14, 420) * 0.09, -62], draw(s, x, y, dt, active) {
        if (!still.matches) { time += dt; loose += ((active ? 0 : 1) - loose) * (1 - Math.exp(-3 * dt)); }
        const w = Math.min(s.half - 14, 420), h = 208;
        const b = [clamp(x + loose * 0.42 * w * Math.sin(time * 0.17), -w, w), clamp(y + loose * 95 * Math.sin(time * 0.23), -h, h)];
        const men = BASE.map((p, i) => {
          const jog = [0.05 * w * Math.sin(time * (0.3 + i % 5 * 0.05) + i * 2.4) - 0.05 * w * Math.sin(i * 2.4), 20 * Math.sin(time * (0.36 + i % 4 * 0.06) + i * 1.7) - 20 * Math.sin(i * 1.7)];
          const q = [clamp(p[0] * w + jog[0], 12 - w, w - 12), clamp(p[1] * h + jog[1], 12 - h, h - 12)], dx = b[0] - q[0], dy = b[1] - q[1], pull = 0.08 + 0.5 * Math.exp(-(dx * dx + dy * dy) / 9000);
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
        return !still.matches;
      } };
    },

    /* Each dart misses by a normally distributed amount. It then drops into a column for how far left or right it landed,
       at the same scale as the board. The line is the shape to expect from everywhere you have aimed. */
    darts(add) {
      const ORDER = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5], MM = 1.09, SPREAD = 26, BIN = 14, EDGE = 16, FULL = 80, MOST = 600;
      const board = add("g"), on = (tag, attrs) => { const e = add(tag, attrs); board.append(e); return e; };
      for (const r of [6.35, 15.9, 99, 107, 162, 170]) on("circle", { r: r * MM, "stroke-width": 1.6 });
      on("path", { "stroke-width": 1.6, d: ORDER.map((_, i) => { const t = (i + 0.5) * Math.PI / 10; return line([[15.9 * MM * Math.sin(t), -15.9 * MM * Math.cos(t)], [170 * MM * Math.sin(t), -170 * MM * Math.cos(t)]]); }).join("") });
      ORDER.forEach((n, i) => { const t = i * Math.PI / 10; on("text", { x: 204 * Math.sin(t), y: -204 * Math.cos(t) + 6, style: "font-size:17px", "text-anchor": "middle" }).textContent = n; });
      const stuck = on("path", { "stroke-width": 11 }), target = on("path", { "stroke-width": 3 });
      const heap = add("path"), bell = add("path", { "stroke-width": 3 }), base = add("path", { "stroke-width": 1.6 }), here = add("path", { "stroke-width": 2, "stroke-dasharray": "2 8" });
      const words = ["left", "middle", "right"].map((t, i) => { const e = add("text", { "text-anchor": ["start", "middle", "end"][i] }); e.textContent = t; return e; });
      const r = random(8);
      const grid = range(-EDGE - 0.5, EDGE + 0.5, 132), expect = grid.map(() => 0);
      let aim = [0, 0], darts = [], wait = 0, begun = false;
      const count = (x, sign) => grid.forEach((b, i) => { expect[i] += sign * BIN / SPREAD / Math.sqrt(2 * Math.PI) * Math.exp(-(((b * BIN - x) / SPREAD) ** 2) / 2); });
      const toss = drop => {
        const at = [aim[0] + normal(r) * SPREAD, aim[1] + normal(r) * SPREAD];
        darts.push({ at, from: aim[0], bin: clamp(Math.round(at[0] / BIN), -EDGE, EDGE), fall: drop }); count(aim[0], 1);
        if (darts.length > MOST) count(darts.shift().from, -1);
      };
      while (darts.length < FULL) toss(0);
      return { home: () => [0, 0], draw(s, x, y, dt, active) {
        const wide = s.half > 420, k = wide ? Math.min(1, (2 * s.half - 220) / 930) : 0.55, col = BIN * k;
        const cx = wide ? -Math.min(300, s.half - 110 - 222 * k) : 0, cy = wide ? 0 : -108, hx = wide ? Math.min(250, s.half - 110 - 228 * k) : 0, floor = wide ? 172 : 192;
        if (active) {
          let ax = (s.gx - cx) / k, ay = (s.gy - cy) / k; const far = Math.hypot(ax, ay) / (170 * MM);
          if (far > 1) { ax /= far; ay /= far; }
          if (!begun) { darts = []; expect.fill(0); begun = true; }      // clear the example once, then keep every dart
          aim = [ax, ay];
          wait -= dt;
          if (still.matches) for (let i = 0; i < 4; i++) toss(0);
          else if (wait <= 0) { toss(1); wait = 0.07; }
        }
        board.setAttribute("transform", `translate(${cx} ${cy}) scale(${k})`);
        stuck.setAttribute("d", dots(darts.map(d => d.at)));
        target.setAttribute("d", `M${aim[0] - 19} ${aim[1]}a19 19 0 1 0 38 0a19 19 0 1 0 -38 0`);
        const piles = {}; let falling = false, tall = 17;
        for (const d of darts) tall = Math.max(tall, d.pile = piles[d.bin] = (piles[d.bin] || 0) + 1);
        const row = (wide ? 16.5 : 9) * 17 / Math.max(tall, ...expect);
        heap.setAttribute("stroke-width", col * 0.82);
        heap.setAttribute("d", dots(darts.map(d => {
          const end = floor - (d.pile - 0.35) * row, top = wide ? -190 : 20;
          d.fall = Math.max(0, d.fall - dt * 2.6); if (d.fall) falling = true;
          return [hx + d.bin * col, end + (Math.min(top, end) - end) * (1 - (1 - d.fall) ** 2)];
        })));
        bell.setAttribute("d", line(grid.map((b, i) => [hx + b * col, floor - (expect[i] + 0.4) * row])));
        base.setAttribute("d", line([[hx - (EDGE + 0.5) * col, floor], [hx + (EDGE + 0.5) * col, floor]]));
        here.setAttribute("d", active ? line([[hx + aim[0] * k, floor], [hx + aim[0] * k, wide ? -190 : 16]]) : "M0 0");
        words.forEach((e, i) => { e.setAttribute("x", hx + (i - 1) * (EDGE + 0.5) * col); e.setAttribute("y", floor + (wide ? 30 : 24)); e.setAttribute("style", `font-size:${wide ? 21 : 18}px`); });
        return active && !still.matches || falling;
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

    const show = () => {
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
        asking = [m, w]; yield `${NAMES[m]} asks ${NAMES[w]}.`;
        asking = null;
        if (old === undefined) { partner[m] = w; partner[w] = m; yield `${NAMES[w]} is single, so she says yes for now.`; }
        else if (lists[w].indexOf(m) < lists[w].indexOf(old)) {
          delete partner[old]; partner[m] = w; partner[w] = m; turned.add(`${old}${w}`); free.unshift(old);
          yield `${NAMES[w]} likes ${NAMES[m]} more, so she leaves ${NAMES[old]}.`;
        } else { turned.add(`${m}${w}`); free.unshift(m); yield `${NAMES[w]} would rather stay with ${NAMES[old]}.`; }
      }
    }
    const step = () => {
      const s = flow.next();
      if (s.done) { flow = null; run.textContent = "Match again"; say.textContent = "Done. No pair would rather run off together."; }
      else { say.textContent = s.value; timer = setTimeout(step, asking ? 900 : 1500); }
      show();
    };
    const reset = text => { clearTimeout(timer); flow = null; asking = null; partner = {}; turned.clear(); run.textContent = "Match them"; say.textContent = text; show(); };
    run.addEventListener("click", () => {
      if (flow) { clearTimeout(timer); while (flow) { step(); clearTimeout(timer); } return; }
      reset(""); flow = propose(); run.textContent = "Skip to end"; step();
    });
    mix.addEventListener("click", () => {
      lists.forEach(l => { for (let k = 3; k; k--) { const n = Math.floor(Math.random() * (k + 1)); [l[k], l[n]] = [l[n], l[k]]; } });
      reset("New lists. The boys do the asking.");
    });
    root.classList.add("hint"); reset("Drag the letters to change the order.");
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
