"""Trains the little doodle network on the About me page.

It learns only from doodles made up by the functions below, wobbly on purpose. Needs numpy.
Run it with: python3 train.py weights.json
"""
import json, sys, base64
from multiprocessing import Pool
import numpy as np

NAMES = ["happy", "sad", "meh", "shocked", "cat", "kebab", "sausage", "house", "heart", "potato", "stickman", "scribble"]
SIZE = 24


# ---------- doodles: each one is a list of strokes, each stroke an array of points, y pointing down
def arc(cx, cy, rx, ry, a, b, n=26):
    t = np.linspace(a, b, n)
    return np.c_[cx + rx * np.cos(t), cy + ry * np.sin(t)]

def seg(*pts, n=9):
    p = np.array(pts, float)
    return np.concatenate([np.linspace(p[i], p[i + 1], n) for i in range(len(p) - 1)])

def loop(r, cx, cy, rx, ry):
    a = r.uniform(0, 2 * np.pi); d = r.choice([-1, 1])
    return arc(cx, cy, rx, ry, a, a + d * 2 * np.pi * r.uniform(0.9, 1.08), 40)

def eyes(r):
    x, y, kind, s = r.uniform(.25, .5), r.uniform(-.5, -.12), r.integers(0, 6), r.uniform(.05, .17); out = []
    for m in (-1, 1):
        cx, cy = m * x + r.normal(0, .03), y + r.normal(0, .04)
        if kind == 0: out.append(np.array([[cx, cy], [cx + .02, cy + .02]]))
        elif kind == 1: out.append(seg((cx, cy - s * 1.4), (cx, cy + s * 1.4)))
        elif kind == 2: out.append(loop(r, cx, cy, s, s * r.uniform(.8, 1.4)))
        elif kind == 3: out.append(arc(cx, cy + s / 2, s * 1.3, s * 1.3, np.pi, 2 * np.pi, 12))
        elif kind == 4: out += [loop(r, cx, cy, s * 1.5, s * 1.5), np.array([[cx, cy], [cx + .02, cy]])]
        else: out.append(np.c_[cx + r.normal(0, s * .5, 14), cy + r.normal(0, s * .5, 14)])
    return out

def mouth(r, mood):
    w, y, c = r.uniform(.25, .62), r.uniform(.28, .52), r.uniform(.16, .5)
    if mood == "happy":
        m = arc(0, y - c * .5, w, c, np.pi, 0)
        return [np.concatenate([m, seg(m[-1], m[0])])] if r.random() < .22 else [m]
    if mood == "sad": return [arc(0, y + c * .55, w, c, np.pi, 2 * np.pi)] + ([seg((s_ * .4, .0), (s_ * .42, .25)) for s_ in (-1, 1)] if r.random() < .15 else [])
    if mood == "meh": return [seg((-w, y + r.normal(0, .03)), (w, y + r.normal(0, .03)))]
    return [loop(r, 0, y + .04, r.uniform(.1, .26), r.uniform(.12, .32))]

def face(r, mood, head=.86):
    s = eyes(r) + mouth(r, mood)
    if r.random() < head: s.append(loop(r, 0, 0, r.uniform(.85, 1.15), r.uniform(.85, 1.15)))
    if r.random() < .18: s.append(seg((0, -.1), (r.choice([-1, 1]) * .1, .1), (0, .12)))
    if r.random() < .12: s += [seg((x, -1), (x * 1.3 + r.normal(0, .05), -1.3)) for x in np.linspace(-.4, .4, r.integers(3, 6))]
    return s

def cat(r):
    s = face(r, r.choice(["happy", "sad", "meh"]), 1); h, b = r.uniform(.4, .75), r.uniform(.25, .4)
    for m in (-1, 1): s.append(seg((m * .92, -.45), (m * r.uniform(.75, 1), -.8 - h), (m * b, -.92)))
    if r.random() < .75:
        for m in (-1, 1): s += [seg((m * .5, .15 + k * .13), (m * r.uniform(1.1, 1.5), .1 + k * .25)) for k in range(-1, r.integers(1, 3))]
    if r.random() < .5: s.append(seg((-.1, .05), (.1, .05), (0, .18), (-.1, .05)))
    return s

