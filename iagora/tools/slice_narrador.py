"""Fatia o take unico da ElevenLabs (assets/audio/narrador_elevenlabs_v4.mp3) em falas -> public/audio/v3/<id>.wav + lines_v3.json.
Os trechos (por pausas) foram identificados por reconhecimento de fala local (Whisper base via sherpa-onnx) e conferidos com o texto.
Uso: python3 tools/slice_narrador.py"""
import json, os, subprocess, numpy as np, soundfile as sf
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = f'{ROOT}/assets/audio/narrador_elevenlabs_v4.mp3'; OUT = f'{ROOT}/public/audio/v3'; os.makedirs(OUT, exist_ok=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', SRC, '-ar', '44100', '-ac', '1', '/tmp/_narr44.wav'], check=True)
y, SR = sf.read('/tmp/_narr44.wav')
h = SR // 100; e = np.sqrt(np.convolve(y ** 2, np.ones(h) / h, 'same'))[::h]; db = 20 * np.log10(e + 1e-6)
sp = db > -38; segs = []; s = None
for i, v in enumerate(sp):
    if v and s is None: s = i
    if not v and s is not None: segs.append([s, i]); s = None
m = []
for a, b in segs:
    if m and (a - m[-1][1]) < 20: m[-1][1] = b
    else: m.append([a, b])
seg = [(a / 100, b / 100) for a, b in m]
assert len(seg) == 25, len(seg)
# (id, quem, texto, primeiro trecho, ultimo trecho)
CLIPS = [
 ('nao', 'iago', 'Não, não, não!', 0, 0), ('eagora1', 'iago', 'E agora?', 1, 1),
 ('seu', 'narr', 'Seu celular caiu na água? Calma.', 2, 3),
 ('oque', 'narr', 'O que você fizer nos próximos minutos pode fazer toda diferença.', 4, 5),
 ('antes', 'narr', 'Antes de tudo, esqueça o arroz.', 6, 6),
 ('alem', 'narr', 'Além de não resolver o problema, pequenas partículas podem entrar no aparelho e causar ainda mais danos.', 7, 7),
 ('passo1', 'narr', 'Primeiro passo.', 8, 8), ('deslig', 'narr', 'Desligue imediatamente o celular.', 9, 9),
 ('naotente', 'narr', 'Não tente ligá-lo e, principalmente, não coloque para carregar.', 10, 10),
 ('passo2', 'narr', 'Segundo passo.', 11, 11),
 ('retire', 'narr', 'Retire a capinha e seque cuidadosamente a parte externa do aparelho com um pano macio e seco.', 12, 12),
 ('passo3', 'narr', 'Terceiro passo.', 13, 13), ('deixe', 'narr', 'Deixe o celular em um local seco e ventilado.', 14, 14),
 ('nada', 'narr', 'Nada de secador de cabelo, forno ou objetos dentro da entrada do carregador.', 15, 15),
 ('se', 'narr', 'Se o aparelho ficou submerso ou apresentar problemas, procure uma assistência técnica especializada.', 16, 16),
 ('ah', 'iago', 'Ah...', 17, 17), ('ufa', 'iago', 'Ufa...', 18, 18), ('nunca', 'iago', 'Nunca mais!', 19, 19),
 ('qual', 'narr', 'Qual será o próximo problema do IAgo?', 20, 20), ('eagora2', 'narr', 'E agora?', 21, 21),
 ('tagline', 'narr', 'Um problema. Uma pergunta. Uma solução.', 22, 24)]
out = {}
for id_, who, text, i0, i1 in CLIPS:
    a, b = seg[i0][0], seg[i1][1]
    pa = min(0.08, (a - seg[i0 - 1][1]) / 2) if i0 > 0 else 0.06
    pb = min(0.12, (seg[i1 + 1][0] - b) / 2) if i1 < len(seg) - 1 else 0.04
    c = y[int((a - pa) * SR):int((b + pb) * SR)].copy()
    n = int(0.015 * SR); c[:n] *= np.linspace(0, 1, n); c[-n:] *= np.linspace(1, 0, n)
    sf.write(f'{OUT}/{id_}.wav', c, SR, subtype='PCM_16')
    out[id_] = {'who': who, 'text': text, 'dur': round(len(c) / SR, 3), 'src': [round(a - pa, 2), round(b + pb, 2)]}
json.dump(out, open(f'{ROOT}/public/audio/lines_v3.json', 'w'), ensure_ascii=False, indent=1)
print({k: v['dur'] for k, v in out.items()})
