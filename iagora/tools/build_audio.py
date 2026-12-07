"""Fonte unica de tempo do episodio.
Gera: src/data/audio.json (cenas, cues, falas, envelopes de labio, palavras), public/audio/mix.wav
(vozes + trilha + SFX, 100% sintetizados localmente), Legendas.srt.  Uso: python3 tools/build_audio.py"""
import json, re, math, subprocess, os
import numpy as np, soundfile as sf
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 44100; FPS = 30
rng = np.random.default_rng(7)

# ---------------- cenas (duracao ajustada as falas reais: take unico da ElevenLabs, ver slice_narrador.py) ----------------
# Versao anterior (Ep.001 V2, vozes Kokoro, roteiro original) fica no historico do git (commit "Fix render corruption").
SCENES = [('s1',6.5),('s2',5.4),('s3',15.0),('s4',9.9),('s5',12.3),('s6',8.2),('s7',8.6),('s8',11.0)]
# ANCHORS[cena] = [(tempo NOVO local, tempo ORIGINAL local)]: dobra o tempo (linear por partes) p/ casar a animacao com a fala.
# A animacao de cada cena e escrita no tempo original (CUES abaixo); o Episode converte novo -> original.
ANCHORS = {
 's1': [(0, 0), (6.5, 6.5)],
 's2': [(0, 0), (2.75, 2.75), (5.4, 4.5)],
 's3': [(0, 0), (4.5, 3.0), (6.3, 4.7), (8.8, 8.3), (15.0, 13.5)],
 's4': [(0, 0), (7.0, 6.5), (8.2, 7.7), (9.9, 10.5)],
 's5': [(0, 0), (2.0, 1.6), (3.0, 2.3), (3.4, 2.7), (7.0, 5.0), (8.8, 6.6), (12.3, 10.0)],
 's6': [(0, 0), (1.0, 0.55), (2.4, 2.2), (5.4, 5.6), (6.6, 7.0), (8.2, 8.6)],
 's7': [(0, 0), (3.3, 3.3), (8.6, 11.0)],
 's8': [(0, 0), (4.7, 4.7), (6.9, 5.9), (11.0, 8.0)],
}
starts = {}; t = 0.0
for k, d in SCENES: starts[k] = t; t += d
TOTAL = t
def to_old(sc, tn):
    A_ = ANCHORS[sc]
    for (n0, o0), (n1, o1) in zip(A_, A_[1:]):
        if tn <= n1 or (n1, o1) == A_[-1]: return o0 + (tn - n0) / (n1 - n0) * (o1 - o0)
def to_new(sc, to):
    A_ = ANCHORS[sc]
    for (n0, o0), (n1, o1) in zip(A_, A_[1:]):
        if to <= o1 or (n1, o1) == A_[-1]: return n0 + (to - o0) / (o1 - o0) * (n1 - n0)
NA = lambda sc, to: starts[sc] + to_new(sc, to)   # tempo absoluto (novo) de um instante do tempo original da cena
# posicao das falas: (id, cena, offset local NOVO em s) -- a fala pode passar do fim da cena
VOICE_AT = [('nao','s1',2.1),('eagora1','s2',1.5),('seu','s2',2.6),
 ('oque','s3',0.3),('antes','s3',4.45),('alem','s3',9.0),
 ('passo1','s4',0.5),('deslig','s4',1.6),('naotente','s4',4.2),
 ('passo2','s5',0.3),('retire','s5',1.7),('passo3','s5',7.9),('deixe','s5',9.1),
 ('nada','s6',0.9),('se','s6',6.8),
 ('ah','s8',0.3),('ufa','s8',1.1),('nunca','s8',2.0),('qual','s8',3.8),('eagora2','s8',6.2),('tagline','s8',7.3)]
