"""The narration of a clip with Kokoro: free, runs on this computer, and its Apache 2.0 licence allows publishing it.

    python videos/voice.py 1.1 [voice]        voices: af_bella (default), af_heart...

Writes audio/voice-lead.wav and timing/words-lead.json in videos/<ts>/; render again and every scene re-times.
Needs Python 3.10-3.12 and: pip install kokoro==0.9.4 soundfile
(the first run downloads the model, about 330 MB).
"""
import json
import re
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from kokoro import KPipeline

RATE = 24000
folder = Path(__file__).resolve().parent / sys.argv[1]
voice = sys.argv[2] if len(sys.argv) > 2 else "af_bella"
gaps = json.loads((folder / "project.json").read_text(encoding="utf-8"))["timing"]
script = (folder / "script.md").read_text(encoding="utf-8")
body = re.split(r"^## ", re.split(r"^## Script\s*$", script, flags=re.M)[1], flags=re.M)[0]

# One take per paragraph: Kokoro reads very short sentences worse on their own.
takes, gap = [], gaps["lead"]
for line in map(str.strip, body.splitlines()):
    if line.startswith("**"):
        gap = gaps["gap_section"] if takes else gap
    elif line:
        takes.append((" ".join(re.sub(r"\{#\w+\}|\[[^\]]+\]", "", line).split()), gap))
        gap = gaps["gap_paragraph"]

kokoro = KPipeline(lang_code=voice[0], repo_id="hexgrad/Kokoro-82M")
audio, words, at = [], [], 0.0
for text, gap in takes:
    # "stop_reason" is said "stop reason": same length, so the positions of the words still match.
    said, pos, starts, parts, length = text.replace("_", " "), 0, [], [], 0.0
    for r in kokoro(said, voice=voice, split_pattern=None):
        for k in r.tokens:
            i = said.find(k.text, pos)
            if i < 0:
                continue
            pos = i + len(k.text)
            if k.start_ts is not None and re.search(r"\w", k.text):
                starts.append((i, length + k.start_ts, length + k.end_ts))
        parts.append(r.audio.numpy())
        length += len(parts[-1]) / RATE
    pcm = np.concatenate(parts)
    # Without the silence at both ends, so the pauses are ours.
    loud = np.flatnonzero(np.abs(pcm) > 0.008)
    a, b = max(0, loud[0] - 450), min(len(pcm), loud[-1] + 1400)
    at += gap
    for m in re.finditer(r"\S+", text):
        hit = [s for s in starts if m.start() <= s[0] < m.end()]
        if not hit:
            sys.exit(f'no time for "{m[0]}" in: {text}')
        words.append({"text": m[0], "start": round(at + max(0, hit[0][1] - a / RATE), 3),
                      "end": round(at + min(b, hit[-1][2] * RATE) / RATE - a / RATE, 3)})
    audio += [np.zeros(round(gap * RATE), np.float32), pcm[a:b]]
    at += (b - a) / RATE

for d in ("audio", "timing"):
    (folder / d).mkdir(exist_ok=True)
sf.write(folder / "audio/voice-lead.wav", np.concatenate(audio), RATE, subtype="PCM_16")
(folder / "timing/words-lead.json").write_text(json.dumps(words, indent=1, ensure_ascii=False), encoding="utf-8")
print(f"{voice}: {len(takes)} paragraphs, {len(words)} words, {at:.1f} s")