def kebab(r):
    a, b, h = r.uniform(.55, .95), r.uniform(.2, .5), r.uniform(.8, 1.15)
    if r.random() < .35:       # a shish: lumps along a stick
        n = r.integers(3, 6); s = [seg((0, -1.4), (0, 1.5))]
        for y in np.linspace(-.9, .9, n):
            q = .8 / n * r.uniform(.8, 1.1); w = q * r.uniform(1, 1.9)
            s.append(loop(r, 0, y, w, q) if r.random() < .5 else seg((-w, y - q), (w, y - q), (w, y + q), (-w, y + q), (-w, y - q)))
        return s
    s = [seg((-a, -h), (a, -h), (b, h), (-b, h), (-a, -h))]
    s += [seg((0, -h - r.uniform(.2, .6)), (0, h + r.uniform(.2, .6)))] if r.random() < .5 else [seg((0, -h - r.uniform(.2, .6)), (0, -h)), seg((0, h), (0, h + r.uniform(.2, .6)))]
    for y in np.linspace(-.7, .7, r.integers(0, 6)):
        w = a + (b - a) * (y + 1) / 2; x = np.linspace(-w, w, 20); s.append(np.c_[x, y + .06 * np.sin(x * r.uniform(5, 14))])
    if r.random() < .3: s.append(seg((-.6, h + .5), (.6, h + .5)))
    return s

def sausage(r):
    k, w, L = r.uniform(-1.1, 1.1), r.uniform(.16, .36), 1.0
    t = np.linspace(-L, L, 24); mid = np.c_[t, k * .45 * t * t]; d = np.gradient(mid, axis=0); d /= np.linalg.norm(d, axis=1)[:, None]; n = np.c_[-d[:, 1], d[:, 0]]
    cap = lambda i, s_: np.array([mid[i] + w * (np.cos(q) * n[i] * s_ + np.sin(q) * d[i] * s_) for q in np.linspace(0, np.pi, 10)])
    s = [np.concatenate([mid + n * w, cap(-1, 1), (mid - n * w)[::-1], cap(0, -1)])]
    kind = r.random()
    if kind < .4: s += [np.array([mid[i] - n[i] * w * .7 - d[i] * .08, mid[i] + n[i] * w * .7 + d[i] * .08]) for i in np.linspace(4, 19, r.integers(2, 6)).astype(int)]
    elif kind < .6: s += [mid[i] + d[i] * m * w + np.array([[0, 0], d[i] * m * .15 + n[i] * .1, d[i] * m * .15 - n[i] * .1, [0, 0]]) for i, m in ((0, -1), (-1, 1))]
    elif kind < .7: s.append(np.c_[t * .85, k * .45 * (t * .85) ** 2 + .08 * np.sin(t * 14)])      # mustard
    elif kind < .85: q = w * r.uniform(.8, 1.3); s += [loop(r, *(mid[0] - d[0] * w * .5 + n[0] * m * q * 1.2), q, q) for m in (-1, 1)]      # with two meatballs
    a = r.choice([0, 0, 1]) * r.uniform(0, 2 * np.pi); R = np.array([[np.cos(a), -np.sin(a)], [np.sin(a), np.cos(a)]])
    return [p @ R for p in s]

def house(r):
    w, h, t = r.uniform(.6, 1), r.uniform(.5, .9), r.uniform(.4, .9); o = r.uniform(0, .25)
    s = [seg((-w, 0), (w, 0), (w, 2 * h), (-w, 2 * h), (-w, 0)), seg((-w - o, 0), (0, -t), (w + o, 0))]
    if r.random() < .75: x = r.uniform(-.3, .3); s.append(seg((x - .15, 2 * h), (x - .15, h * 1.2), (x + .15, h * 1.2), (x + .15, 2 * h)))
    for m in (-1, 1):
        if r.random() < .5: q = .15; x, y = m * w * .6, h * .6; s.append(seg((x - q, y - q), (x + q, y - q), (x + q, y + q), (x - q, y + q), (x - q, y - q)))
    if r.random() < .3: s.append(seg((w * .45, -t * .5), (w * .45, -t - .2), (w * .7, -t - .2), (w * .7, -t * .25)))
    return s

def heart(r):
    t = np.linspace(0, 2 * np.pi, 50); e = r.uniform(.8, 1.2)
    s = [np.c_[np.sin(t) ** 3, -e * (.81 * np.cos(t) - .31 * np.cos(2 * t) - .125 * np.cos(3 * t) - .06 * np.cos(4 * t))]]
    if r.random() < .15: s.append(seg((-1.4, .7), (1.4, -.7)))
    return s

