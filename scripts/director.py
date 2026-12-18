"""Editable first-pass direction. A theme orders compatible actions, not just backdrops."""
import re
import hashlib
from collections import Counter
import numpy as np

# Action -> sets with compatible perspective and floor, available framing.
SETS = {
    "aurora": "aurora-rooftop ice-lake windy-terrace hilltop-ending",
    "hug": "golden-bridge river-park candle-plaza rain-street game-town",
    "part": "station rain-street golden-bridge river-park mountain-bridge",
    "detail": "station rain-city-side storm ice-lake windy-terrace",
    "reach": "rain-street station hilltop-ending rain-city-side windy-terrace",
    "alone": "storm station river-park hilltop-ending game-town",
    "boy": "rain-city-side balcony-close game-town bus-interior golden-bridge",
    "girl": "balcony-close hilltop-ending gallery-hall station river-park",
    "candle": "candle-plaza gallery-hall memory-door clockwork-observatory",
    "music": "river-park hilltop-ending golden-bridge rain-city-side",
    "gift": "winter-cafe train-cabin radio-room",
    "chess": "train-window-panorama train-cabin bus-interior",
    "camera": "mountain-bridge rooftops balcony-close game-town",
    "ticket": "game-town station golden-bridge gallery-hall",
    "leaf": "mountain-bridge autumn-winter golden-bridge windy-terrace",
    "save": "autumn-winter ice-lake ice-grotto",
    "frost": "ice-window rain-window winter-cafe",
    "snow": "ice-lake autumn-winter ice-grotto",
    "rain": "rain-street rain-city-side storm station",
    "argue": "storm rain-street city-balcony station",
    "train": "railway-autumn-winter station river-park",
    "boat": "train-window-panorama river-park",
    "project": "cinema",
    "album": "photo-table film-collage gallery-hall",
    "journey": "travel-map game-path map",
    "arcade": "maple-maze game-path game-town",
    "clock": "clockwork-observatory observatory memory-door",
    "letter": "flying-letter paper-sky photo-table",
    "disc": "record-desk radio-room winter-cafe",
    "chime": "windchimes windy-terrace balcony-close",
    "carousel": "game-town observatory hilltop-ending",
    "drop": "underground-flow ice-grotto rain-window",
    "storm": "storm rain-city-side city-balcony",
    "heart": "clockwork-observatory paper-sky observatory",
    "sky": "paper-sky aurora-rooftop observatory hilltop-ending"
}
THEMES = [
    ("极光|極光|aurora", "aurora sky camera"),
    ("渗|滲|地面|透过|透過|soil", "drop heart save"),
    ("眼泪|眼淚|泪|淚|哭|tear|cry", "rain reach drop alone"),
    ("乌云|烏雲|阴影|陰影|cloud|storm", "storm alone argue"),
    ("雨|淋|rain", "rain storm drop frost"),
    ("雪|snow", "snow save aurora"),
    ("冬|冰|冷|凍|冻|winter|cold|ice", "frost save snow train"),
    ("枫|楓|秋|落叶|落葉|maple|autumn|leaves", "leaf save chime"),
    ("争|吵|怒|误会|誤會|fight", "argue heart part"),
    ("心碎|破碎|裂|broken", "heart argue alone"),
    ("分开|分開|再见|再見|离开|離開|告别|goodbye|leave", "part train reach"),
    ("牵|牽|手|hand", "detail part reach"),
    ("拥抱|擁抱|温暖|溫暖|怀抱|懷抱|hug|warm", "hug candle gift"),
    ("爱|愛|喜欢|喜歡|love|kiss", "hug heart music gift"),
    ("孤|独|獨|寂寞|沉默|悲|alone|lonely", "alone reach frost"),
    ("烛|燭|火|燃|candle|flame", "candle sky hug"),
    ("时光|時間|时间|过去|過去|昨天|从前|從前|挽回|time|yesterday", "clock album train"),
    ("回忆|回憶|记忆|記憶|记得|記得|想念|想起|曾经|曾經|memory|remember|miss", "project album camera"),
    ("电影|電影|film|movie", "project ticket camera"),
    ("车|車|站|rail|train|bus", "train chess ticket"),
    ("照片|相片|photo", "camera album project"),
    ("歌|听|聽|音乐|音樂|唱|song|music|listen", "music disc chime"),
    ("信|纸|紙|写|寫|letter|paper", "letter album reach"),
    ("河|海|湖|船|水|river|sea|boat", "boat drop music"),
    ("风|風|铃|鈴|wind", "chime leaf girl"),
    ("(?<![春夏秋冬昨今天明每])天|夜|星|梦|夢|月|(?<![极極时時])光|night|dream|sky|star", "sky aurora candle"),
    ("路|街|走|远|遠|追|迷|road|run|way", "journey arcade train"),
    ("笑|玩|欢乐|快樂|快乐|smile|play|happy", "camera carousel gift snow")
]
SIZES = ["远景", "全景", "中景", "近景", "特写"]
WIDE = {"aurora","train","boat","sky","journey","project","arcade","carousel","storm"}
CLOSE = {"candle","gift","reach","clock","drop","detail","letter","disc","heart","chime","album","frost"}
HERO = {"sky","aurora","hug","project","clock","carousel","candle","journey","heart"}


