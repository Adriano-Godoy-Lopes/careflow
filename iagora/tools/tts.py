"""Gera as falas com Kokoro (TTS local, gratuito). Substituto das vozes ElevenLabs, indisponiveis no ambiente.
Uso: python3 tools/tts.py  -> public/audio/<id>.wav + public/audio/lines.json (duracoes)"""
import json, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
ROOT = __file__.rsplit('/tools/',1)[0]
k = Kokoro(f'{ROOT}/assets/models/kokoro-v1.0.onnx', f'{ROOT}/assets/models/voices-v1.0.bin')
# voz, velocidade
V = {'iago': ('pm_alex', 1.12), 'narr': ('pm_santa', 1.0)}
LINES = [
 ('s1_iago','iago','Não, não, não! Meu celular!'),
 ('s2_iago','iago','E agora?'),
 ('s3_narr1','narr','Calma, IAgo! Antes que você transforme seu celular em um risoto, saiba que o arroz pode piorar o problema.'),
 ('s3_iago','iago','Ué... não funciona?'),
 ('s3_narr2','narr','Pequenas partículas podem entrar no conector e causar danos.'),
 ('s4_narr','narr','Desligue o aparelho, caso ainda esteja ligado. Não tente ligá-lo novamente e, principalmente, não conecte o carregador.'),
 ('s5_narr','narr','Retire a capinha, seque a parte externa com um pano macio e deixe o aparelho em um ambiente seco e ventilado.'),
 ('s6_narr1','narr','Nem pense nisso, IAgo! Nada de secador, forno ou objetos dentro do conector.'),
 ('s6_iago','iago','Ah, qual é...'),
 ('s6_narr2','narr','Parecer seco por fora não significa estar seco por dentro.'),
 ('s7_narr','narr','Se o celular ficou submerso, procure uma assistência técnica antes de tentar ligá-lo. Agir corretamente pode aumentar as chances de recuperá-lo.'),
 ('s8_iago','iago','Ufa... nunca mais!'),
 ('s8_narr','narr','Conhecendo você, eu duvido.'),
]
out = {}
for id_, who, text in LINES:
    voice, speed = V[who]
    s, sr = k.create(text, voice=voice, speed=speed, lang='pt-br')
    # corta silencio nas pontas
    a = np.abs(s); idx = np.where(a > 0.01)[0]
    s = s[max(0, idx[0]-int(.03*sr)): idx[-1]+int(.06*sr)]
    sf.write(f'{ROOT}/public/audio/{id_}.wav', s, sr)
    if who == 'iago':  # voz mais jovem: sobe o tom sem mudar a duracao
        import subprocess, os; p = f'{ROOT}/public/audio/{id_}.wav'; subprocess.run(['ffmpeg','-y','-loglevel','error','-i',p,'-af',f'asetrate={sr}*1.13,aresample={sr},atempo=1/1.13',p+'.t.wav'],check=True); os.replace(p+'.t.wav',p); s,_ = sf.read(p)
    out[id_] = {'who': who, 'text': text, 'dur': round(len(s)/sr, 3), 'sr': sr}
    print(id_, out[id_]['dur'])
json.dump(out, open(f'{ROOT}/public/audio/lines.json','w'), ensure_ascii=False, indent=1)
