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