def plan(song, cues, title):
    end, beats = song["duration"], song["beats"]
    energy = np.array(song["energy"])
    seed = int(hashlib.sha256((title+str(song["energy"][:100])).encode()).hexdigest()[:8], 16)
    occurrences = Counter(re.sub(r"\W", "", c["text"]).lower() for c in cues)
    rows, flags, seen = [], [], Counter()
    for i, cue in enumerate(cues):
        key = re.sub(r"\W", "", cue["text"]).lower()
        seen[key] += 1
        flags.append((occurrences[key] > 1, seen[key]))
        if cue["start"] - (cues[i-1]["end"] if i else 0) > 1.35:
            rows.append((cues[i-1]["end"] if i else 0, None))
        rows.append((cue["start"], i))
    if not cues or end-cues[-1]["end"] > 1.35:
        rows.append((cues[-1]["end"] if cues else 0, None))
    rows[0] = (0, rows[0][1])
    cuts = []
    for k, (a, ci) in enumerate(rows):
        b = rows[k+1][0] if k+1 < len(rows) else end
        power = float(np.mean(energy[int(a*10):int(b*10)+1]))
        repeated, occurrence = flags[ci] if ci is not None else (False, 0)
        target = 1.95 if repeated or power > .74 else (2.55 if power > .43 else 3.15)
        count = max(1, round((b-a)/target))
        for j in range(count):
            t = a + (b-a)*j/count
            if j and beats:
                beat = min(beats, key=lambda p: abs(p-t))
                if abs(t-beat) < .23:
                    t = beat
            if cuts and (t-cuts[-1][0] < .95 or end-t < .95):
                if ci is not None and cuts[-1][1] is None:
                    cuts[-1] = (cuts[-1][0], ci, j, occurrence, power)
                continue
            cuts.append((t, ci, j, occurrence, power))
    shots, used, history, ranks = [], Counter(), {}, []
    action_count = Counter()
    for i, (t, ci, j, occurrence, power) in enumerate(cuts):
        stop = cuts[i+1][0] if i+1 < len(cuts) else end
        line = cues[ci]["text"] if ci is not None else ""
        # Resolve phrases before generic characters. Schedule concrete images in sung order.
        matches = []
        for pattern, actions in THEMES:
            match = re.search(pattern, line, re.I)
            if match and not any(match.start()<b and match.end()>a for a,b,_ in matches):
                matches.append((match.start(), match.end(), actions.split()))
        matches.sort()
        hits = [actions for _,_,actions in matches]
        if hits:
            cue = cues[ci]
            times = cue.get("times") or cue.get("estimatedWordTimes")
            onsets = [times[pos][0] if times and pos < len(times) else cue["start"] for pos,_,_ in matches]
            current = [k for k, onset in enumerate(onsets) if t <= onset < stop]
            choices = hits[current[0] if current else max([k for k,onset in enumerate(onsets) if onset<t] or [0])]
        elif ci is None:
            # A visual thread across an instrumental break instead of random dialogue.
            themes = [["sky","letter","journey","train","ticket","project","album","clock"],
                      ["chime","boat","camera","gift","music","carousel","arcade","chess"],
                      ["disc","boy","girl","part","reach","candle","aurora","hug"]]
            group = 0 if not i else min(2, int(t/end*3))
            seq = themes[group]
            if group == 0:
                seq = [seq[0]] + seq[1+seed%7:] + seq[1:1+seed%7]
            choices = [seq[(j+k)%len(seq)] for k in range(3)]
        else:
            # Use the surrounding mood as a placeholder until the lyric is directed.
            choices = (["music","camera","journey","ticket","carousel","arcade","gift","sky","disc","chess"]
                       if power>.65 else ["boy","girl","letter","boat","clock","album","project","chime","train","sky"])
        recent = [s["action"] for s in shots[-5:]]
        if hits and not current and all(choice in recent for choice in choices):
            choices = choices + [act for group in hits for act in group if act not in choices]
            if all(choice in recent for choice in choices):
                choices += {"sky":["clock","project"], "aurora":["chime","candle"], "leaf":["journey","album"],
                            "rain":["alone","part"],"drop":["rain","frost"]}.get(choices[0], [])
        line_key = re.sub(r"\W", "", line).lower()
        prior = history.setdefault((line_key,j), set()) if line else set()
        def score(action):
            return (action in recent[-1:], action in prior, bool(hits and current and action != choices[0]), action in recent,
                    action_count[action], choices.index(action) if hits or ci is None else (choices.index(action)*17+seed+i*7)%len(choices))
        action = min(choices, key=score)
        prior.add(action)
        sets = SETS[action].split()
        sizes = SIZES[:3] if action in WIDE else SIZES[2:] if action in CLOSE else SIZES[1:4]
        candidates = [(bg,size) for bg in sets for size in sizes]
        def cost(pair):
            bg, size = pair
            return (used[action,bg,size,action_count[action]%3], any(s["bg"] == bg for s in shots[-2:]), used[pair], size == (shots[-1]["size"] if i else ""),
                    used[bg], used[size], (candidates.index(pair)+seed+i)%len(candidates))
        bg, size = min(candidates, key=cost)
        variation = action_count[action]
        action_count[action] += 1
        used.update([(bg,size), bg, size, (action,bg,size,variation%3)])
        transition = {"project":"iris","clock":"iris","letter":"paper","train":"whip","chess":"door",
                      "arcade":"tiles","journey":"paper","heart":"iris","frost":"door"}.get(
                          action, ["cut","cut","paper","cut","door","cut","tiles","whip"][i%8])
        shots.append(dict(start=t, end=stop, cue=ci, occurrence=occurrence, action=action, bg=bg, size=size, needsDirection=bool(line and not hits),
                          move=["push","left","pull","right"][(i+seed)%4], transition=transition if i else "cut",
                          variation=variation, broken=bool(re.search("碎|裂|分开|痛|broken|break", line, re.I)), focus=[.5,.38,.62][variation%3], hero=False))
        ranks.append((action in HERO, power, stop-t, i))
    for section in range(3):
        group = [r for r in ranks if int(shots[r[-1]]["start"]/end*3)==section]
        if group:
            shots[max(group)[-1]]["hero"] = True
    return shots
