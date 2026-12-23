"""Winter scenes and prop cues. Choose close-ups and follow-through from the current cue."""
import re

SIZES = {
    "title": "远景", "map": "全景", "count": "近景", "ticket": "特写",
    "clock": "特写", "ski": "全景", "wait": "中景", "sad": "近景",
    "emo": "特写", "rain": "全景", "plane": "近景", "phone": "特写",
    "message": "中景", "game": "全景", "burst": "远景", "turn": "近景",
    "gaze": "特写", "city": "全景", "dissolve": "中景", "ripple": "特写",
    "sunset": "远景", "offer": "中景", "catch": "近景", "run": "全景",
    "snowball": "远景", "globe": "特写", "look": "近景", "smile": "特写",
    "together": "中景", "scroll": "远景", "stream": "全景", "carriage": "中景",
    "cable": "近景", "park": "全景", "fair": "远景", "cocoa": "近景",
    "highfive": "中景", "lights": "远景", "bench": "中景", "finale": "远景",
}
THEMES = [
    (r"车票|检票|票根|门票|ticket", "ticket burst carriage"),
    (r"滑雪|雪板|雪场|skiing", "ski game snowball"),
    (r"水晶球|雪球灯|礼物|纪念|珍藏|回忆|gift", "globe together fair"),
    (r"长椅|相拥|拥抱|依靠|拥着|依偎|hug", "bench lights together"),
    (r"抵达|终点|最后一站|到站|归途|回家", "finale burst carriage"),
    (r"闯关|游戏|game", "game snowball"),
    (r"雪球|雪人|雪仗|堆雪", "snowball together look"),
    (r"雪花|下雪|初雪|冬天|冬日|白雪|winter|snow", "snowball city scroll together"),
    (r"缆车|索道|吊厢", "cable scroll"),
    (r"车窗|窗上|雾气|透明|擦去|玻璃|window", "dissolve ripple carriage"),
    (r"车厢|靠窗|座位", "carriage scroll"),
    (r"车站|站台|等车|等你|等待|station", "wait burst city"),
    (r"火车|列车|铁轨|地铁|出发|train", "burst scroll carriage city"),
    (r"地图|路线|坐标|导航|距离|远方|map", "map count scroll"),
    (r"公里|千米|路程|多远|kilometres?|kilometers?|km", "count map scroll"),
    (r"emo", "emo rain sad wait"),
    (r"孤单|难过|眼泪|失去|分开|再见|孤独|寂寞|伤心|失落|alone", "sad wait rain"),
    (r"下雨|阴天|雨中|乌云|rain", "rain sad wait"),
    (r"纸飞机|飞机|写信|寄给|思念|想念|想你|letter", "plane message phone"),
    (r"手机|电话|短信|消息|来电|phone", "phone message gaze"),
    (r"回头|转身|遇见|相遇|见到|转角|遇到", "turn gaze smile"),
    (r"眼神|对视|看着|眼睛|目光|看见|凝望|凝视", "gaze smile look ripple"),
    (r"世界|街道|城市|街角|city", "city burst scroll"),
    (r"日落|晚霞|黄昏|夕阳|落日|sunset", "sunset offer run"),
    (r"放手|松开|错过|离开|告别|失恋", "sad wait rain"),
    (r"伸手|邀请|牵着|牵起|牵手|拉手|手心|双手|握紧|hands?", "offer catch run"),
    (r"跑向|奔跑|奔赴|奔向|追赶|去找你|run", "run city scroll"),
    (r"\bmy you\b|\bwith you\b|相恋|恋爱|在一起", "together snowball highfive cocoa"),
    (r"心动|喜欢|爱你|心跳|比心|love", "look smile together"),
    (r"害羞|笑容|微笑|笑脸|smile", "smile gaze look"),
    (r"约定|拉钩|相伴|一起|陪你|永远|together", "together catch highfive"),
    (r"雪山|山川|山顶|远山|山峰|山脉|mountain", "scroll cable stream"),
    (r"河流|溪流|河水|湖面|大河|river", "stream carriage scroll"),
    (r"游乐园|乐园|摩天轮|游乐场|公园|park", "park fair highfive lights"),
    (r"旋转木马|木马|旋转|carousel", "fair park"),
    (r"可可|咖啡|热饮|奶茶|暖手|暖和|cocoa|coffee", "cocoa turn smile"),
    (r"击掌|庆祝|欢呼|胜利", "highfive lights fair"),
    (r"时光|时间|光阴|岁月|时钟|秒针|钟声|\btime\b", "clock bench globe finale"),
    (r"灯火|烟花|焰火|灯光|星光|夜空|夜晚|fireworks?", "lights park cable"),
]
INTERLUDES = "city ticket burst plane phone message game ski scroll stream dissolve carriage cable sunset wait globe bench".split()
HERO = set("sunset burst together cable park lights finale bench globe ski snowball".split())
WORDS = {"emo"}
TRANSITIONS = {"turn": "cloud", "ripple": "spark", "scroll": "petal", "bench": "lantern", "fair": "lantern"}


def props(cues):
    text = " ".join(c["text"] for c in cues)
    distance = re.search(r"(?<![.\d])(\d{1,3})\s*(?:公里|千米|km)", text, re.I)
    return {
        "station": "雪站",
        "distanceKm": int(distance[1]) if distance else None,
        "message": "下雪啦！" if re.search("雪|snow", text, re.I) else "在吗？",
    }


# Before a lyric lands, show its setup instead of spoiling the payoff.
LEAD = {
    "burst": ["ticket"], "count": ["map"],
    "emo": ["wait", "sad", "rain"], "sad": ["wait", "rain"],
    "gaze": ["turn", "message"], "park": ["cable"],
    "lights": ["park"], "cocoa": ["turn"], "dissolve": ["city"],
}


def choose(groups, onsets, cuts, i, recent, counts):
    """Locate a sung word on its closest cut within this line, then advance the action."""
    ci = cuts[i][1]
    left = right = i
    while left and cuts[left-1][1] == ci:
        left -= 1
    while right+1 < len(cuts) and cuts[right+1][1] == ci:
        right += 1
    edges = [min(range(left, right+1), key=lambda j: abs(cuts[j][0]-at)) for at in onsets]
    k = max((j for j, edge in enumerate(edges) if edge <= i), default=0)
    choices = groups[k]
    first = choices[0]
    delta = i - edges[k]
    lead = LEAD.get(first, [])
    if delta < 0 and lead:
        choices = lead
    elif recent[-1:] == ["offer"] and first == "offer":
        return "catch", k
    elif delta == 0 and first not in recent[-2:]:
        return first, k
    elif delta < 0:
        return None, k
    candidates = [a for a in choices if a not in recent[-3:]]
    if not candidates:
        return None, k
    return min(candidates, key=lambda a: (counts[a], choices.index(a))), k
