"""Áudio da vinheta IAgora? (sintetizado, sem serviços externos): whoosh -> impacto -> plips das letras -> '?' -> sting -> brilho final.
Uso: python3 tools/build_vinheta_audio.py  -> public/audio/vinheta2_sfx.wav (44.1 kHz estéreo, 5.5 s)"""
import numpy as np, wave
SR = 44100; DUR = 6.0; rng = np.random.default_rng(7)
N = int(SR * DUR); L = np.zeros(N); R = np.zeros(N)
tt = lambda d: np.arange(int(d * SR)) / SR
def put(x, t, g=1.0, pan=0.0):
    i = int(t * SR); n = min(len(x), N - i)
    if n <= 0: return
    L[i:i+n] += x[:n] * g * (1 - max(0, pan)); R[i:i+n] += x[:n] * g * (1 + min(0, pan))
def lpf(x, fc):
    a = np.exp(-2 * np.pi * fc / SR); y = np.zeros_like(x); s = 0.0
    for k in range(len(x)): s = (1 - a) * x[k] + a * s; y[k] = s
    return y
def tone(f, d, tau): return np.sin(2 * np.pi * f * tt(d)) * np.exp(-tt(d) / tau)
def whoosh(d, f0, f1):
    t = tt(d); n = rng.standard_normal(len(t)); f = np.linspace(f0, f1, len(t))
    ph = 2 * np.pi * np.cumsum(f) / SR
    return (lpf(n, 2500) * 0.5 + np.sin(ph) * 0.25) * np.sin(np.pi * t / d) ** 2
def thud(): d = 0.5; t = tt(d); return (np.sin(2 * np.pi * (55 + 90 * np.exp(-t / 0.05)) * t) * np.exp(-t / 0.16) + lpf(rng.standard_normal(len(t)), 900) * np.exp(-t / 0.04) * 0.6)
def pluck(f): return (tone(f, 0.35, 0.09) + 0.4 * tone(f * 2, 0.35, 0.05)) * 0.35
def bell(f, d=1.6): return (tone(f, d, 0.55) + 0.5 * tone(f * 2.76, d, 0.3) + 0.3 * tone(f * 5.4, d, 0.12)) * 0.28
def sparkle(d=0.8):
    t = tt(d); x = np.zeros(len(t))
    for k in range(7): x += tone(1800 + rng.random() * 3500, d, 0.1) * 0.6 * (t > k * 0.07)
    return x * 0.12
put(whoosh(0.5, 200, 2600), 0.0, 0.8)
put(thud(), 0.4, 1.0)
for i, f in enumerate([523, 587, 659, 698, 784, 880]): put(pluck(f), 0.85 + i * 0.07, 0.8, pan=(i - 2.5) / 6)
put(whoosh(0.4, 3000, 400), 1.2, 0.5)
put(thud(), 1.55, 0.7); put(bell(1318), 1.55, 0.9); put(bell(1976, 1.4), 1.6, 0.4)
put(sparkle(), 1.6, 1.0, pan=0.3)
put(pluck(784), 2.0, 0.5); put(pluck(880), 2.87, 0.5); put(pluck(988), 3.75, 0.7); put(bell(1568, 1.2), 3.75, 0.5)
# pad discreto ao fundo
pad = sum(np.sin(2 * np.pi * f * tt(DUR)) for f in (130.8, 196.0, 261.6)) * 0.04 * np.minimum(1, tt(DUR) / 1.0) * np.minimum(1, (DUR - tt(DUR)) / 0.8)
L += pad; R += pad
m = max(np.abs(L).max(), np.abs(R).max()); g = 0.89 / m
st = np.stack([L * g, R * g], 1); st = np.clip(st, -1, 1)
with wave.open('public/audio/vinheta2_sfx.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype('<i2').tobytes())
print('ok', DUR)