def potato(r):
    t = np.linspace(0, 2 * np.pi * r.uniform(.92, 1.06), 44); q = 1 + sum(r.normal(0, .07) * np.cos(k * t + r.uniform(0, 6)) for k in (2, 3, 4)); s = [np.c_[q * np.cos(t) * r.uniform(1, 1.45), q * np.sin(t)]]
    if r.random() < .25: s += [np.array([p, p + .02]) for p in r.uniform(-.6, .6, (r.integers(4, 8), 2))]
    return s

def stickman(r):
    q = r.uniform(.22, .4); y = q; hip = y + r.uniform(.7, 1.1); a = y + r.uniform(.12, .35); s = [loop(r, 0, 0, q, q), seg((0, y), (0, hip))]
    s.append(seg((-r.uniform(.4, .7), a + r.uniform(-.5, .5)), (0, a), (r.uniform(.4, .7), a + r.uniform(-.5, .5))))
    s += [seg((0, hip), (m * r.uniform(.2, .6), hip + r.uniform(.6, .9))) for m in (-1, 1)]
    if r.random() < .3: s += [np.array([[m * .1, -.05], [m * .1 + .01, -.04]]) for m in (-1, 1)] + [arc(0, .05, .12, .1, np.pi, 0, 8)]
    return s

def scribble(r):
    out = []
    for _ in range(r.integers(1, 4)):
        n = r.integers(25, 90); v = r.normal(0, 1, (n, 2)); k = np.ones(5) / 5; v = np.c_[np.convolve(v[:, 0], k, "same"), np.convolve(v[:, 1], k, "same")]
        p = np.cumsum(v, 0) if r.random() < .5 else np.c_[np.sin(np.linspace(0, r.uniform(15, 50), n)) * 2, np.linspace(-1.5, 1.5, n)] + v
        out.append((p - p.mean(0)) / (np.abs(p).max() + 1e-6) * r.uniform(.5, 1))
    return out

MAKE = [lambda r: face(r, "happy"), lambda r: face(r, "sad"), lambda r: face(r, "meh"), lambda r: face(r, "shocked"), cat, kebab, sausage, house, heart, potato, stickman, scribble]


# ---------- the same picture the page makes: fit to the box, then ink fades with distance from the line
def picture(strokes):
    p = np.concatenate(strokes); lo, hi = p.min(0), p.max(0); k = (SIZE - 4) / max((hi - lo).max(), 1e-6); mid = (lo + hi) / 2
    a, b = [], []
    for s in strokes:
        q = (s - mid) * k + SIZE / 2 - .5
        a.append(q[:-1] if len(q) > 1 else q); b.append(q[1:] if len(q) > 1 else q)
    a, b = np.concatenate(a), np.concatenate(b); d = b - a; g = np.stack(np.meshgrid(np.arange(SIZE), np.arange(SIZE)), -1).reshape(-1, 1, 2)
    t = np.clip(((g - a) * d).sum(-1) / np.maximum((d * d).sum(-1), 1e-9), 0, 1)[..., None]
    return np.clip(1.35 - np.sqrt((((g - a - t * d) ** 2).sum(-1)).min(1)), 0, 1).reshape(SIZE, SIZE)

def doodle(r, c):
    s = MAKE[c](r); a = r.normal(0, .12); M = np.array([[np.cos(a), -np.sin(a)], [np.sin(a), np.cos(a)]]) @ np.array([[r.uniform(.8, 1.25), r.normal(0, .1)], [r.normal(0, .06), 1]]); w = r.uniform(0, .045); out = []
    for p in s:
        q = np.asarray(p, float) @ M.T + r.normal(0, .025, 2); n = len(q)
        if n > 5: q = q + w * sum(np.c_[np.sin(f * np.linspace(0, 1, n) + r.uniform(0, 6)), np.sin(f * np.linspace(0, 1, n) + r.uniform(0, 6))] for f in (4, 9, 17))
        out.append(q)
    return picture(out)

def batch(job):
    seed, n = job; r = np.random.default_rng(seed); y = np.arange(n) % len(NAMES)
    return np.array([doodle(r, c) for c in y], np.float32), y


# ---------- the network: conv 5x5, pool, conv 3x3, pool, one dense layer
def cols(x, k):
    v = np.lib.stride_tricks.sliding_window_view(x, (k, k), (1, 2)); n, h, w = v.shape[:3]
    return v.transpose(0, 1, 2, 4, 5, 3).reshape(n, h, w, -1)