# cues de animacao/SFX (cena, offset local ORIGINAL) -> usados por Python (SFX) e TypeScript (animacao)
CUES = {
 's1': dict(slip=1.5, fall=1.9, splash=3.9, dive=4.35),
 's2': dict(pullout=0.0, lookcam=0.9, freeze=2.3, logo=2.75),
 's3': dict(grab=0.1, shake=0.9, risotto=3.0, risotto_end=4.7, look=6.9, macro=8.3, rice_title=10.3),
 's4': dict(title=1.2, click=2.6, off=2.7, reach=4.2, plug=6.5, drop=7.4),
 's5': dict(case=1.6, title=2.3, wipe=2.7, wipe_end=5.0, stand=5.1),
 's6': dict(dryer_on=0.0, stop=0.55, title=2.2, sigh=5.6, xray=7.0),
 's7': dict(walk=0.0, title=3.3, door=4.7, handoff=5.6, inspect=6.4),
 's8': dict(chime=0.2, bump=0.6, catch=1.7, shy=4.7, logo=5.9),
}
abs_cues = {}; cues_local = {}
for sc, d in CUES.items():
    for n, v in d.items(): abs_cues[f'{sc}.{n}'] = round(NA(sc, v), 3); cues_local[f'{sc}.{n}'] = v

lines = json.load(open(f'{ROOT}/public/audio/lines_v3.json'))
HL = {'arroz','desligue','celular','carregador','calor','secador','forno','assistência','técnica','partículas','capinha','risoto','úmido','seco','submerso','conector','ventilado','duvido','nunca','mais'}

def words_timing(text, dur, env_sil):
    toks = text.split()
    wts = []; 
    for w in toks:
        core = re.sub(r'[^\wÀ-ÿ]', '', w)
        pause = 0.0
        if w.endswith(('.', '!', '?')): pause = 4.0
        elif w.endswith(','): pause = 2.5
        if w.endswith('...'): pause = 5.0
        wts.append((len(core) + 1.5, pause))
    total = sum(a + b for a, b in wts)
    out = []; cur = 0.0
    for w, (a, b) in zip(toks, wts):
        s = cur / total * dur; e = (cur + a) / total * dur
        out.append([w, round(s, 3), round(e, 3)]); cur += a + b
    return out

def words_timing_audio(text, y):
    """tempo de cada palavra sobre o tempo realmente falado. Se o numero de trechos falados (separados por pausas) for igual ao de frases
    pontuadas do texto, cada frase fica no seu trecho; senao distribui por todo o tempo falado (pausas puladas)."""
    h = SR // 100; e = np.sqrt(np.convolve(y ** 2, np.ones(h) / h, 'same'))[::h]
    act = e > e.max() * 10 ** (-32 / 20)
    runs = []; s0 = None
    for i, v in enumerate(act):
        if v and s0 is None: s0 = i
        if not v and s0 is not None: runs.append([s0, i]); s0 = None
    if s0 is not None: runs.append([s0, len(act)])
    mr = []
    for a_, b_ in runs:
        if mr and a_ - mr[-1][1] < 15: mr[-1][1] = b_
        else: mr.append([a_, b_])
    toks = text.split(); wts = [len(re.sub(r'[^\wÀ-ÿ]', '', w)) + 1.5 for w in toks]
    phr = [[]]
    for i, w in enumerate(toks):
        phr[-1].append(i)
        if re.search(r'[.!?,…]$', w) and i < len(toks) - 1: phr.append([])
    if len(phr) == len(mr):
        spans = [(r[0] / 100, r[1] / 100) for r in mr]
    else:
        cum = np.concatenate([[0], np.cumsum(act)]) / 100.0
        spans = None
    out = [None] * len(toks)
    if spans:
        for idxs, (t0, t1) in zip(phr, spans):
            tot = sum(wts[i] for i in idxs); cur = 0.0
            for i in idxs:
                out[i] = [toks[i], round(t0 + cur / tot * (t1 - t0), 3), round(t0 + (cur + wts[i]) / tot * (t1 - t0), 3)]; cur += wts[i]
    else:
        T = cum[-1]
        def real(ta): return float(np.searchsorted(cum, ta, 'left') - 1) / 100.0 if ta > 0 else float(np.argmax(act)) / 100.0
        tot = sum(wts); cur = 0.0
        for i, w in enumerate(toks):
            out[i] = [w, round(real(cur / tot * T), 3), round(real((cur + wts[i]) / tot * T), 3)]; cur += wts[i]
    return out

