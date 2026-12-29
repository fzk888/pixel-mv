"""Decode the supplied track once. Keep all positions in seconds from sample zero."""
import json
import re
import subprocess
from pathlib import Path
import numpy as np

RATE = 16000


def decode(path):
    data = subprocess.check_output(["ffmpeg", "-v", "error", "-xerror", "-i", str(path.resolve()),
                                    "-map", "0:a:0", "-ac", "1", "-ar", str(RATE), "-f", "f32le", "-"])
    if not data:
        raise ValueError("Empty audio")
    return np.frombuffer(data, dtype="<f4")


def analyse(audio):
    # 20 ms hop, spectral flux. Search a tempo range, then estimate a global phase.
    x = np.pad(audio, (0, 1024))
    frames = np.lib.stride_tricks.sliding_window_view(x, 1024)[::320]
    rms = np.sqrt(np.mean(frames[:, :320] ** 2, axis=1))
    active = np.flatnonzero(rms > .003)
    flux, bass, bands = [], [], []
    # Reuse the onset transform. Keep the time base independent of video FPS.
    bounds = np.geomspace(3, 512, 17).round().astype(int)
    prev = np.zeros(513)
    for i in range(0, len(frames), 512):
        spec = np.log1p(np.abs(np.fft.rfft(frames[i:i+512] * np.hanning(1024))))
        bands.append(np.sqrt(np.add.reduceat(spec[:, :512]**2, bounds[:-1], axis=1)))
        flux.extend(np.maximum(0, np.diff(spec, axis=0, prepend=prev[None, :])).sum(axis=1))
        bass.extend(np.maximum(0, np.diff(spec[:, 2:10], axis=0, prepend=prev[None, 2:10])).sum(axis=1))
        prev = spec[-1]
    levels = np.concatenate(bands)
    levels /= np.maximum(.001, np.percentile(levels, 99, axis=0))
    levels = np.rint(np.minimum(levels, 1)*100).astype(np.uint8)
    onset = np.maximum(0, flux - np.median(flux))
    # Broadband attacks plus low-frequency drum accents. The window starts 32 ms
    # before its centre. Keep peaks independent of the grid for later review.
    attack = onset + 5 * np.maximum(0, bass - np.median(bass))
    threshold = float(np.percentile(attack, 86))
    peaks = [round(i/50+.032, 4) for i in range(1, len(attack)-1)
             if attack[i-1] < attack[i] >= attack[i+1] and i/50+.032 < len(audio)/RATE
             and attack[i] >= threshold and attack[i] > 0]
    period = max(range(16, 51), key=lambda n: onset[:-n] @ onset[n:])
    phase = max(range(period), key=lambda n: attack[n::period].sum())
    beats = []
    if onset.any() and len(onset) > 2*period:
        for i in range(phase, len(onset), period):
            a = max(0, i - 4)
            hit = a + int(np.argmax(attack[a:i+5]))
            if attack[hit] == 0:
                hit = i
            pos = hit/50+.032
            if pos < len(audio)/RATE:
                beats.append(round(pos, 4))
    energy = np.clip(rms / max(float(np.percentile(rms, 96)), .0001), 0, 1)
    return dict(spectrum=dict(step=.02, center=.032, levels=levels.tolist()),
                duration=len(audio)/RATE, firstSound=int(active[0])/50 if len(active) else None,
                bpmEstimate=round(3000/period, 1) if beats else None, beats=beats, accents=peaks,
                energyStep=.1, energy=[round(float(energy[i:i+5].mean()), 3) for i in range(0, len(rms), 5)])


def recognize(audio, model, language):
    from faster_whisper import WhisperModel
    engine = WhisperModel(model, device="cpu", compute_type="int8")
    segments, info = engine.transcribe(audio, language=language, word_timestamps=True,
                                       condition_on_previous_text=False, vad_filter=False, beam_size=3)
    return dict(language=info.language, segments=[
        dict(start=s.start, end=s.end, text=s.text,
             words=[dict(word=w.word, start=w.start, end=w.end, probability=w.probability)
                    for w in s.words or []]) for s in segments])


def distribute(text, a, b):
    edges = np.linspace(a, b, len(text)+1).tolist()
    return list(zip(edges, edges[1:]))


def transcript(raw, duration):
    cues = []
    for segment in raw["segments"]:
        # Keep the raw pass in asr.json for inspection. Suppress common invented credit lines.
        if re.search(r"(?:作詞|作词|作曲|字幕组|字幕組|字幕提供|subtitles by)", segment.get("text", ""), re.I):
            continue
        words = segment.get("words") or [dict(word=segment["text"], start=segment["start"], end=segment["end"])]
        groups = []
        for w in words:
            if not w["word"].strip():
                continue
            if (not groups or (groups[-1][-1]["word"].endswith((",", "，", "。","！","？")) and
                    w["start"]-groups[-1][0]["start"] > 1.2) or w["start"] - groups[-1][-1]["end"] > .65 or
                    w["end"] - groups[-1][0]["start"] > 5.5 or
                    sum(len(item["word"]) for item in groups[-1]) >= 16):
                groups.append([])
            groups[-1].append(w)
        for group in groups:
            a = max(cues[-1]["end"] if cues else 0, group[0]["start"])
            b = min(duration, group[-1]["end"])
            if b <= a:
                if cues and group[-1]["end"] <= duration:
                    cues[-1]["text"] += "".join(w["word"] for w in group)
                    c = cues[-1]
                    c["estimatedWordTimes"] = distribute(c["text"], c["start"], c["end"])
                continue
            text, times = "", []
            for w in group:
                word = w["word"] if text else w["word"].lstrip()
                start = max(times[-1][1] if times else a, w["start"])
                end = min(b, w["end"])
                text += word
                if end > start:
                    times.extend(distribute(word, start, end))
            if len(times) != len(text):
                times = distribute(text, a, b)
            cues.append(dict(start=a, end=b, text=text, estimatedWordTimes=times,
                             confidence=round(float(np.mean([w.get("probability", 0) for w in group])), 3)))
    return cues


