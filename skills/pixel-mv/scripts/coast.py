"""Summer direction. Each action has a compatible plate, framing and optional alternate plates."""

# Plate indices are quadrants of four scenery boards, in reading order.
SCENES = {
    "sea": ("远景", 0), "rules": ("特写", 11), "outside": ("中景", 2),
    "notice": ("近景", 1, 3, 9), "wave": ("全景", 2, 3, 8),
    "dune": ("远景", 4), "shower": ("远景", 5), "ripples": ("特写", 6),
    "ticket": ("特写", 11, 7), "train": ("全景", 7), "clock": ("特写", 11),
    "meet": ("全景", 3, 2), "daisy": ("中景", 8, 3), "blush": ("近景", 8, 9),
    "soda": ("特写", 9), "selfie": ("中景", 12, 3, 8, 14),
    "thread": ("特写", 11), "memo": ("中景", 10, 11), "hands": ("近景", 3, 12, 14),
    "tape": ("特写", 11, 10), "phones": ("中景", 10, 9), "duet": ("近景", 9),
    "bars": ("特写", 11), "bloom": ("近景", 8), "scent": ("中景", 8, 3),
    "breath": ("近景", 12, 0), "nerve": ("特写", 11), "rush": ("全景", 12),
    "spread": ("特写", 0, 8), "route": ("特写", 11), "thought": ("中景", 10),
    "rain": ("全景", 13), "roof": ("远景", 14), "fog": ("远景", 15),
    "hug": ("近景", 15),
}

# More specific phrases precede broad matches. The order of words, not of
# these rules, determines the active subject at each cut.
THEMES = [
    ("沙漠|沙丘|荒漠|desert", "dune shower"),
    ("雨来|雨后|雨過|雨过", "shower ripples"),
    ("撑伞|雨伞|下雨|雨天|雨|(?<![a-z])rain(?![a-z])", "rain ripples"),
    ("烟雾|雾|霧|灯塔|迷茫|fog", "fog sea"),
    ("屋顶|天台|夕阳|日落|星空|sunset", "roof sea"),
    ("海边|海风|海岸|大海|海|浪花|ocean|sea", "sea breath fog"),
    ("水洼|水面|涟漪|水滴|泪", "ripples"),
    ("牵.{0,3}跑|奔跑|跑|run", "rush"),
    ("牵手|牵着|握住|手心|手拉手", "hands"),
    ("拥抱|抱紧|抱住|相拥|hug", "hug"),
    ("挥手|招手|再见|挥别", "wave"),
    ("遇见|相遇|碰面|见面|出现|遇到|meet", "meet wave"),
    ("送花|花束|雏菊|玫瑰|礼物", "daisy bloom"),
    ("气味|花香|香气|味道|清香", "scent breath"),
    ("花瓣|风吹|飘散|吹散", "spread breath"),
    ("开花|绽放|花|flower", "bloom daisy spread"),
    ("车票|票根|检票|(?<![a-z])ticket(?![a-z])", "ticket"),
    ("车站|站台|电车|火车|列车|(?<![a-z])train(?![a-z])|(?<![a-z])station(?![a-z])", "train clock"),
    ("时间|时钟|钟声|延误|迟到|等待|等到(?!雨)|clock|time", "clock"),
    ("旅行|远方|地图|路线|出发|旅程|travel", "route"),
    ("合照|合影|自拍|拍照|selfie", "selfie memo"),
    ("相片|照片|回忆|记忆|从前|photo", "memo thought selfie"),
    ("汽水|冰块|夏天|夏日|咖啡|碰杯|summer", "soda wave sea"),
    ("剪不断|剪断|剪刀|红线|牵挂|缘分", "thread memo hands"),
    ("标准外|意外|例外|窗外", "outside rules"),
    ("标准|规则|计划|清单|约定", "rules outside"),
    ("磁带|录音|唱片|tape", "tape bars"),
    ("耳机|听歌|听见|听到|音乐|歌声|music", "phones duet tape bars"),
    ("合唱|一起听|分享", "duet phones"),
    ("声音|音符|节拍|旋律|心跳", "bars duet"),
    ("耳边|上瘾|成瘾", "tape phones duet bars"),
    ("神经|脉络|心电", "nerve bars"),
    ("期待|盼望|希望", "notice meet daisy blush"),
    ("遍布|散开|扩散", "spread nerve route"),
    ("分心|思念|想起|想你|想念|怀念|miss", "thought memo"),
    ("脸红|害羞|微笑|笑容|心动|喜欢", "blush notice daisy"),
    ("女孩|女生|姑娘", "wave blush outside"),
    ("男孩|男生|抬头|看见|目光", "notice breath"),
    ("呼吸|风|陽光|阳光|空气", "breath spread"),
]
HERO = {"sea", "roof", "hug", "rush", "daisy", "rain", "selfie"}
INTERLUDES = [
    "sea breath notice wave spread outside thought".split(),
    "sea notice breath spread thought outside wave".split(),
    "spread thought notice roof wave breath sea".split(),
]