# ---------------- vozes + envelopes ----------------
voice_track = np.zeros(int(TOTAL * SR) + SR * 2)
audio = {'fps': FPS, 'total': TOTAL, 'scenes': [], 'cues': abs_cues, 'cuesLocal': cues_local, 'lines': {}}
for k, d in SCENES: audio['scenes'].append({'id': k, 'start': starts[k], 'dur': d, 'anchors': ANCHORS[k]})
caps = []
for id_, sc, off in VOICE_AT:
    y, sr = sf.read(f'{ROOT}/public/audio/v3/{id_}.wav')
    if sr != SR:
        n = int(len(y) * SR / sr); y = np.interp(np.linspace(0, len(y) - 1, n), np.arange(len(y)), y)
    y_raw = y.copy(); rms = np.sqrt(np.mean(y ** 2)); y = y * (10 ** (-17 / 20) / max(rms, 1e-6)); y = np.clip(y, -0.97, 0.97)
    st = starts[sc] + off; dur = len(y) / SR
    assert st + dur <= TOTAL - 0.2, f'{id_} excede o video'
    i0 = int(st * SR); voice_track[i0:i0 + len(y)] += y
    # envelope por frame (labios)
    hop = SR // FPS; n = int(math.ceil(dur * FPS)) + 1
    e = np.array([np.sqrt(np.mean(y[i * hop:(i + 1) * hop + hop // 2] ** 2)) if i * hop < len(y) else 0 for i in range(n)])
    p = np.percentile(e, 92) + 1e-6; e = np.clip(e / p, 0, 1.2) ** 0.8
    e = np.convolve(e, [0.25, 0.5, 0.25], 'same')
    who = lines[id_]['who']
    words = words_timing_audio(lines[id_]['text'], y_raw)
    audio['lines'][id_] = {'who': who, 'text': lines[id_]['text'], 'start': round(st, 3), 'dur': round(dur, 3),
                           'env': [round(float(v), 2) for v in e], 'words': [[w, round(st + a, 3), round(st + b, 3)] for w, a, b in words]}
    # legendas em blocos
    chunk = []; 
    for w in audio['lines'][id_]['words']:
        chunk.append(w)
        txt = ' '.join(x[0] for x in chunk)
        if w[0].endswith(('.', '!', '?')) or (w[0].endswith(',') and len(chunk) >= 3) or len(chunk) >= 6 or len(txt) > 34:
            caps.append(chunk); chunk = []
    if chunk: caps.append(chunk)
audio['captions'] = [{'start': c[0][1], 'end': c[-1][2], 'words': c} for c in caps]
json.dump(audio, open(f'{ROOT}/src/data/audio.json', 'w'), ensure_ascii=False)

def srt_t(x):
    h = int(x // 3600); m = int(x % 3600 // 60); s = x % 60
    return f'{h:02d}:{m:02d}:{int(s):02d},{int(round((s - int(s)) * 1000)):03d}'
with open(f'{ROOT}/Legendas.srt', 'w', encoding='utf-8') as f:
    for i, c in enumerate(audio['captions'], 1):
        end = max(c['end'] + 0.25, c['start'] + 0.6)
        if i < len(audio['captions']): end = min(end, audio['captions'][i]['start'] - 0.02) if audio['captions'][i]['start'] > c['start'] else end
        f.write(f"{i}\n{srt_t(c['start'])} --> {srt_t(end)}\n{' '.join(w[0] for w in c['words'])}\n\n")

# ---------------- sintese ----------------
def tt(d): return np.arange(int(d * SR)) / SR
def env(n, a=0.005, r=0.1):
    e = np.ones(n); na = max(1, int(a * SR)); nr = max(1, int(r * SR))
    e[:na] = np.linspace(0, 1, na); e[-nr:] *= np.linspace(1, 0, nr) if nr <= n else 1
    return e
def lp(x, fc):
    a = math.exp(-2 * math.pi * fc / SR); y = np.zeros_like(x); s = 0.0
    for i in range(len(x)): s = (1 - a) * x[i] + a * s; y[i] = s
    return y
def lp_fast(x, fc):  # filtro IIR vetorizado por blocos (mesmo resultado, mais rapido)
    from numpy.lib.stride_tricks import sliding_window_view
    k = max(1, int(SR / (2 * math.pi * fc))); ker = np.ones(k) / k
    return np.convolve(x, ker, 'same')
def hp(x, fc): return x - lp_fast(x, fc)
def noise(d): return rng.standard_normal(int(d * SR))
def decay(d, tau): return np.exp(-tt(d) / tau)
def sine(f, d): return np.sin(2 * np.pi * f * tt(d))
def sweep(f0, f1, d, curve=1.0):
    t = tt(d) / d; f = f0 * (f1 / f0) ** (t ** curve); return np.sin(2 * np.pi * np.cumsum(f) / SR)

def sfx_splash(): 
    d = 1.1; n = noise(d); b = lp_fast(n, 3500) * decay(d, 0.18); low = sweep(220, 60, d, 0.5) * decay(d, 0.12) * 0.7
    bub = sum(sweep(rng.uniform(300, 900), rng.uniform(1200, 2200), 0.09) * 0.0 for _ in range(1))
    out = b * 1.4 + low; 
    for k in range(10):
        p = int(rng.uniform(0.05, 0.9) * SR); f0 = rng.uniform(400, 900); bb = sweep(f0, f0 * 2.3, 0.08) * decay(0.08, 0.03) * 0.35
        out[p:p + len(bb)] += bb
    return out
def sfx_plip(f=900):
    d = 0.16; return sweep(f, f * 2.2, d) * decay(d, 0.03) * 0.6
def sfx_whoosh(d=0.6, f0=300, f1=3000):
    n = noise(d); t = tt(d) / d; ff = f0 + (f1 - f0) * np.sin(np.pi * t)
    y = hp(lp_fast(n, 4000), 250) * np.sin(np.pi * t) ** 2; return y * 0.9
def sfx_scratch():
    d = 0.5; n = noise(d); y = hp(lp_fast(n, 5000), 800) * sweep(900, 200, d) * 0.9 * env(len(n), 0.01, 0.1)
    return y * 1.6
def sfx_ding(f=1318):
    d = 0.7; return (sine(f, d) + 0.4 * sine(f * 2.01, d) + 0.2 * sine(f * 3.02, d)) * decay(d, 0.18) * 0.5
def sfx_pop():
    d = 0.2; return sweep(180, 700, d) * decay(d, 0.05) * 0.9 + lp_fast(noise(d), 4000) * decay(d, 0.01) * 0.3
def sfx_click():
    d = 0.06; return hp(noise(d), 1500) * decay(d, 0.008) * 0.8
def sfx_powerdown():
    d = 0.9; return sweep(900, 80, d, 0.6) * decay(d, 0.45) * 0.55
def sfx_chime_up():
    out = np.zeros(int(1.4 * SR))
    for i, f in enumerate([523, 659, 784, 1047]):
        s = (sine(f, 1.0) + 0.3 * sine(2 * f, 1.0)) * decay(1.0, 0.25) * 0.4; p = int(i * 0.09 * SR); out[p:p + len(s)] += s
    return out
def sfx_rattle(d=0.9):
    out = np.zeros(int(d * SR))
    for _ in range(int(d * 90)):
        p = int(rng.uniform(0, d - 0.03) * SR); g = hp(noise(0.03), 2500) * decay(0.03, 0.006) * rng.uniform(0.2, 0.8); out[p:p + len(g)] += g
    return out * 0.6 * np.sin(np.pi * np.linspace(0, 1, len(out))) ** 0.5
def sfx_swish(d=0.35):
    t = tt(d) / d; n = hp(lp_fast(noise(d), 3000), 600); return n * np.sin(np.pi * t) ** 2 * 0.8
def sfx_clatter():
    out = np.zeros(int(1.6 * SR))
    for k in range(7):
        p = int(k * 0.09 * SR * (1 + k * .08)); f = rng.uniform(1500, 3500)
        s = sine(f, 0.12) * decay(0.12, 0.025) * 0.45 / (1 + k * .35); out[p:p + len(s)] += s
        c = hp(noise(0.04), 1200) * decay(0.04, 0.008) * 0.5 / (1 + k * .3); out[p:p + len(c)] += c
    return out
def sfx_hum(d, f=110):
    n = noise(d); y = lp_fast(n, 1800) * 0.5 + sine(f, d) * 0.25 * (1 + 0.3 * sine(7, d)) + sine(2 * f + 3, d) * 0.1
    return y * env(len(y), 0.05, 0.08)
def sfx_winddown(d=0.5):
    t = tt(d); return sweep(150, 40, d) * decay(d, 0.2) * 0.5 + lp_fast(noise(d), 1500) * decay(d, 0.15) * 0.4
def sfx_wah():  # "uóóóm" desanimado
    d = 1.0; f = 330 * np.exp(-0.9 * tt(d)) ; ph = 2 * np.pi * np.cumsum(f) / SR
    y = (np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.3 * np.sin(3 * ph)) * (0.7 + 0.3 * np.sin(2 * np.pi * 5 * tt(d))) * env(len(ph), 0.05, 0.3)
    return lp_fast(y, 1800) * 0.4
def sfx_step(): d = 0.09; return (sine(90, d) * decay(d, 0.03) + lp_fast(noise(d), 800) * decay(d, 0.02) * 0.6) * 0.5
def sfx_bell():
    d = 1.3; return (sine(1568, d) + 0.6 * sine(2350, d) + 0.3 * sine(3136, d)) * decay(d, 0.3) * 0.32
def sfx_clink():
    d = 0.5; return (sine(2400, d) + 0.5 * sine(3700, d)) * decay(d, 0.08) * 0.3
def sfx_gulp():
    d = 0.25; return sweep(300, 120, d) * decay(d, 0.08) * 0.6
def sfx_sting():
    out = np.zeros(int(2.4 * SR))
    for i, (f, dl) in enumerate([(392, 0), (523, .09), (659, .18), (784, .27), (1047, .42)]):
        s = (sine(f, 1.6) + 0.5 * sine(f * 2, 1.6) + 0.25 * sine(f * 3.01, 1.6)) * decay(1.6, 0.4) * 0.38; p = int(dl * SR); out[p:p + len(s)] += s
    out[:int(.5 * SR)] += sfx_whoosh(0.5, 200, 5000)[:int(.5 * SR)] * 0.5
    return out
def sfx_boing():
    d = 0.5; f = 200 + 150 * np.sin(2 * np.pi * 9 * tt(d)) * np.exp(-3 * tt(d)); ph = 2 * np.pi * np.cumsum(f) / SR; return np.sin(ph) * decay(d, 0.2) * 0.45
def sfx_beep(n=3):
    out = np.zeros(int(n * 0.2 * SR) + 4000)
    for i in range(n):
        s = sine(1800, 0.08) * env(int(.08 * SR), 0.005, 0.02) * 0.25; p = int(i * 0.2 * SR); out[p:p + len(s)] += s
    return out
def sfx_airflow(d): 
    n = noise(d); t = tt(d); return lp_fast(n, 2500) * 0.35 * (0.8 + 0.2 * np.sin(2 * np.pi * 0.9 * t)) * env(len(n), 0.5, 0.6)
def sfx_slowmo(d):
    t = tt(d); return (sweep(90, 45, d) * 0.25 + lp_fast(noise(d), 600) * 0.25) * env(len(t), 0.2, 0.3)
def sfx_squeak(): d = 0.18; return sweep(1400, 2600, d) * decay(d, 0.08) * 0.3
def sfx_drip(): return sfx_plip(1100) * 0.7
def sfx_sweat(): return sweep(1800, 600, 0.3) * decay(0.3, 0.1) * 0.25

sfx_track = np.zeros_like(voice_track)
def put(trk, snd, t, g=1.0):
    i = int(t * SR); 
    if i < 0 or i >= len(trk): return
    e = min(len(trk), i + len(snd)); trk[i:e] += snd[:e - i] * g
C = lambda n: abs_cues[n]
S = starts
put(sfx_track, sfx_squeak(), C('s1.slip')); put(sfx_track, sfx_slowmo(2.0), C('s1.fall'), 0.8)
put(sfx_track, sfx_splash(), C('s1.splash'), 1.0); put(sfx_track, sfx_plip(500), C('s1.splash') + 0.5, 0.6)
put(sfx_track, sfx_splash(), C('s1.dive'), 0.45)
put(sfx_track, sfx_splash(), C('s2.pullout') + 0.05, 0.5)
for k, dt in enumerate([0.7, 1.05, 1.35, 1.8]): put(sfx_track, sfx_drip(), NA('s2', dt), 0.8)
put(sfx_track, sfx_scratch(), C('s2.freeze')); put(sfx_track, sfx_boing(), C('s2.freeze') + 0.25, 0.7)
put(sfx_track, sfx_sting(), C('s2.logo'), 0.95)
put(sfx_track, sfx_pop(), C('s3.grab')); put(sfx_track, sfx_rattle(0.9), C('s3.shake'), 0.8)
put(sfx_track, sfx_pop(), C('s3.risotto'), 1.0); put(sfx_track, sfx_boing(), C('s3.risotto') + 0.1, 0.4); put(sfx_track, sfx_pop(), C('s3.risotto_end'), 0.8)
put(sfx_track, sfx_whoosh(0.8, 200, 2500), C('s3.macro') - 0.2, 0.8)
put(sfx_track, sfx_rattle(1.4), NA('s3', 9.0), 0.7); put(sfx_track, sfx_beep(3), C('s3.rice_title') + 0.1, 0.8); put(sfx_track, sfx_ding(660), C('s3.rice_title'), 1.0)
put(sfx_track, sfx_ding(1318), C('s4.title')); put(sfx_track, sfx_click(), C('s4.click'), 1.0); put(sfx_track, sfx_powerdown(), C('s4.off'), 0.9)
put(sfx_track, sfx_click(), C('s4.plug'), 1.0); put(sfx_track, sfx_beep(2), C('s4.plug') + 0.15, 0.7); put(sfx_track, sfx_clatter(), C('s4.drop')); put(sfx_track, sfx_boing(), C('s4.drop') + 0.05, 0.5)
put(sfx_track, sfx_pop(), C('s5.case')); put(sfx_track, sfx_ding(1318), C('s5.title'))
for k in range(5): put(sfx_track, sfx_swish(0.4), C('s5.wipe') + k * 0.46, 0.8)
put(sfx_track, sfx_airflow(4.0), C('s5.stand'), 0.9)
put(sfx_track, sfx_hum(C('s6.stop') - C('s6.dryer_on'), 120), C('s6.dryer_on'), 0.9); put(sfx_track, sfx_winddown(0.6), C('s6.stop'), 1.0)
put(sfx_track, sfx_ding(1318), C('s6.title')); put(sfx_track, sfx_wah(), C('s6.sigh'), 0.9)
put(sfx_track, sfx_whoosh(0.7, 200, 2000), C('s6.xray') - 0.1, 0.8); put(sfx_track, sfx_hum(4.5, 60), C('s6.xray'), 0.35)
for k, dt in enumerate([7.6, 8.4, 9.1, 9.9, 10.6]): put(sfx_track, sfx_drip(), NA('s6', dt), 0.8)
for k in range(10): put(sfx_track, sfx_step(), NA('s7', 0.2 + k * 0.42), 0.7 if k % 2 else 0.9)
put(sfx_track, sfx_ding(1318), C('s7.title')); put(sfx_track, sfx_bell(), C('s7.door'), 0.9); put(sfx_track, sfx_pop(), C('s7.handoff'), 0.6); put(sfx_track, sfx_beep(4), C('s7.inspect') + 0.1, 0.7)
put(sfx_track, sfx_chime_up(), C('s8.chime'), 0.9)
put(sfx_track, sfx_clink(), C('s8.bump') + 0.1, 1.0); put(sfx_track, sfx_clink(), C('s8.bump') + 0.55, 0.8); put(sfx_track, sfx_clink(), C('s8.catch') - 0.15, 0.7)
put(sfx_track, sfx_gulp(), C('s8.shy') + 0.2); put(sfx_track, sfx_sweat(), C('s8.shy') + 0.5, 0.8)
put(sfx_track, sfx_sting(), C('s8.logo'), 0.95)
for sc in ['s3', 's4', 's5', 's6', 's7']: put(sfx_track, sfx_whoosh(0.35, 400, 2500), S[sc] - 0.12, 0.55)  # transicoes

# ---------------- trilha discreta (lofi comico, 96 bpm) ----------------
bpm = 96; beat = 60 / bpm; music = np.zeros_like(voice_track)
chords = [[57, 60, 64, 67], [50, 53, 57, 60], [55, 59, 62, 65], [48, 52, 55, 59]]  # Am7 Dm7 G7 Cmaj7
mf = lambda m: 440 * 2 ** ((m - 69) / 12)
def rhodes(m, d):
    f = mf(m); t = tt(d); return (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-6 * t) + 0.1 * np.sin(2 * np.pi * 3 * f * t)) * np.exp(-2.2 * t)
def kick(): d = 0.25; return sweep(120, 45, d) * decay(d, 0.09)
def hat(): d = 0.05; return hp(noise(d), 6000) * decay(d, 0.012) * 0.5
def snare(): d = 0.18; return (hp(noise(d), 1200) * decay(d, 0.05) * 0.6 + sine(190, d) * decay(d, 0.04) * 0.3)
def pluck(m, d=0.3): f = mf(m); t = tt(d); return np.sin(2 * np.pi * f * t) * np.exp(-9 * t) * 0.5
mel = [[0, 4, 7, 4, 9, 7, 4, 0], [2, 5, 9, 5, 7, 5, 2, 0], [7, 11, 14, 11, 12, 11, 7, 5], [0, 4, 7, 11, 12, 7, 4, 0]]
bar = beat * 4; nb = int(TOTAL / bar) + 2
for b in range(nb):
    ch = chords[b % 4]; t0 = b * bar
    for m in ch: put(music, rhodes(m + 12, bar * 0.95), t0, 0.22)
    put(music, sine(mf(ch[0] - 12), bar * 0.9) * np.exp(-1.2 * tt(bar * 0.9)) * 0.9, t0, 0.5)
    put(music, sine(mf(ch[0] - 12), beat * 1.5) * np.exp(-3 * tt(beat * 1.5)), t0 + 2.5 * beat, 0.4)
    for k in range(4): put(music, kick(), t0 + k * beat, 0.5 if k in (0, 2) else 0.0)
    put(music, snare(), t0 + beat, 0.35); put(music, snare(), t0 + 3 * beat, 0.35)
    for k in range(8): put(music, hat(), t0 + k * beat / 2 + (0.02 if k % 2 else 0), 0.4 if k % 2 else 0.25)
    for k, m in enumerate(mel[b % 4]): 
        if (b // 2) % 2 == 1 or b % 4 == 3: put(music, pluck(ch[0] + 12 + m), t0 + k * beat / 2, 0.22)
music = lp_fast(music, 4500)
# ducking pelas vozes
venv = np.abs(voice_track); k = SR // 20; venv = np.convolve(venv, np.ones(k) / k, 'same'); duck = 1 - 0.7 * np.clip(venv / 0.12, 0, 1)
duck = np.convolve(duck, np.ones(k * 2) / (k * 2), 'same')
music *= duck * 0.55
music *= env(len(music), 1.0, 2.0)
mix = voice_track * 1.0 + sfx_track * 0.75 + music
n = int(TOTAL * SR); mix = mix[:n]
mix = np.tanh(mix * 0.9) / np.tanh(0.9); mix = mix / max(1e-6, np.max(np.abs(mix))) * 0.89
sf.write(f'{ROOT}/public/audio/mix.wav', np.stack([mix, mix], 1), SR, subtype='PCM_16')
print('total', TOTAL, 's | mix ok | cues', len(abs_cues), '| captions', len(caps))
