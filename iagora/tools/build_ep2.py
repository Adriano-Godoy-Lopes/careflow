"""Audio-first do EP.002 (O Ultimo Humano - Alguem sabe meu nome).
Entrada: ep002/audio/voices/{iago,narrador,misterio}/*.mp3 (gerados no ElevenLabs, eleven_v4, NAO regerados) + vinheta oficial (public/audio/vinheta2.wav).
Saida: src/data/ep2_audio.json, public/audio/ep2/mix.wav, ep002/subtitles/Legendas_EP002.srt, ep002/production_manifest.json (duracoes reais).
Uso (a partir de iagora/): python3 tools/build_ep2.py"""
import json, os, re, math, subprocess, sys
import numpy as np, soundfile as sf
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import synth as S
from synth import SR, tt, put
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); FPS = 30; EP = f'{ROOT}/ep002'
# id, quem, arquivo, texto legendado (sem Audio Tags), inicio da FALA no video (s), efeito radio?
LINES = [
 ('MISTERIO_01', 'misterio', 'IAgo... não olhe pra trás.', 0.05, True),
 ('IAGO_01', 'iago', 'Como você sabe meu nome?!', 2.55, False),
 ('NARRADOR_01', 'narrador', 'Vocês decidiram que IAgo deveria entrar. E foi exatamente o que ele fez.', 5.0, False),
 ('NARRADOR_02', 'narrador', 'Tudo parecia normal. Exceto por um detalhe... as pessoas simplesmente haviam desaparecido.', 16.5, False),
 ('IAGO_02', 'iago', 'Tem alguém aqui?', 23.6, False),
 ('IAGO_03', 'iago', 'Quem é você?! Cadê todo mundo?!', 28.3, False),
 ('MISTERIO_02', 'misterio', 'Escute com atenção. Você está correndo perigo.', 30.9, True),
 ('MISTERIO_03', 'misterio', 'Suba até o terceiro andar. Lá você vai encontrar respostas.', 35.8, True),
 ('IAGO_04', 'iago', 'Respostas sobre o quê?', 39.7, False),
 ('MISTERIO_04', 'misterio', 'Sobre por que você foi o único que ficou.', 41.9, True),
 ('IAGO_05', 'iago', 'Alô?! Você ainda tá aí?!', 47.5, False),
 ('NARRADOR_03', 'narrador', 'Talvez IAgo não fosse a única coisa naquele prédio.', 52.0, False),
 ('IAGO_06', 'iago', 'Isso não pode ser uma pessoa...', 55.4, False),
 ('IAGO_07', 'iago', 'Se eu subir, posso descobrir a verdade. Mas se eu ficar... E agora?!', 59.2, False),
 ('NARRADOR_04', 'narrador', 'Subir ao terceiro andar ou pegar o rádio e fugir?', 64.8, False),
 ('NARRADOR_05', 'narrador', 'Comente A ou B. O destino de IAgo está nas suas mãos.', 68.1, False)]
HL = {'MISTERIO_01': ['não', 'olhe', 'pra', 'trás'], 'IAGO_01': ['Como', 'você', 'sabe', 'meu', 'nome?!'], 'MISTERIO_03': ['terceiro', 'andar.'], 'MISTERIO_04': ['único', 'que', 'ficou.'], 'NARRADOR_05': ['A', 'B.']}
# cenas: id, inicio. e3 = vinheta oficial (6,0 s)
SCENES = [('e1', 0.0), ('e2', 4.3), ('e3', 10.2), ('e4', 16.2), ('e5', 25.6), ('e6', 35.6), ('e7', 47.2), ('e8', 59.0)]
END = 74.0
CUES = {'impact': 4.0, 'cut1': 4.3, 'vignette': 10.2, 'interf': 25.4, 'flash': 27.4, 'look_back': 34.2, 'lights_fail': 35.6, 'cut_tx': 44.9,
        'knock1': 50.3, 'knock2': 50.8, 'knock3': 51.3, 'handle1': 51.6, 'reveal': 57.3, 'vote': 65.0, 'handle2': 72.2, 'creak': 72.7, 'black': 73.6}
