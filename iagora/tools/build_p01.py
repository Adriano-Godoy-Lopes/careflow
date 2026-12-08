"""Audio-first da serie 'IAgo: Sozinho no Mundo' - Parte 01.
Entrada: assets/audio/p01_audio_oficial.mp3 (take unico oficial, NAO regenerado) + p01_segments.json (trechos por pausa) + textos conferidos por ASR local.
Saida: src/data/p01_audio.json (cenas, cues, falas, envelopes de labio, palavras, legendas), public/audio/p01/mix.wav, Legendas_P01.srt, manifesto.
Uso: python3 tools/build_p01.py"""
import json, os, re, math, subprocess
import numpy as np, soundfile as sf
import synth as S
from synth import SR, tt, put
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); FPS = 30
L = 0.25  # respiro inicial (alarme) antes da primeira fala
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{ROOT}/assets/audio/p01_audio_oficial.mp3', '-ar', str(SR), '-ac', '1', '/tmp/_p01.wav'], check=True)
y, _ = sf.read('/tmp/_p01.wav'); DUR_AUDIO = len(y) / SR
TAIL = 2.2; TOTAL = round(L + DUR_AUDIO + TAIL, 3)
seg = json.load(open(f'{ROOT}/assets/audio/p01_segments.json'))
# (id, quem, texto, 1o trecho, ultimo trecho)  -- texto conferido por reconhecimento local (ver relatorio)
LINES = [
 ('L01','narr','Você acorda em um dia normal.',0,0), ('L02','narr','Mas percebe uma coisa estranha.',1,1),
 ('L03','iago','Hmm...',2,2), ('L04','iago','Já tá de manhã?',3,3),
 ('L05','narr','Nenhuma mensagem, nenhum barulho, nenhuma pessoa na rua.',4,4),
 ('L06','iago','Oi?',5,5), ('L07','iago','Cadê todo mundo?',6,6), ('L08','iago','Ei?',7,7), ('L09','iago','Alô?',8,8), ('L10','iago','Tem alguém aí?',9,9),
 ('L11','narr','O mercado está aberto, os carros estão parados, mas simplesmente não existe ninguém.',10,10),
 ('L12','iago','Isso tá muito estranho.',11,11),
 ('L13','narr','Em poucas horas, IAgo percebe a verdade mais assustadora da vida dele.',12,12),
 ('L14','narr','Toda a humanidade desapareceu.',13,13),
 ('L15','iago','Não!',14,14), ('L16','iago','Não é possível!',15,15), ('L17','iago','Eu sou o último humano da Terra?',16,16),
 ('L18','narr','Mas quando ele acha que está completamente sozinho, ele ouve um barulho vindo de dentro de um prédio.',17,17),
 ('L19','iago','Peraí!',19,19), ('L20','iago','Tem alguém lá dentro?',20,20),
 ('L21','iago','Eu entro para investigar ou procuro um lugar seguro.',21,21), ('L22','iago','E agora?',22,22),
 ('L23','narr','E agora, entrar no prédio ou procurar abrigo, você decide, comente sua escolha, o destino de IAgo está nas suas mãos.',23,23)]
# cenas (inicio, duracao) em s de video: sequencia visual adaptada a narracao
SCENES = [('p1', 0.0), ('p2', 6.3), ('p3', 7.7), ('p4', 10.0), ('p5', 12.2), ('p6', 15.0), ('p7', 17.2), ('p8', 21.7), ('p9', 27.9), ('p10', 31.7), ('p11', 43.0)]
sc = []
for i, (k, st) in enumerate(SCENES):
    en = SCENES[i + 1][1] if i + 1 < len(SCENES) else TOTAL
    sc.append({'id': k, 'start': st, 'dur': round(en - st, 3)})