def align(cues, raw):
    """Anchor matches locally in time, interpolating only between reliable anchors."""
    from difflib import SequenceMatcher
    words = transcript(raw, cues[-1]["end"])
    chars = [(ch.lower(), a, b) for c in words for ch, (a,b) in zip(c["text"], c["estimatedWordTimes"])]
    for cue in cues:
        if cue.get("times") or cue.get("timingSource") == "syllables":
            continue
        a, b, text = cue["start"], cue["end"], cue["text"]
        candidates = [(ch,left,right) for ch,left,right in chars if left>=a and right<=b]
        matcher = SequenceMatcher(None, text.lower(), "".join(ch for ch,_,_ in candidates), autojunk=False)
        times, offset, start, matched = [], 0, a, 0
        for i,j,count in matcher.get_matching_blocks():
            if not count:
                break
            left = candidates[j][1]
            if left < start or (i>offset and left==start):
                continue
            times.extend(distribute(text[offset:i], start, left))
            times.extend((x,y) for _,x,y in candidates[j:j+count])
            matched += count
            start, offset = times[-1][1], i+count
        if matched and (offset==len(text) or start < b):
            times.extend(distribute(text[offset:], start,b))
            cue["estimatedWordTimes"] = times
            cue["matchedChars"] = matched


def expand_syllables(cue):
    """Expand hand-marked word/syllable anchors. Always report interpolation."""
    units = cue.pop("syllables")
    if not units or "".join(text for text, _, _ in units) != cue["text"]:
        raise ValueError("歌词和音节不匹配，请保留空格及标点")
    if any(not text or not cue["start"] <= a < b <= cue["end"] for text, a, b in units):
        raise ValueError("音节为空或时间越界")
    cue["estimatedWordTimes"] = [span for text, a, b in units for span in distribute(text, a, b)]
    cue["timingSource"] = "syllables"


def anchored_lines(lines, duration):
    """One attack per Han character or Latin word, followed by the release."""
    cues = []
    for i, (text, edges) in enumerate(lines, 1):
        words = list(re.finditer(r"[A-Za-z]+(?:['’][A-Za-z]+)*|[0-9]+|[^\W_]", text))
        if not words or len(edges) != len(words)+1 or any(
                not 0 <= a < b <= duration for a,b in zip(edges, edges[1:])):
            raise ValueError(f"第 {i} 句需要 {len(words)+1} 个递增且未越界的时间点")
        if cues and cues[-1]['end'] > edges[0]:
            raise ValueError(f"第 {i} 句与上一句重叠")
        # Spaces and punctuation affect the text layout, not the beat count.
        starts = [0, *(m.start() for m in words[1:]), len(text)]
        units = [[text[a:b], edges[j], edges[j+1]] for j,(a,b) in enumerate(zip(starts, starts[1:]))]
        cues.append(dict(text=text, start=edges[0], end=edges[-1], syllables=units))
    for left, right in zip(cues, cues[1:]):
        right['start'] = max(left['end'], right['start']-.115)
        left['end'] = min(right['start'], left['end']+.25)
    if cues:
        cues[0]['start'] = max(0, cues[0]['start']-.12)
        cues[-1]['end'] = min(duration, cues[-1]['end']+.25)
    return cues


def lyrics(path, duration):
    src = Path(path).read_text(encoding="utf-8-sig")
    if path.suffix.lower() == ".json":
        cues = json.loads(src)
        if cues and isinstance(cues[0], list):
            cues = anchored_lines(cues, duration)
    else:
        tag = re.compile(r"\[(\d+):(\d+(?:\.\d+)?)\]")
        lines = sorted((int(m)*60+float(s), tag.sub("", line).strip())
                       for line in src.splitlines() for m, s in tag.findall(line))
        cues = []
        for i, (a, text) in enumerate(lines):
            if text and a < duration:
                b = lines[i+1][0] if i+1 < len(lines) else duration
                cues.append(dict(start=a, end=min(b, a+6, duration), text=text))
    for c in cues:
        if c.get("syllables") is not None:
            if c.get("times"):
                raise ValueError("Use either syllables or times")
            expand_syllables(c)
        elif not c.get("times") and not c.get("estimatedWordTimes"):
            c["estimatedWordTimes"] = distribute(c["text"], c["start"], c["end"])
    if not cues:
        raise ValueError("No timed lyrics. Use timestamped LRC or a JSON array.")
    return cues