def load(path, radio=False):
    tmp = '/tmp/_ep2.wav'; af = 'highpass=f=450,lowpass=f=3000,acompressor=threshold=-26dB:ratio=5:attack=4:release=70,asoftclip=type=tanh:threshold=0.45,volume=1.6' if radio else 'anull'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', path, '-af', af, '-ar', str(SR), '-ac', '1', tmp], check=True)
    y, _ = sf.read(tmp); return y
def words_timing(text, yy, lead, trail):
    toks = text.split(); wts = [len(re.sub(r'[^\wÀ-ÿ]', '', w)) + 1.5 + (2.5 if w.endswith(('.', '?', '!')) else 1.0 if w.endswith(',') else 0) for w in toks]; tot = sum(wts); out = []; cur = 0.0; T = trail - lead
    for w, a in zip(toks, wts): out.append([w, lead + cur / tot * T, lead + (cur + a * 0.92) / tot * T]); cur += a
    return out
N = int((END + 1) * SR); voice = np.zeros(N); sfx = np.zeros(N); amb = np.zeros(N); mus = np.zeros(N)
audio = {'fps': FPS, 'total': END, 'scenes': [], 'cues': CUES, 'lines': {}}
for i, (k, st) in enumerate(SCENES): audio['scenes'].append({'id': k, 'start': st, 'dur': round((SCENES[i + 1][1] if i + 1 < len(SCENES) else END) - st, 3)})
caps = []; manifest = json.load(open(f'{EP}/production_manifest.json'))
for id_, who, text, t0, radio in LINES:
    y = load(f'{EP}/audio/voices/{who}/{id_}.mp3', radio); h = SR // 100
    e = np.sqrt(np.convolve(y ** 2, np.ones(h) / h, 'same')); idx = np.where(e > e.max() * 0.04)[0]; lead = idx[0] / SR; trail = idx[-1] / SR
    g = 10 ** ((-14 if radio else -16) / 20) / max(np.sqrt(np.mean(y[idx[0]:idx[-1]] ** 2)), 1e-6); y = np.clip(y * g, -0.97, 0.97)
    pos = t0 - lead; put(voice, y, pos)
    hop = SR // FPS; n = int(math.ceil(len(y) / SR * FPS)) + 1
    env = np.array([np.sqrt(np.mean(y[i * hop:(i + 1) * hop + hop // 2] ** 2)) if i * hop < len(y) else 0 for i in range(n)])
    p = np.percentile(env, 92) + 1e-6; env = np.clip(env / p, 0, 1.2) ** 0.8; env = np.convolve(env, [0.25, 0.5, 0.25], 'same')
    words = [[w, round(pos + a, 3), round(pos + b, 3)] for w, a, b in words_timing(text, y, lead, trail)]
    audio['lines'][id_] = {'who': who, 'text': text, 'start': round(pos, 3), 'dur': round(len(y) / SR, 3), 'speech': [round(t0, 3), round(t0 + trail - lead, 3)], 'env': [round(float(v), 2) for v in env], 'words': words, 'hl': HL.get(id_, [])}
    for f in manifest['falas']:
        if f['id'] == id_: f.update({'arquivo_local': f'ep002/audio/voices/{who}/{id_}.mp3', 'duracao_real_s': round(len(y) / SR, 3), 'fala_inicio_video_s': round(t0, 3), 'fala_fim_video_s': round(t0 + trail - lead, 3), 'efeito_radio_na_edicao': radio})
    if radio:  # abertura/fechamento da transmissao
        put(sfx, S.click(), t0 - 0.1, 0.7); put(sfx, S.static(0.14) * np.linspace(1, 0.2, int(0.14 * SR)), t0 - 0.09, 0.6)
        put(sfx, S.static(0.1) * np.linspace(1, 0, int(0.1 * SR)), t0 + trail - lead + 0.02, 0.6); put(sfx, S.click(), t0 + trail - lead + 0.12, 0.6)
        put(amb, S.static(trail - lead + 0.1) * 0.5, t0 - 0.05, 0.07)  # chiado sob a voz
    chunk = []
    for w in audio['lines'][id_]['words']:
        chunk.append(w); txt = ' '.join(x[0] for x in chunk)
        if (w[0].endswith(('.', '!', '?')) and not w[0].endswith('...')) or (w[0].endswith(',') and len(chunk) >= 3) or len(chunk) >= 5 or len(txt) > 26: caps.append(chunk); chunk = []
    if chunk: caps.append(chunk)
audio['captions'] = [{'start': c[0][1], 'end': c[-1][2], 'words': c} for c in caps]
audio['scenes_cap'] = None
json.dump(audio, open(f'{ROOT}/src/data/ep2_audio.json', 'w'), ensure_ascii=False)
def srt_t(x): h = int(x // 3600); m = int(x % 3600 // 60); s = x % 60; return f'{h:02d}:{m:02d}:{int(s):02d},{int(round((s - int(s)) * 1000)):03d}'
with open(f'{EP}/subtitles/Legendas_EP002.srt', 'w', encoding='utf-8') as f:
    for i, c in enumerate(audio['captions'], 1):
        end = max(c['end'] + 0.25, c['start'] + 0.6)
        if i < len(audio['captions']): end = min(end, audio['captions'][i]['start'] - 0.02)
        f.write(f"{i}\n{srt_t(c['start'])} --> {srt_t(end)}\n{' '.join(w[0] for w in c['words'])}\n\n")
# ------------- SFX -------------
C = CUES
put(sfx, S.whoosh(0.9, 400), 3.1, 0.6); put(sfx, S.thump(), C['impact'], 1.0); put(sfx, S.metal_clang(), C['impact'], 0.5)       # impacto do gancho
put(amb, S.static(2.2) * 0.6, 0.0, 0.06)                                                                                          # interferencia de abertura
for k in range(4): put(sfx, S.step(0.5), 2.6 + k * 0.7, 0.2)                                                                     # algo se move ao fundo
put(sfx, S.breath(1.4) if hasattr(S, 'breath') else S.rustle(0.6), 8.6, 0.5)                                                      # IAgo respira fundo
put(sfx, S.hum(1.0, 55), 9.0, 0.3); put(sfx, S.creak(0.9), 9.2, 0.55); put(sfx, S.whoosh(0.7, 800), 9.9, 0.5)                      # empurra a porta
for k in range(8): put(sfx, S.step(0.5), 16.4 + k * 0.62, 0.3)                                                                  # passos no saguao vazio
put(sfx, S.click(), 19.2, 0.4); put(sfx, S.thump(), 21.0, 0.25)                                                                  # cadeira/relogio parado
put(sfx, S.flicker(1.6), C['interf'], 0.5); put(sfx, S.static(1.2) * 0.7, C['interf'], 0.4); put(sfx, S.beep(1800, 0.08), 26.2, 0.5)  # interferencia
put(sfx, S.whoosh(0.5, 2500), C['flash'], 0.6); put(sfx, S.static(0.7) * 0.6, C['flash'], 0.4)                                    # flashback do gancho
for k in range(3): put(sfx, S.beep(1400, 0.05), 26.6 + k * 0.5, 0.3)                                                             # LED do radio
put(sfx, S.step(0.6), 34.3, 0.3); put(sfx, S.whoosh(0.4), C['look_back'], 0.4)
put(sfx, S.flicker(3.4), C['lights_fail'], 0.55); put(sfx, S.hum(3.4, 100), C['lights_fail'], 0.25)                               # lampadas defeituosas
put(sfx, S.static(1.6) * 0.8, C['cut_tx'], 0.4); put(sfx, S.thump(), C['cut_tx'], 0.7)
put(sfx, S.breath(1.3) if hasattr(S, 'breath') else S.rustle(0.6), 45.3, 0.4)
for kk in ('knock1', 'knock2', 'knock3'): put(sfx, S.knock(), C[kk], 1.0); put(sfx, S.thump(), C[kk], 0.55)
put(sfx, S.handle(), C['handle1'], 0.7); put(sfx, S.handle(), 53.6, 0.5); put(sfx, S.handle(), 56.4, 0.55)
put(sfx, S.thump(), C['reveal'], 0.8); put(sfx, S.knock(), 57.9, 0.8); put(sfx, S.knock(), 58.35, 0.9)
for t in (60.4, 61.1, 62.5, 63.0): put(sfx, S.knock(), t, 0.75)
for t in (65.2, 65.9, 66.4, 67.1, 69.5, 70.2, 70.8, 71.5): put(sfx, S.knock(), t, 0.85 + 0.1 * (t > 69))
put(sfx, S.handle(), C['handle2'], 0.9); put(sfx, S.creak(1.0), C['creak'], 0.9)
# ambiente
put(amb, S.hum(6.0, 60), 0.0, 0.06); put(amb, S.wind(5.0), 4.3, 0.18); put(amb, S.hum(55.0, 50), 16.2, 0.05); put(amb, S.hum(25.0, 120), 47.0, 0.04)
# musica: tensao imediata -> misterio crescente -> suspense psicologico -> silencio -> susto -> tensao maxima
dur = lambda a, b: int((b - a) * SR)
put(mus, S.drone(4.5, 55, 1.0) * np.linspace(0.5, 1.0, dur(0, 4.5)), 0.0, 0.6)
put(mus, S.drone(10.2, 49, 0.8) * np.linspace(0.2, 1.0, dur(0, 10.2)), 16.2, 0.45); put(mus, S.shimmer(9.0), 22.0, 0.45)
put(mus, S.drone(21.5, 41, 0.9) * np.linspace(0.4, 1.0, dur(0, 21.5)), 25.6, 0.5)
for k in range(int((44.9 - 30.0) / 1.0)): put(mus, S.heartbeat(), 30.0 + k * 1.0, 0.18 + 0.02 * k)
mus[int(47.0 * SR):int(52.5 * SR)] *= np.linspace(1, 0.05, int(5.5 * SR))[:int(5.5 * SR)] if False else 1
put(mus, S.drone(14.0, 38, 1.0) * np.linspace(0.3, 1.0, dur(0, 14.0)), 59.0, 0.55); put(mus, S.shimmer(13.0), 60.0, 0.55)
for k in range(int((73.6 - 59.0) / 0.7)): put(mus, S.heartbeat(), 59.0 + k * 0.7, 0.3 + 0.02 * min(k, 12))
# trilha baixa na fase do silencio (47.8-50.2)
fade = np.ones(N); a, b = int(47.3 * SR), int(50.2 * SR); fade[a:b] = 0.12; fade[int(50.2 * SR):int(53.5 * SR)] = np.linspace(0.12, 0.5, int(3.3 * SR))
mus *= fade
# ducking
venv = np.abs(voice); k = SR // 20; venv = np.convolve(venv, np.ones(k) / k, 'same'); duck = 1 - 0.65 * np.clip(venv / 0.1, 0, 1); duck = np.convolve(duck, np.ones(k * 2) / (k * 2), 'same')
mix = voice * 1.0 + (sfx * 0.9 + amb * 1.0 + mus * 0.9) * duck
# vinheta oficial (audio existente, intacto)
vg, _ = sf.read(f'{ROOT}/public/audio/vinheta2.wav'); vg = vg.mean(1) if vg.ndim > 1 else vg
a = int(C['vignette'] * SR); mix[a:a + len(vg)] = mix[a:a + len(vg)] * 0.0 + vg[:N - a]
cut = int(C['black'] * SR); mix[cut:] *= np.linspace(1, 0, N - cut) ** 2                                                         # corte seco para o preto
mix = mix[:int(END * SR)]
pk = np.abs(mix).max(); mix = mix * (0.89 / pk) if pk > 0.89 else mix
os.makedirs(f'{ROOT}/public/audio/ep2', exist_ok=True); sf.write(f'{ROOT}/public/audio/ep2/mix.wav', np.stack([mix, mix], 1), SR, subtype='PCM_16')
manifest['linha_do_tempo'] = {'duracao_total_s': END, 'cenas': audio['scenes'], 'ordem_de_reproducao': [l[0] for l in LINES], 'vinheta': 'public/audio/vinheta2.wav (reutilizado, 6,0 s, voz oficial do narrador)'}
manifest['status'] = 'Falas baixadas e medidas; linha do tempo audio-first construída (tools/build_ep2.py).'
json.dump(manifest, open(f'{EP}/production_manifest.json', 'w'), ensure_ascii=False, indent=1)
print('ok', END, 'caps', len(caps))
