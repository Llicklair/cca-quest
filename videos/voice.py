"""The narration of a clip with Kokoro: free, runs on this computer, and its Apache 2.0 licence allows publishing it.

    python videos/voice.py 1.1-en [voice]     af_bella in English, Alex and Nicola mixed in Spanish ("lang": "es" in
                                             project.json); two voices with a comma are a mix of both

project.json may have "say": how to spell a word so the voice reads it well ({"Claude": "Clod"}).

Writes audio/voice-lead.wav and timing/words-lead.json in videos/<ts>-<lang>/; render again and every scene re-times.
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
project = json.loads((folder / "project.json").read_text(encoding="utf-8"))
voice = sys.argv[2] if len(sys.argv) > 2 else {"en": "af_bella", "es": "em_alex,im_nicola"}[project.get("lang", "en")]
gaps, say = project["timing"], project.get("say", {})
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


def sounds(r, said, pos):
    """Where each word starts in `said`, and when it is heard: (position, start, end), from `pos` on."""
    if r.tokens:
        for k in r.tokens:
            i = said.find(k.text, pos)
            if i < 0:
                continue
            pos = i + len(k.text)
            if k.start_ts is not None and re.search(r"\w", k.text):
                yield i, k.start_ts, k.end_ts
        return
    # Outside English Kokoro gives no words, only how long each sound lasts (in 1/40 s): the spaces split them.
    length = r.pred_dur.tolist()
    at, heard = length[0] / 40, [[None, None]]
    for ch, d in zip([ch for ch in r.phonemes if ch in kokoro.model.vocab], length[1:]):
        if ch == " ":
            heard.append([None, None])
        elif ch.isalpha():
            heard[-1] = [at if heard[-1][0] is None else heard[-1][0], at + d / 40]
        at += d / 40
    spoken = list(re.finditer(r"\S+", said))
    if len(spoken) != len(heard):
        sys.exit(f"{len(heard)} words heard, {len(spoken)} written: {said}\n{r.phonemes}")
    for m, (a, b) in zip(spoken, heard):
        yield m.start(), a, b


audio, words, at = [], [], 0.0
for text, gap in takes:
    # What is said is not always what is written; `spans` is where each written word ended up.
    said, spans = "", []
    for w in text.split():
        core = w.strip('.,;:?!¿¡"“”')
        w = w.replace(core, say.get(core, core).replace("_", " "))
        spans.append((len(said), len(said) + len(w)))
        said += w + " "
    said, starts, parts, length = said.strip(), [], [], 0.0
    for r in kokoro(said, voice=voice, split_pattern=None):
        if length and not r.tokens:
            sys.exit(f"too long to time, split this paragraph: {text}")
        starts += [(i, length + s, length + e) for i, s, e in sounds(r, said, starts[-1][0] + 1 if starts else 0)]
        parts.append(r.audio.numpy())
        length += len(parts[-1]) / RATE
    pcm = np.concatenate(parts)
    # Without the silence at both ends, so the pauses are ours.
    loud = np.flatnonzero(np.abs(pcm) > 0.008)
    a, b = max(0, loud[0] - 450), min(len(pcm), loud[-1] + 1400)
    at += gap
    for w, (first, last) in zip(text.split(), spans):
        hit = [s for s in starts if first <= s[0] < last]
        if not hit:
            sys.exit(f'no time for "{w}" in: {text}')
        words.append({"text": w, "start": round(at + max(0, hit[0][1] - a / RATE), 3),
                      "end": round(at + min(b, hit[-1][2] * RATE) / RATE - a / RATE, 3)})
    audio += [np.zeros(round(gap * RATE), np.float32), pcm[a:b]]
    at += (b - a) / RATE

for d in ("audio", "timing"):
    (folder / d).mkdir(exist_ok=True)
sf.write(folder / "audio/voice-lead.wav", np.concatenate(audio), RATE, subtype="PCM_16")
(folder / "timing/words-lead.json").write_text(json.dumps(words, indent=1, ensure_ascii=False), encoding="utf-8")
print(f"{voice}: {len(takes)} paragraphs, {len(words)} words, {at:.1f} s")