# cues absolutos (s de video) para SFX e animacao
CUES = {'alarm_end': 1.6, 'sit': 3.6, 'thump': round(L + 36.52, 3), 'flicker': round(L + 36.5, 3), 'tv_on': 21.7 + 3.6, 'sun_low': 28.0}
audio = {'fps': FPS, 'total': TOTAL, 'scenes': sc, 'cues': CUES, 'lines': {}, 'L': L}
# ---- envelopes e palavras ----
def words_timing(text, yy):
    h = SR // 100; e = np.sqrt(np.convolve(yy ** 2, np.ones(h) / h, 'same'))[::h]; act = e > e.max() * 10 ** (-32 / 20)
    cum = np.concatenate([[0], np.cumsum(act)]) / 100.0; T = cum[-1]
    toks = text.split(); wts = [len(re.sub(r'[^\wÀ-ÿ]', '', w)) + 1.5 for w in toks]; tot = sum(wts); out = []; cur = 0.0
    real = lambda ta: float(np.searchsorted(cum, ta, 'left') - 1) / 100.0 if ta > 0 else float(np.argmax(act)) / 100.0
    for w, a in zip(toks, wts):
        out.append([w, real(cur / tot * T), real((cur + a) / tot * T)]); cur += a
    return out
caps = []
for id_, who, text, i0, i1 in LINES:
    a, b = seg[i0][0], seg[i1][1]; pa = 0.06; pb = 0.08
    a0 = max(0, a - pa); b0 = min(DUR_AUDIO, b + pb); clip = y[int(a0 * SR):int(b0 * SR)]; st = a0 + L; dur = b0 - a0
    hop = SR // FPS; n = int(math.ceil(dur * FPS)) + 1
    e = np.array([np.sqrt(np.mean(clip[i * hop:(i + 1) * hop + hop // 2] ** 2)) if i * hop < len(clip) else 0 for i in range(n)])
    p = np.percentile(e, 92) + 1e-6; e = np.clip(e / p, 0, 1.2) ** 0.8; e = np.convolve(e, [0.25, 0.5, 0.25], 'same')
    words = [[w, round(st + s0, 3), round(st + s1, 3)] for w, s0, s1 in words_timing(text, clip)]
    audio['lines'][id_] = {'who': who, 'text': text, 'start': round(st, 3), 'dur': round(dur, 3), 'env': [round(float(v), 2) for v in e], 'words': words}
    chunk = []
    for w in words:
        chunk.append(w); txt = ' '.join(x[0] for x in chunk)
        if w[0].endswith(('.', '!', '?')) or (w[0].endswith(',') and len(chunk) >= 3) or len(chunk) >= 6 or len(txt) > 30: caps.append(chunk); chunk = []
    if chunk: caps.append(chunk)
audio['captions'] = [{'start': c[0][1], 'end': c[-1][2], 'words': c} for c in caps]
json.dump(audio, open(f'{ROOT}/src/data/p01_audio.json', 'w'), ensure_ascii=False)
def srt_t(x): h = int(x // 3600); m = int(x % 3600 // 60); s = x % 60; return f'{h:02d}:{m:02d}:{int(s):02d},{int(round((s - int(s)) * 1000)):03d}'
with open(f'{ROOT}/Legendas_P01.srt', 'w', encoding='utf-8') as f:
    for i, c in enumerate(audio['captions'], 1):
        end = max(c['end'] + 0.25, c['start'] + 0.6)
        if i < len(audio['captions']): end = min(end, audio['captions'][i]['start'] - 0.02)
        f.write(f"{i}\n{srt_t(c['start'])} --> {srt_t(end)}\n{' '.join(w[0] for w in c['words'])}\n\n")
with open(f'{ROOT}/Manifesto_P01.md', 'w', encoding='utf-8') as f:
    f.write('# Manifesto de áudio — IAgo: Sozinho no Mundo, Parte 01\n\nFonte: `assets/audio/p01_audio_oficial.mp3` (take único, 49,24 s, não regenerado). Offset no vídeo: +%.2f s.\n\n| ID | Locutor* | Início (s) | Fim (s) | Texto |\n|---|---|---|---|---|\n' % L)
    for k, v in audio['lines'].items(): f.write(f"| {k} | {'IAgo' if v['who']=='iago' else 'Narrador'} | {v['start']:.2f} | {v['start']+v['dur']:.2f} | {v['text']} |\n")
    f.write('\n*Locutor inferido pelo tom de voz/conteúdo (arquivo único). Trecho 36,7–36,8 s (inalação/ruído, sem palavra) não legendado.\n')
# ---- mix ----
N = int((TOTAL + 1) * SR); voice = np.zeros(N); sfx = np.zeros(N); amb = np.zeros(N); mus = np.zeros(N)
g = 10 ** (-16 / 20) / max(np.sqrt(np.mean(y ** 2)), 1e-6); put(voice, np.clip(y * g, -0.97, 0.97), L)
# SFX
put(sfx, S.alarm(4), 0.0, 0.8); put(sfx, S.click(), 1.55, 0.8); put(sfx, S.rustle(0.9), 1.7, 0.7); put(sfx, S.rustle(1.0), 3.5, 0.6)
put(sfx, S.beep(1500), 6.9, 0.5)  # celular sem mensagens
put(sfx, S.brush(1.6), 10.1, 0.9); put(sfx, S.brush(0.9), 11.2, 0.7)
for k in range(3): put(sfx, S.beep(880, 0.35), 12.5 + k * 0.9, 0.5)  # chamadas
for k in range(8): put(sfx, S.step(1.0), 15.2 + k * 0.55, 0.55)
put(sfx, S.click(), 17.4, 0.6)
for k in range(7): put(sfx, S.step(0.7), 17.8 + k * 0.5, 0.4)
put(sfx, S.knock(), 22.4, 0.9); put(sfx, S.knock(), 22.75, 0.9); put(sfx, S.knock(), 23.1, 0.9)
put(sfx, S.whoosh(0.5), 25.7, 0.7); put(sfx, S.static(2.4), 25.9, 0.5)
put(sfx, S.whoosh(0.7), 27.7, 0.5)
put(sfx, S.thump(), CUES['thump'], 1.0); put(sfx, S.metal_clang(), CUES['thump'] + 0.05, 0.5)
for k in range(5): put(sfx, S.step(0.8), 39.5 + k * 0.6, 0.35)
put(sfx, S.thump(), 44.0, 0.45)
# ambiente (silencio ambiental): quase nada em casa; vento nas externas; zumbido de lampadas no mercado/delegacia
put(amb, S.hum(3.0, 50), 0.0, 0.05); put(amb, S.wind(8.0), 10.5, 0.10); put(amb, S.wind(7.0), 15.0, 0.30)
put(amb, S.hum(5.0, 120), 17.2, 0.06); put(amb, S.hum(6.5, 100), 21.7, 0.05); put(amb, S.wind(25.0), 27.9, 0.30); put(amb, S.wind(8.0), 43.0, 0.35)
# trilha de suspense discreta: drone que cresce + batimento + brilho agudo
put(mus, S.drone(TOTAL - 8.0, 55.0, 0.6) * np.linspace(0.2, 1.0, int((TOTAL - 8.0) * SR)), 6.0, 0.5)
put(mus, S.shimmer(TOTAL - 27.0), 27.0, 0.6)
for k in range(int((TOTAL - 31.5) / 0.9)): put(mus, S.heartbeat(), 31.5 + k * 0.9, 0.45 * min(1, (k + 1) / 12))
put(mus, S.drone(10.0, 41.0, 0.9), 41.7, 0.55)
# ducking
venv = np.abs(voice); k = SR // 20; venv = np.convolve(venv, np.ones(k) / k, 'same'); duck = 1 - 0.65 * np.clip(venv / 0.1, 0, 1); duck = np.convolve(duck, np.ones(k * 2) / (k * 2), 'same')
mus *= duck; amb *= (0.4 + 0.6 * duck); sfx *= (0.55 + 0.45 * duck)
mix = voice + sfx * 0.8 + amb + mus * 0.8
fade = np.ones(N); nf = int(1.4 * SR); end = int(TOTAL * SR); fade[end - nf:end] = np.linspace(1, 0, nf); fade[end:] = 0; mix *= fade
mix = mix[:int(TOTAL * SR)]; mix = np.tanh(mix * 0.9) / np.tanh(0.9); mix = mix / max(1e-6, np.max(np.abs(mix))) * 0.89
sf.write(f'{ROOT}/public/audio/p01/mix.wav', np.stack([mix, mix], 1), SR, subtype='PCM_16')
print('total', TOTAL, 'captions', len(caps))
