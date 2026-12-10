"""Sintese procedural (numpy) compartilhada: SFX, ambientes e trilha. 100% local e gratuita."""
import math, numpy as np
SR = 44100
rng = np.random.default_rng(11)
def tt(d): return np.arange(int(d * SR)) / SR
def env(n, a=0.005, r=0.1):
    e = np.ones(n); na = max(1, int(a * SR)); nr = max(1, int(r * SR))
    e[:na] = np.linspace(0, 1, na)
    if nr <= n: e[-nr:] *= np.linspace(1, 0, nr)
    return e
def lp(x, fc):
    k = max(1, int(SR / (2 * math.pi * fc))); return np.convolve(x, np.ones(k) / k, 'same')
def hp(x, fc): return x - lp(x, fc)
def noise(d): return rng.standard_normal(int(d * SR))
def decay(d, tau): return np.exp(-tt(d) / tau)
def sine(f, d): return np.sin(2 * np.pi * f * tt(d))
def sweep(f0, f1, d, curve=1.0):
    t = tt(d) / d; f = f0 * (f1 / f0) ** (t ** curve); return np.sin(2 * np.pi * np.cumsum(f) / SR)
def put(trk, snd, t, g=1.0):
    i = int(t * SR)
    if i < 0 or i >= len(trk): return
    e = min(len(trk), i + len(snd)); trk[i:e] += snd[:e - i] * g
def alarm(n=4):  # despertador: bipes agudos
    out = np.zeros(int(n * 0.5 * SR) + SR // 2)
    for i in range(n):
        for k in range(3):
            s = (sine(2400, 0.07) + 0.3 * sine(4800, 0.07)) * env(int(0.07 * SR), 0.004, 0.02) * 0.45; put(out, s, i * 0.5 + k * 0.11)
    return out
def step(hard=1.0):
    d = 0.1; return (sine(80, d) * decay(d, 0.03) + lp(noise(d), 1200) * decay(d, 0.025) * 0.7 * hard) * 0.5
def whoosh(d=0.6, f=3000):
    n = noise(d); t = tt(d) / d; return hp(lp(n, f), 250) * np.sin(np.pi * t) ** 2 * 0.8
def rustle(d=0.8):
    n = hp(lp(noise(d), 5000), 1500) * (0.5 + 0.5 * np.abs(sine(7, d))) ; return n * env(len(n), 0.1, 0.3) * 0.5
def brush(d=1.4):  # escovacao
    n = hp(lp(noise(d), 6000), 2500) * (0.5 + 0.5 * np.sign(sine(6.5, d))) ; return n * env(len(n), 0.05, 0.1) * 0.35
def click(): d = 0.05; return hp(noise(d), 1500) * decay(d, 0.008) * 0.7
def knock(): d = 0.18; return (sine(150, d) * decay(d, 0.05) + lp(noise(d), 700) * decay(d, 0.02) * 0.8) * 0.8
def thump(): d = 1.2; t = tt(d); return (np.sin(2 * np.pi * (48 + 60 * np.exp(-t / 0.08)) * t) * np.exp(-t / 0.45) + lp(noise(d), 500) * np.exp(-t / 0.12) * 0.7) * 0.9
def metal_clang(): d = 1.6; return (sine(520, d) * 0.6 + sine(1180, d) * 0.4 + sine(1890, d) * 0.25) * decay(d, 0.4) * 0.35 + hp(noise(d), 3000) * decay(d, 0.05) * 0.3
def static(d): return hp(noise(d), 400) * 0.5
def hum(d, f=60): return (sine(f, d) * 0.5 + sine(f * 2, d) * 0.25 + lp(noise(d), 400) * 0.15)
def wind(d):
    n = lp(noise(d), 700); t = tt(d); return n * (0.5 + 0.5 * np.sin(2 * np.pi * 0.13 * t + 1)) * 0.8
def beep(f, d=0.12): return sine(f, d) * env(int(d * SR), 0.005, 0.03) * 0.3
def heartbeat():
    d = 0.5; a = sine(55, 0.18) * decay(0.18, 0.06); b = sine(48, 0.18) * decay(0.18, 0.06) * 0.7; o = np.zeros(int(d * SR)); put(o, a, 0); put(o, b, 0.22); return o
def drone(d, f0=55.0, lvl=1.0):
    t = tt(d); x = sum(np.sin(2 * np.pi * f * t + p) * a for f, a, p in [(f0, 1.0, 0), (f0 * 1.5 * 1.002, 0.6, 1.3), (f0 * 2.0 * 0.997, 0.5, 0.4), (f0 * 2.12, 0.25, 2.2), (f0 * 4.03, 0.12, 0.7)])
    return x * (0.7 + 0.3 * np.sin(2 * np.pi * 0.11 * t)) * 0.25 * lvl
def shimmer(d):
    t = tt(d); return sum(np.sin(2 * np.pi * f * t) * (0.5 + 0.5 * np.sin(2 * np.pi * r * t + p)) for f, r, p in [(1760, 0.2, 0), (2093, 0.13, 1), (2349, 0.17, 2)]) * 0.025
# ---- EP.002 ----
def breath(d=1.4):  # respiracao nervosa: inspira/expira
    t = tt(d); x = lp(noise(d), 1800) * 0.5; e = np.sin(np.pi * np.clip(t / (d * 0.45), 0, 1)) ** 2 * (t < d * 0.45) + 0.8 * np.sin(np.pi * np.clip((t - d * 0.5) / (d * 0.5), 0, 1)) ** 2 * (t >= d * 0.5); return x * e * 0.7
def creak(d=0.9):  # rangido de porta: glissando com vibrato + atrito
    t = tt(d); f = 180 + 260 * (t / d) ** 1.5 + 18 * np.sin(2 * np.pi * 11 * t); ph = 2 * np.pi * np.cumsum(f) / SR
    x = (np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.35 * np.sin(3 * ph)) * 0.25 + lp(noise(d), 2500) * 0.1; return x * env(len(t), 0.08, 0.3) * (0.6 + 0.4 * np.sin(2 * np.pi * 7 * t + 1) ** 2)
def flicker(d=2.0):  # lampada defeituosa: zumbido 100 Hz com cortes e estalos
    t = tt(d); g = (np.sin(2 * np.pi * 9 * t) + np.sin(2 * np.pi * 23 * t + 1) > -0.3).astype(float); g = lp(g, 400)
    x = (np.sin(2 * np.pi * 100 * t) * 0.35 + np.sin(2 * np.pi * 200 * t) * 0.2 + hp(noise(d), 2000) * 0.15) * g
    for i in np.where(np.abs(np.diff(g)) > 0.5)[0][:30]: x[i:i + 300] += hp(noise(300 / SR), 1500)[:len(x[i:i + 300])] * 0.5
    return x * 0.8
def handle():  # macaneta girando: cliques metalicos
    d = 0.5; o = np.zeros(int(d * SR)); put(o, click() * 1.2, 0.0); put(o, metal_clang()[:int(0.3 * SR)] * 0.25, 0.02); put(o, click(), 0.22); put(o, lp(noise(0.3), 3000) * decay(0.3, 0.1) * 0.2, 0.05); return o
