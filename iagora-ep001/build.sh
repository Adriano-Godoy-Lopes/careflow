#!/usr/bin/env bash
# Monta o MP4 final: vídeo renderizado + trilha + SFX (+ narracao.wav / falas_iago.wav, se existirem)
set -e; cd "$(dirname "$0")"
python3 audio.py
[ -f out/video_mudo.mp4 ] || node frames.cjs --video out/video_mudo.mp4 0 60
IN=(-i out/video_mudo.mp4 -i audio_sfx.wav -i audio_music.wav); F="[1:a]volume=1.0[a1];[2:a]volume=0.55[a2];[a1][a2]"; N=2
for v in narracao.wav falas_iago.wav; do [ -f "$v" ] && { IN+=(-i "$v"); N=$((N+1)); F="$F[$N:a]"; }; done
CNT=$((N)); F="${F}amix=inputs=$CNT:normalize=0,alimiter=limit=0.95[a]"
ffmpeg -y -loglevel error "${IN[@]}" -filter_complex "$F" -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -ar 44100 -movflags +faststart -t 60 out/IAgora_EP001_Meu_celular_caiu_na_agua.mp4
echo pronto
