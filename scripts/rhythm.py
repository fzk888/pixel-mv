"""Plan from absolute song time. Never move a lyric to accommodate a cut."""
from bisect import bisect_left, bisect_right
from collections import Counter
import re
import numpy as np


def distance(points, t):
    i = bisect_left(points, t)
    return min((abs(x-t) for x in points[max(i-1, 0):i+1]), default=float("inf"))


def grid(song, bpm, offset):
    """Keep measured beats for inspection. Smooth jitter before subdividing."""
    end = song["duration"]
    if bpm:
        period = 60/bpm
        main = np.arange(offset % period - period, end+period, period)
    else:
        hits = np.asarray(song["beats"])
        if len(hits) < 2:
            return []
        period = float(np.median(np.diff(hits)))
        ticks = np.arange(len(hits))*period
        residual = hits-ticks
        smooth = np.array([np.median(residual[max(0,i-4):i+5]) for i in range(len(hits))])
        main = ticks+smooth
        main = np.r_[main[0]-period, main, main[-1]+period]
    if period >= .60:
        main = np.sort(np.r_[main, (main[1:]+main[:-1])/2])
    return [round(float(t), 6) for t in main if 0 <= t < end]


def schedule(song, cues, mode, bpm, offset, *, featured=()):
    end, energy = song["duration"], np.asarray(song["energy"])
    points = grid(song, bpm, offset)
    accents = song.get("accents", [])
    keys = [re.sub(r"\W", "", c["text"]).lower() for c in cues]
    freq, seen = Counter(keys), Counter()
    rows = []
    for i,c in enumerate(cues):
        prev = cues[i-1]["end"] if i else 0
        if c["start"]-prev > 1.35:
            rows.append((prev, None))
        rows.append((c["start"], i))
    if not cues or end-cues[-1]["end"] > 1.35:
        rows.append((cues[-1]["end"] if cues else 0, None))
    rows[0] = (0, rows[0][1])
    sections = []
    takes = []
    def mean_energy(a,b):
        step = song.get("energyStep",.1)
        return float(np.mean(energy[int(a/step):int(np.ceil(b/step))]))

    for k,(a,ci) in enumerate(rows):
        b = rows[k+1][0] if k+1 < len(rows) else end
        power = mean_energy(a,b)
        if ci is None and b-a>4 and mode!="narrative":
            for left in np.arange(a,b,4.):
                right = min(b,float(left)+4)
                level = mean_energy(left,right)
                sections.append((float(left),right,None,level,0,False,0,level>=.76))
            continue
        rate, repeated, occurrence = 0, False, 0
        if ci is not None:
            c = cues[ci]
            # Approximate vocal density without counting punctuation or UTF-8 bytes.
            units = re.findall(r"[a-zA-Z0-9]+|[^\W_]", c["text"])
            rate = len(units)/max(.25, c["end"]-c["start"])
            key = keys[ci]
            seen[key] += 1
            repeated, occurrence = freq[key]>1, seen[key]
            takes.append(occurrence)
        dense = (rate >= 5 and power >= .58) or (repeated and power >= .56) or power >= .76
        sections.append((a,b,ci,power,rate,repeated,occurrence,dense))

    share = sum(b-a for a,b,*_,dense in sections if dense)/end
    chosen = mode
    if mode == "auto":
        chosen = "beat" if share >= .72 else "mixed" if share >= .18 else "narrative"
    if not points:
        chosen = "narrative"
    song["rhythm"] = dict(requested=mode, mode=chosen, bpm=bpm, offset=offset if bpm else None,
                          denseShare=round(share, 3), grid=points)
    cuts = []
    # Keep the 2.0 phrase cadence in narrative sections. A fast run can cross
    # several lyric lines without forcing an extra cut at each line break.
    for k,(a,b,ci,power,rate,repeated,occurrence,dense) in enumerate(sections):
        fast = chosen == "beat" or (chosen == "mixed" and dense)
        if fast:
            times = points[bisect_left(points,a):bisect_left(points,b)]
            if chosen=="mixed" and k+1<len(sections) and not sections[k+1][-1]:
                times = [t for t in times if b-t>=.27]
            if not a:
                times = [0.] + [t for t in times if t > 0]
        else:
            target = 1.95 if repeated or power > .74 else (2.55 if power > .43 else 3.15)
            count = max(1, round((b-a)/target))
            times = [a + (b-a)*j/count for j in range(count)]
        j = 0
        for t in times:
            if not fast and j and points:
                beat = min(points if bpm else song["beats"], key=lambda p: abs(p-t))
                if abs(t-beat) < .23:
                    t = beat
            if cuts:
                prev, *_, was_fast = cuts[-1]
                # A new performance can start on a shorter phrase. Never add
                # off-grid cuts to a beat run or accelerate repeated views.
                entry = ci in featured and ci!=cuts[-1][1]
                room = .56 if entry else .95
                minimum = .27 if was_fast else (.65 if fast else room)
                if t-prev < minimum or end-t < (.32 if fast else room):
                    if not fast and not was_fast and ci is not None and cuts[-1][1] is None:
                        cuts[-1] = (prev,ci,j,occurrence,power,False)
                    continue
                if fast and was_fast:
                    # Leave room for a response during rests or sustained words.
                    accent = distance(accents,t) <= .065
                    quiet = power < .45 or (rate < 4 and ci is not None and not accent)
                    hold = 1.15 if power < .25 else .72 if quiet else .55
                    if entry:
                        hold=min(hold,.46)
                    if t-prev < hold and (quiet or (not accent and rate < 7)):
                        continue
            cuts.append((t,ci,j,occurrence,power,fast))
            j += 1
    # A lyric can start just before the next grid time. Bind quick shots to
    # the line occupying most of the shot, keeping the original caption times.
    counts = Counter()
    starts = [c["start"] for c in cues]
    for i,(t,ci,j,occ,power,fast) in enumerate(cuts):
        if fast:
            stop = cuts[i+1][0] if i+1 < len(cuts) else end
            candidates = range(max(0,bisect_right(starts,t)-1),bisect_left(starts,stop))
            def overlap(n):
                return min(stop,cues[n]["end"])-max(t,starts[n])
            ci = max(candidates,key=overlap,default=None)
            if ci is None or overlap(ci)<=0:
                cuts[i] = (t,None,j,0,power,True)
                continue
            cuts[i] = (t,ci,counts[ci],takes[ci],power,True)
            counts[ci] += 1
    return cuts


def check_rhythm(info, fps):
    rhythm = info.get("rhythm", {})
    points, accents = rhythm.get("grid", []), info.get("accents", [])
    shots = info["shots"]
    fast = [s for s in shots if s.get("pace") == "beat"]
    report = dict(mode=rhythm.get("mode", "legacy"), shots=len(shots), beatShots=len(fast),
                  shotsPerSecond=round(len(shots)/info["duration"], 2),
                  hardCuts=sum(s["transition"]=="cut" for s in shots[1:]))
    if fast:
        cuts = [s["start"] for s in fast if s["start"] > 0]
        report["offGrid"] = [t for t in cuts if distance(points,t) > 1/fps]
        report["maxGridErrorMs"] = round(max((distance(points,t) for t in cuts),default=0)*1000,1) if points else None
        report["nearAccent"] = sum(distance(accents,t) <= .065 for t in cuts) if accents else None
        report["beatCuts"] = len(cuts)
        report["longHolds"] = [s["start"] for s in fast if s["end"]-s["start"]>1.25]
    return report
