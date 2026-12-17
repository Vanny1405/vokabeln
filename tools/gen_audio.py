"""Erzeugt britische Aufnahmen für alle Vokabeln in words.js -> audio.json.
Nur Wörter ohne Aufnahme werden neu erzeugt (vorhandene bleiben unverändert).

Einmalig:
  pip install piper-tts
  Stimme laden (2 Dateien) von
  https://huggingface.co/rhasspy/piper-voices/tree/main/en/en_GB/jenny_dioco/medium
  -> en_GB-jenny_dioco-medium.onnx und en_GB-jenny_dioco-medium.onnx.json in den Ordner tools/
  ffmpeg muss installiert sein (z. B. winget install ffmpeg)

Aufruf (im Projektordner):  python tools/gen_audio.py
"""
import json, re, wave, subprocess, base64, os, tempfile
from piper import PiperVoice
from piper.config import SynthesisConfig

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = open(os.path.join(ROOT, 'words.js'), encoding='utf-8').read()
ens = list(dict.fromkeys(re.findall(r'\[\s*"((?:[^"\\]|\\.)*)"\s*,\s*"', src)))
apath = os.path.join(ROOT, 'audio.json')
audio = json.load(open(apath, encoding='utf-8')) if os.path.exists(apath) else {}

SPECIAL = {"e.g.": "E. G.", "TV": "T. V.", "PE": "P. E.", "ICT": "I. C. T.", "4 am": "four A. M.", "4 pm": "four P. M.",
           "g (gram)": "gram.", "percent (%)": "percent.", "pound (£)": "pound.", "Well, ...": "Well ...",
           "every day / colour / book": "every day, every colour, every book.", "(to) ring (bell, alarm)": "to ring."}
def spoken(t):
    if t in SPECIAL: return SPECIAL[t]
    t = re.sub(r'/\.\.\.', '', t); t = re.sub(r'\bsth\b\.?', 'something', t); t = re.sub(r'\bsb\b\.?', 'somebody', t)
    t = t.replace('(', '').replace(')', '').replace('...', ' '); t = re.sub(r'\s*/\s*', ' or ', t)
    t = re.sub(r'\s+', ' ', t).strip()
    return t if re.search(r'[.?!]$', t) else t + '.'

todo = [e for e in ens if e not in audio]
print(f'{len(ens)} Vokabeln, {len(todo)} ohne Aufnahme')
if todo:
    voice = PiperVoice.load(os.path.join(ROOT, 'tools', 'en_GB-jenny_dioco-medium.onnx'))
    cfg = SynthesisConfig(length_scale=1.1, noise_scale=0.333, noise_w_scale=0.333)
    tmp = tempfile.mkdtemp()
    for en in todo:
        w, mp3 = os.path.join(tmp, 'x.wav'), os.path.join(tmp, 'x.mp3')
        with wave.open(w, 'wb') as wf: voice.synthesize_wav(spoken(en), wf, syn_config=cfg)
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', w, '-af',
            'silenceremove=start_periods=1:start_threshold=-60dB,areverse,silenceremove=start_periods=1:start_threshold=-60dB,areverse,adelay=60,apad=pad_dur=0.15',
            '-ac', '1', '-ar', '22050', '-b:a', '48k', mp3], check=True)
        audio[en] = base64.b64encode(open(mp3, 'rb').read()).decode()
        print('  +', en)
    json.dump(audio, open(apath, 'w', encoding='utf-8'), separators=(',', ':'), ensure_ascii=False)
print('fertig')
