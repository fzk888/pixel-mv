"""Editable first-pass direction. A theme orders compatible actions, not just backdrops."""
import re
import hashlib
from collections import Counter
from rhythm import schedule
import coast
import y2k
import album
import winter

# Action -> sets with compatible perspective and floor, available framing.
SETS = {
    "phone": "radio-room rain-window",
    "battery": "game-town radio-room city-balcony",
    "pin": "map game-path",
    "erase": "photo-table film-collage gallery-hall",
    "counter": "clockwork-observatory game-town radio-room",
    "aurora": "aurora-rooftop ice-lake windy-terrace hilltop-ending",
    "hug": "golden-bridge river-park candle-plaza rain-city-side game-town",
    "part": "rain-city-side golden-bridge river-park mountain-bridge",
    "detail": "rain-city-side storm ice-lake windy-terrace",
    "reach": "river-park hilltop-ending rain-city-side windy-terrace",
    "alone": "storm river-park hilltop-ending game-town",
    "boy": "rain-city-side balcony-close game-town golden-bridge",
    "girl": "balcony-close hilltop-ending gallery-hall river-park",
    "candle": "candle-plaza gallery-hall memory-door clockwork-observatory",
    "music": "river-park hilltop-ending golden-bridge rain-city-side",
    "gift": "winter-cafe radio-room",
    "chess": "train-window-panorama train-cabin bus-interior",
    "camera": "mountain-bridge rooftops balcony-close game-town",
    "ticket": "game-town station golden-bridge gallery-hall",
    "leaf": "mountain-bridge autumn-winter golden-bridge windy-terrace",
    "save": "autumn-winter ice-lake ice-grotto",
    "frost": "ice-window rain-window winter-cafe",
    "snow": "ice-lake autumn-winter ice-grotto",
    "rain": "rain-city-side storm",
    "argue": "storm rain-city-side city-balcony",
    "train": "railway-autumn-winter station river-park",
    "boat": "river-park",
    "project": "cinema",
    "album": "photo-table film-collage gallery-hall",
    "journey": "game-path map",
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
for role in ("boy", "girl"):
    for pose in "walk run jump wave reach cry call sing listen shy alone letter".split():
        SETS[f"{role}.{pose}"] = SETS.get(pose, SETS[role])
for pose, scene in dict(bouquet="hug", selfie="camera", tissue="hug", hug="hug",
                        hands="hug", part="part", rush="hug", five="camera",
                        umbrella="rain", argue="argue", sorry="hug", stars="aurora").items():
    SETS[f"pair.{pose}"] = SETS[scene]

for pose in "resolve scout glide spark heart wink give cheer greet".split():
    SETS[f"boy.{pose}"] = SETS["boy"]
for pose in "blush cuddle pinky".split():
    SETS[f"pair.{pose}"] = SETS["hug"]

SETS.update({"boy.lowerPhone": SETS["boy"], "girl.tap": SETS["girl"], "boy.retract": SETS["reach"],
             "pair.warm": SETS["hug"], "boy.shiver": SETS["boy"]})

BUS_STOP = "公交站|巴士站|公车站|等公交|bus stop"
THEMES = [
    ("放下手机|收起手机", "boy.lowerPhone solo.call phone"),
    ("她(?:轻轻)?点(?:了点|开|击)屏幕|她按下静音", "girl.tap phone"),
    ("收回.{0,2}手|伸手落空", "boy.retract solo.reach reach"),
    ("捧(?:着|起)?(?:你|我|她|他)?的?(?:双手|手心|手掌)|手心.{0,3}暖|暖手|互相取暖", "pair.warm pair.hands"),
    ("体温.{0,3}(?:借|分)|相拥取暖", "pair.cuddle pair.warm"),
    ("冷得发抖|冻得发抖|打寒颤", "boy.shiver solo.shy"),
    ("拉钩|拉勾|勾勾手|勾小指", "pair.pinky pair.blush"),
    ("相视一笑|笑着牵手|相視一笑", "pair.blush pair.hands"),
    ("笑着拥抱|开心地抱|笑着相拥", "pair.cuddle pair.hug"),
    ("握紧拳|握拳|攥紧拳", "boy.resolve solo.jump"),
    ("抬手远望|举目远望", "boy.scout solo.wave"),
    ("御剑|御风|乘风飞", "boy.glide solo.jump"),
    ("眼前一亮|眼里有光|怦然心动", "boy.spark solo.shy"),
    ("比心|指尖爱心", "boy.heart solo.shy"),
    ("比耶|眨眨眼|眨眼|wink", "boy.wink solo.wave"),
    ("伸手邀请|向你伸手", "boy.give solo.reach"),
    ("欢呼|欢欣雀跃", "boy.cheer solo.jump"),
    ("抱拳|作揖", "boy.greet solo.wave"),
    ("送花|一束花|花束|玫瑰", "pair.bouquet solo.shy gift"),
    ("自拍|合照|合影", "pair.selfie camera album"),
    ("递纸巾|递给我纸巾|替我擦泪", "pair.tissue solo.cry"),
    ("拥抱|擁抱|抱紧|抱住|相拥|hug", "pair.hug hug heart"),
    ("牵着?手.{0,3}跑|牵着[你我]奔跑|一起奔跑", "pair.rush pair.hands"),
    ("牵手|牽手|手牵手|牵着.{0,2}手|手拉手", "pair.hands detail"),
    ("松开.{0,2}手|松手|放手|分手|挥别|一刀两断", "pair.part part solo.reach"),
    ("击掌|high five", "pair.five camera"),
    ("撑(?:起|开)?(?:一把)?伞|雨伞|一把伞|伞下|umbrella", "pair.umbrella rain"),
    ("吵架|争吵|爭吵|争执|拌嘴", "pair.argue argue"),
    ("道歉|对不起|對不起|原谅|sorry", "pair.sorry solo.reach"),
    ("看星|数星|看极光|看夜空|看流星", "pair.stars sky aurora"),
    ("散步|走路|漫步|脚步", "solo.walk journey"),
    ("奔跑|跑步|狂奔|飞奔", "solo.run journey"),
    ("跳跃|跳起来|蹦跳", "solo.jump arcade"),
    ("挥手|招手", "solo.wave part"),
    ("挽留|伸出.{0,2}手|别走", "solo.reach reach"),
    ("抹眼泪|擦眼泪|流泪|哭泣|哭了|落泪", "solo.cry rain alone"),
    ("接电话|接听电话|打电话|通电话", "solo.call phone"),
    ("唱歌|歌唱|演唱|麦克风|高歌", "solo.sing music"),
    ("耳机|听歌|听音乐", "solo.listen disc music"),
    ("害羞|脸红|羞涩", "solo.shy heart"),
    ("独坐|抱膝|蜷缩|独自坐", "solo.alone alone"),
    ("读信|拆信|来信|信封|那封信", "solo.letter letter"),
    ("错过|錯過|未接|无人接听|無人接聽|missed call", "phone alone letter"),
    ("甜言|蜜语|蜜語|情话|情話|告白|promise", "heart letter gift hug"),
    ("心事|心声|心聲|秘密|说不出|说出口|secret", "letter alone reach chime"),
    ("假装|假裝|装作|裝作|伪装|偽裝|pretend", "boy girl alone reach"),
    ("愿望|願望|许愿|許願|祈祷|祈禱|wish", "sky candle chime aurora"),
    ("忘记|忘記|遗忘|遺忘|forget", "album project erase frost"),
    ("晚安|失眠|睡|醒来|醒來|sleep|awake", "clock sky candle alone"),
    ("伤人|傷人|伤害|傷害|埋怨|责怪|責怪|blame|hurt", "argue heart part alone"),
    ("没电|沒電|电量|電量|充电|battery", "battery phone clock"),
    ("手机|手機|电话|電話|号码|號碼|未接|来电|來電|拨打|phone|call", "phone battery letter"),
    ("定位|坐标|座標|地图|地圖|location|gps", "pin journey"),
    ("删除|删掉|刪掉|刪除|清空|delete|erase", "erase album project"),
    ("[0-9０-９]+|[一二两兩三四五六七八九十百千万萬亿億]{2,}(?=多?[个個张張次秒分小时小時年天])", "counter clock album"),
    ("小时|小時|分钟|分鐘|秒钟|秒鐘|hours?", "clock album disc"),
    ("唱片|黑胶|黑膠|record|vinyl", "disc music chime"),
    ("极光|極光|aurora", "aurora sky camera"),
    ("渗|滲|地面|透过|透過|soil", "drop heart save"),
    ("眼泪|眼淚|泪|淚|哭|tear|cry", "rain reach drop alone"),
    ("乌云|烏雲|阴影|陰影|cloud|storm", "storm alone argue"),
    ("雨|淋|(?<![a-z])rain(?![a-z])", "rain storm drop frost"),
    ("雪|snow", "snow save aurora"),
    ("冬|冰|冷|凍|冻|winter|cold|ice", "frost save snow"),
    ("枫|楓|秋|落叶|落葉|maple|autumn|leaves", "leaf save chime"),
    ("争|吵|怒|误会|誤會|fight", "argue heart part"),
    ("心碎|破碎|裂|broken", "heart argue alone"),
    ("再见你|再見你|见一面|見一面", "reach hug detail"),
    ("分开|分開|再见|再見|离开|離開|告别|goodbye|leave", "part reach"),
    ("牵|牽|(?<!亲)手|hand", "detail part reach"),
    ("拥抱|擁抱|温暖|溫暖|怀抱|懷抱|hug|warm", "hug candle gift"),
    ("爱|愛|喜欢|喜歡|love|kiss", "hug heart music gift"),
    ("一个人|一個人|孤|独|獨|寂寞|沉默|悲|alone|lonely", "alone reach frost journey"),
    ("烛|燭|火|燃|candle|flame", "candle sky hug"),
    ("时光|時間|时间|过去|過去|昨天|从前|從前|挽回|time|yesterday", "clock album"),
    ("回忆|回憶|记忆|記憶|记得|記得|想念|想起|曾经|曾經|过往|過往|怀念|懷念|memory|remember|miss", "project album camera"),
    ("电影|電影|film|movie", "project camera"),
    ("车票|車票|票根|检票|(?<![a-z])ticket(?![a-z])", "ticket"),
    (BUS_STOP, "solo.listen solo.walk"),
    ("站台|站臺|车站|車站|列车|列車|火车|火車|电车|地铁|等车|railway|(?<![a-z])train(?![a-z])|(?<![a-z])station(?![a-z])", "train"),
    ("照片|相片|photo", "camera album project"),
    ("歌|听|聽|音乐|音樂|唱|song|music|listen", "music disc chime"),
    ("信|纸|紙|写|寫|letter|paper", "letter album reach"),
    ("河|海|湖|船|水|river|sea|boat", "boat drop music"),
    ("风|風|铃|鈴|wind", "chime leaf girl"),
    ("(?<![春夏秋冬昨今天明每])天|夜|星|梦|夢|月|(?<![极極时時])光|night|dream|sky|star", "sky aurora candle"),
    ("疏远|疏遠|距离|距離|distance", "part journey alone reach"),
    ("路|街|走|远|遠|追|迷|road|run|way", "journey solo.walk"),
    ("笑|玩|欢乐|快樂|快乐|smile|play|happy", "camera carousel gift snow")
]
SIZES = ["远景", "全景", "中景", "近景", "特写"]
WIDE = {"aurora","train","boat","sky","journey","project","arcade","carousel","storm"}
CLOSE = {"candle","gift","reach","clock","drop","detail","letter","disc","heart","chime","album","frost",
         "phone","battery","pin","erase","counter"}
HERO = {"sky","aurora","hug","project","clock","carousel","candle","journey","heart"}


def locked_cuts(song):
    counts = Counter()
    for shot in song["shots"]:
        ci, t = shot["cue"], shot["start"]
        index = min(int(t/song["energyStep"]), len(song["energy"])-1)
        yield t, ci, counts[ci], shot.get("occurrence", 0), song["energy"][index], shot.get("pace") == "beat"
        counts[ci] += 1


def plan(song, cues, title, mode="auto", bpm=None, offset=0, *, style="classic", locked=False):
    end = song["duration"]
    seed = int(hashlib.sha256((title+str(song["energy"][:100])).encode()).hexdigest()[:8], 16)
    summer = style == "coast"
    urban = style == "y2k"
    pack = {"y2k": y2k, "album": album, "winter": winter}.get(style)
    rules = pack.THEMES if pack else coast.THEMES if summer else THEMES
    cuts = list(locked_cuts(song)) if locked else schedule(song, cues, mode, bpm, offset)
    shots, used, history, ranks = [], Counter(), {}, []
    action_count = Counter()
    for i, (t, ci, j, occurrence, power, fast) in enumerate(cuts):
        stop = cuts[i+1][0] if i+1 < len(cuts) else end
        line = cues[ci]["text"] if ci is not None else ""
        # Resolve phrases before generic characters. Schedule concrete images in sung order.
        current = []
        matches = []
        for pattern, actions in rules:
            for match in re.finditer(pattern, line, re.I):
                if not any(match.start()<b and match.end()>a for a,b,_ in matches):
                    matches.append((match.start(), match.end(), actions.split()))
        if summer and not matches and "她" in line:
            pos = line.index("她")
            matches.append((pos, pos+1, ["blush", "outside", "wave"]))
        matches.sort()
        hits = [actions for _,_,actions in matches]
        if hits:
            cue = cues[ci]
            times = cue.get("times") or cue.get("estimatedWordTimes")
            onsets = [times[pos][0] if times and pos < len(times) else cue["start"] for pos,_,_ in matches]
            current = [k for k, onset in enumerate(onsets) if t <= onset < stop]
            if pack and pack is not winter and fast:
                # Save a late hook for the closer edge instead of showing it a full cut early.
                current = [k for k in current if onsets[k]-t <= stop-onsets[k] or stop-onsets[k] > .17]
            if fast:
                nearest = min(range(len(onsets)), key=lambda k: abs(onsets[k]-t))
                if abs(onsets[nearest]-t) <= min(.24,(stop-t)/2):
                    current = [nearest]
            anchor = current[0] if current else max([k for k,onset in enumerate(onsets) if onset<t] or [0])
            role = "girl" if re.search("她|女孩|女生", line) else "boy"
            hits = [[a.replace("solo.", role+".") for a in group] for group in hits]
            if rules is THEMES and role == "girl":
                # Only choose a male-specific gesture when the boy performs it.
                for k, (start, _, group) in enumerate(matches):
                    if group[0].startswith("boy.") and len(group) > 1 and group[1].startswith("solo."):
                        if not re.search(r"(?:我|他|男生|男孩)(?:向|给|对|朝|冲)(?:她|女孩|女生)$", line[:start]):
                            hits[k] = hits[k][1:]
            choices = hits[anchor]
            if style == "album" and choices[0] in ("future", "grey") and action_count[choices[0]]:
                choices = sorted(choices, key=lambda a: action_count[a])
            if pack and pack is not winter and fast and not current and onsets[0]-t > .17:
                # A late word may justify an insert, but keep earlier vocals bound.
                if not locked and cue["start"] >= stop-.17:
                    ci, line = None, ""
                hits, choices = [], pack.INTERLUDES
        elif pack:
            choices = pack.INTERLUDES
        elif summer:
            seq = coast.INTERLUDES[min(2, int(t/end*3))]
            pos = 0 if i == 0 else (seed+i) % len(seq)
            choices = [seq[(pos+k) % len(seq)] for k in range(3)] if i else [seq[0]]
        else:
            # No lyric evidence for a new location or a new relationship event.
            choices = ["music", "boy", "girl", "sky", "girl.listen" if "她" in line else "boy.listen"]
        recent = [s["action"] for s in shots[-5:]]
        if hits and not current and not pack and all(choice in recent for choice in choices):
            choices = choices + [act for group in hits for act in group if act not in choices]
            if not summer and all(choice in recent for choice in choices):
                choices += {"sky":["clock","project"], "aurora":["chime","candle"], "leaf":["journey","album"],
                            "rain":["alone","part"],"drop":["rain","frost"]}.get(choices[0], [])
        line_key = re.sub(r"\W", "", line).lower()
        prior = history.setdefault((line_key,j), set()) if line else set()
        def score(action):
            return (action in recent[-1:], action in prior, bool(hits and (current or (fast and not j)) and action != choices[0]), action in recent,
                    action_count[action], choices.index(action) if hits or ci is None else (choices.index(action)*17+seed+i*7)%len(choices))
        if pack is winter:
            action = None
            if hits:
                action, anchor = winter.choose(hits, onsets, cuts, i, recent, action_count)
            if not action:
                hits = []
                action = min(pack.INTERLUDES, key=lambda a: (a in recent, action_count[a], pack.INTERLUDES.index(a)))
        elif pack:
            # A hook gets the nearest edge, and hand-offs get a visible response.
            if style == "album" and not hits and recent[-1:] == ["cinema"] and "seats" not in recent:
                action = "seats"
            elif urban and recent[-1:] == ["pass"] and not current:
                action = "listen"
            else:
                action = min(choices, key=lambda a: (a in recent, bool(current and a != choices[0]),
                                                      action_count[a], score(a)))
                if action in recent or (hits and not current and action_count[action]):
                    pool = pack.INTERLUDES
                    action = min(pool, key=lambda a: (a in recent, action_count[a], (pool.index(a)+seed+i)%len(pool)))
                    hits = []
        else:
            action = min(choices, key=score)
        if rules is THEMES and hits and action in recent[-2:] and not current and len(shots) >= 2:
            # A long abstract cue should not bounce between the same two inserts.
            if shots[-1]["cue"] == ci and shots[-2]["cue"] == ci:
                action = role
                hits = []
        if summer and action in recent[-1:]:
            # A single visual hit can span several cuts. Flag a new insert for direction.
            action = next(a for a in coast.INTERLUDES[min(2, int(t/end*3))] if a not in recent)
            hits = []
        if urban and ci is None and title:
            if i == 0:
                action = "disc"
            elif i == 1 and shots[0]["action"] == "disc" and t < .75:
                action = "groove"
        if not i and title and pack in (album, winter):
            room = len(cuts) > 1 and cuts[1][1] == ci
            if not hits or (room and (stop >= 1 or (pack is winter and onsets[0] >= stop))):
                action, hits = "title", []
        prior.add(action)
        word = line[matches[anchor][0]:matches[anchor][1]] if hits else ""
        if pack:
            sets, sizes = [style+"/"+action], [pack.SIZES[action]]
        elif summer:
            size, *plates = coast.SCENES[action]
            sets, sizes = [f"summer{k}" for k in plates], [size]
        else:
            sets = SETS[action].split()
            sizes = SIZES[:3] if action in WIDE else SIZES[2:] if action in CLOSE else SIZES[1:4]
        if rules is THEMES and re.fullmatch(BUS_STOP, word, re.I):
            sets = ["rain-street"]
        # A reaction can change framing without teleporting to another set.
        if not hits and shots and shots[-1]["bg"] in sets:
            sets = [shots[-1]["bg"]]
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
        shots.append(dict(start=t, end=stop, cue=ci, occurrence=occurrence, action=action, bg=bg, size=size, needsDirection=not hits and action != "title",
                          pace="beat" if fast else "narrative", keyword=word,
                          move=["push","left","pull","right"][(i+seed)%4], transition=transition if i and not fast else "cut",
                          variation=variation, broken=bool(re.search("碎|裂|分开|痛|伤害|伤人|埋怨|hurt|broken|break", line, re.I)), focus=[.5,.38,.62][variation%3], hero=False))
        if pack:
            if action in pack.WORDS and word:
                shots[-1]["display"] = word
            if not locked:
                prev = recent[-1] if recent else None
                shots[-1]["transition"] = "cut"
                if style == "winter" and i and stop-t >= .55:
                    shots[-1]["transition"] = winter.TRANSITIONS.get(action, "cut")
                if style == "album" and stop-t >= .55:
                    if prev in ("snap", "selfie", "focus"):
                        shots[-1]["transition"] = "shutter"
                    elif prev in ("book", "calendar", "wallet"):
                        shots[-1]["transition"] = "page"
        if action=="phone" and re.search("未接|无人接听|無人接聽|不.{0,3}(拨|撥|打)|missed call",line,re.I):
            shots[-1]["missed"] = True
        if locked:
            old = song["shots"][i]
            if old.get("transition") not in (None, "cut", "cloud", "shutter", "whip", "iris",
                                              "spark", "lantern", "petal", "door", "page", "paper", "tiles"):
                # A project-specific renderer is not copied on restyle.
                shots[-1].update(transition="cut", replacedTransition=old["transition"])
            elif "transition" in old:
                shots[-1]["transition"] = old["transition"]
            for field in ("start", "end", "hero", "move", "pace"):
                if field in old:
                    shots[-1][field] = old[field]
        hero = action in (pack.HERO if pack else coast.HERO if summer else HERO) or action.startswith("pair.")
        ranks.append((hero, power, stop-t, i))
    if locked:
        return shots
    for section in range(3):
        group = [r for r in ranks if int(shots[r[-1]]["start"]/end*3)==section]
        if group:
            shots[max(group)[-1]]["hero"] = True
    return shots