def pool(x):
    n, h, w, c = x.shape; v = x.reshape(n, h // 2, 2, w // 2, 2, c); m = v.max((2, 4), keepdims=True); return m[:, :, 0, :, 0], (v == m)

def forward(P, x):
    a = cols(x[..., None], 5); h1 = np.maximum(a @ P[0] + P[1], 0); p1, m1 = pool(h1)
    b = cols(p1, 3); h2 = np.maximum(b @ P[2] + P[3], 0); p2, m2 = pool(h2); f = p2.reshape(len(x), -1)
    return f @ P[4] + P[5], (a, h1, p1, m1, b, h2, m2, f)

def backward(P, x, y, keep, r):
    z, (a, h1, p1, m1, b, h2, m2, f) = forward(P, x); drop = (r.random(f.shape) < keep) / keep; z = (f * drop) @ P[4] + P[5]
    q = np.exp(z - z.max(1, keepdims=True)); q /= q.sum(1, keepdims=True); n = len(x); g = q.copy(); g[np.arange(n), y] -= 1; g -= .05 * (1 / len(NAMES) - np.eye(len(NAMES))[y]); g /= n
    G = [None] * 6; G[4], G[5] = (f * drop).T @ g, g.sum(0); d = ((g @ P[4].T) * drop).reshape(n, 4, 4, -1)
    d = (d[:, :, None, :, None] * m2).reshape(h2.shape) * (h2 > 0); G[2], G[3] = np.tensordot(b, d, ((0, 1, 2), (0, 1, 2))), d.sum((0, 1, 2))
    e = (d @ P[2].T).reshape(n, 8, 8, 3, 3, -1); up = np.zeros_like(p1)
    for i in range(3):
        for j in range(3): up[:, i:i + 8, j:j + 8] += e[:, :, :, i, j]
    d = (up[:, :, None, :, None] * m1).reshape(h1.shape) * (h1 > 0); G[0], G[1] = np.tensordot(a, d, ((0, 1, 2), (0, 1, 2))), d.sum((0, 1, 2))
    return G

if __name__ == "__main__":
    with Pool(8) as p: parts = p.map(batch, [(i, 1200) for i in range(64)]); test = p.map(batch, [(9000 + i, 600) for i in range(8)])
    X, Y = (np.concatenate(v) for v in zip(*parts)); A, B = (np.concatenate(v) for v in zip(*test)); r = np.random.default_rng(1)
    f = lambda *s: (r.normal(0, (2 / s[0]) ** .5, s)).astype(np.float32); K = len(NAMES)
    P = [f(25, 8), np.zeros(8, np.float32), f(72, 16), np.zeros(16, np.float32), f(256, K) * .3, np.zeros(K, np.float32)]
    m, v, step, EPOCHS = [0 * p for p in P], [0 * p for p in P], 0, int(sys.argv[2]) if len(sys.argv) > 2 else 9; total = EPOCHS * (len(X) // 128)
    for epoch in range(EPOCHS):
        o = r.permutation(len(X))
        for i in range(0, len(X) - 127, 128):
            G = backward(P, X[o[i:i + 128]], Y[o[i:i + 128]], .8, r); step += 1; lr = .003 * .5 * (1 + np.cos(np.pi * step / total))
            for j in range(6): m[j] = .9 * m[j] + .1 * G[j]; v[j] = .999 * v[j] + .001 * G[j] ** 2; P[j] = (P[j] - lr * (m[j] / (1 - .9 ** step)) / (np.sqrt(v[j] / (1 - .999 ** step)) + 1e-8)).astype(np.float32)
        print(epoch, "test", round(float((forward(P, A)[0].argmax(1) == B).mean()), 4), flush=True)
    scale = [float(np.abs(p).max() / 127) for p in P]; Q = [np.round(p / s).astype(np.int8) for p, s in zip(P, scale)]; guess = forward([q * s for q, s in zip(Q, scale)], A)[0].argmax(1)
    print("squeezed", (guess == B).mean()); [print(n, round(float((guess[B == i] == i).mean()), 3), {NAMES[k]: int(c) for k, c in enumerate(np.bincount(guess[B == i], minlength=K)) if c and k != i}) for i, n in enumerate(NAMES)]
    json.dump({"names": NAMES, "scale": [float(f"{s:.5g}") for s in scale], "data": base64.b64encode(b"".join(q.tobytes() for q in Q)).decode(), "check": [[A[i].round(4).tolist(), int(guess[i])] for i in range(24)]}, open(sys.argv[1], "w"))
