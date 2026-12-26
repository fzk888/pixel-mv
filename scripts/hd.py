"""Direct the HD cast from timed lyric phrases. Keep all staging editable."""
from collections import Counter
import hashlib
import json
import math
from pathlib import Path
import re


SCRIPTS = ("scenes", "motion", "together", "performance", "world", "player")
ASSETS = Path(__file__).resolve().parents[1]/"assets"/"hd"
RIGS = json.loads((ASSETS/"rigs.json").read_text(encoding="utf-8"))

# Specific verbs take priority over broad mood or location words. Each match
# retains the actual word and time, so art direction can audit the choice.
RULES = [
    ("shoulder", r"搭[上着住]?肩|搭.{0,4}肩膀|靠.{0,5}肩|依偎|lean on|shoulder"),
    ("ring", r"戒指|指环|钻戒|wedding ring"),
    ("ring", r"求婚|proposal"),
    ("gift", r"礼物|禮物|礼盒|送礼|present\b|\bgifts?\b"),
    ("bouquet", r"送花|花束|一束花|玫瑰|bouquet"),
    ("five", r"击掌|擊掌|拍手|high[ -]?five"),
    ("selfie", r"自拍|合照|合影|selfie"),
    ("hug", r"相拥|拥抱|擁抱|抱住|抱紧|抱着[我你她他]|在一起|结婚|結婚|\bhugs?\b|marry"),
    ("hands", r"牵.{0,3}手|牽手|手牵手|手拉手|hand in hand|hold.+?hand"),
    ("fight", r"争吵|吵架|生气|赌气|误会|拌嘴|争执|冷战|argue|angry"),
    ("part", r"放手|松开|松手|分手|挥别|告别|再见(?!你|到)|离开|goodbye|break up"),
    ("hold", r"别走|挽留|拉住|抓住|don't go"),
    ("cry", r"流泪|眼泪|淚|落泪|泪[水痕]|哭|忍泪|\btears?\b|crying"),
    ("letter", r"(?:(?:写|寄|送|拆|回).{0,5}信(?!息|号)|信封|来信|情书|信纸|一封信|\bletters?\b)"),
    ("power", r"没电|沒電|电量|充电|battery"),
    ("message", r"消息|回信|来电|聊天|短信|手机|电话|拨打|接听|未接|打给|简讯|[Mm]essage|phone|text me"),
    ("photo", r"相片|照片|相机|相册|合影|回忆|记忆|photo|memory|memories"),
    ("wish", r"愿望|許願|许愿|祈祷|wish"),
    ("stars", r"星光|星星|流星|星空|星辰|月亮|moon|\bstars?\b"),
    ("shy", r"脸红|臉紅|害羞|羞涩|blush"),
    ("nerves", r"紧张|慌张|心慌|nervous"),
    ("smile", r"微笑|大笑|笑|开心|開心|快乐|快樂|smil(?:e|ing)|happy"),
    ("broken", r"心碎|破碎|心痛|心裂|broken heart|heartbreak"),
    ("dialogue", r"你说的话|说话|对话|告白|说爱|情绪|talking"),
    ("lonely", r"独自|一个人|孤独|寂寞|伤心|难过|不舍|悲伤|alone|lonely|sad\b"),
    ("heart", r"心动|心跳|比心|爱心|爱情|喜欢你|喜欢我|我爱你|愛你|love|heart"),
    ("hug", r"陪伴|陪着|有你在|不能没有你|我们俩|together"),
    ("jump", r"跳跃|跳起来|转圈|起舞|跳舞|dance|jump"),
    ("wave", r"挥手|招手|打招呼|hello"),
    ("run", r"奔跑|狂奔|飞奔|追赶|running"),
    ("walk", r"漫步|走路|脚步|散步|走过|walking"),
    ("music", r"唱片|黑胶|音乐|音乐盒|唱歌|首歌|旋律|耳机|麦克风|music|vinyl|song|melody"),
    ("time", r"小时|时钟|闹钟|分钟|秒钟|醒来|时间|时光|\bhours?\b|clock|time\b"),
    ("sleep", r"晚安|睡着|睡觉|不眠|不休息|失眠|sleep"),
    ("cat", r"小猫|猫咪|橘猫|\bcat\b"),
    ("dog", r"小狗|柯基|狗狗|\bdog\b|puppy"),
    ("bird", r"小鸟|麻雀|飞鸟|bird"),
    ("friends", r"同学|朋友们|大家一起|伙伴|朋友|friends?"),
    ("game", r"游戏|闯关|通关|过关|街机|game|arcade"),
    ("aurora", r"极光|極光|aurora"),
    ("cloud", r"乌云|烏雲|阴云|阴影|storm|cloud"),
    ("rain", r"下雨|雨|淋湿|\brain(?:y|ing)?\b"),
    ("snow", r"下雪|雪花|雪地|雪|冬天|snow|winter"),
    ("leaves", r"枫叶|楓葉|秋末|落叶|秋天|枫|autumn|maple"),
    ("sea", r"大海|海风|海边|海浪|海洋|沙滩|帆船|ocean|\bsea\b|beach"),
    ("flower", r"花店|花园|花开|鲜花|花朵|flower"),
    ("sky", r"天空|夜空|天亮|日出|日落|黄昏|天黑|夜晚|夕阳|晚霞|sunset|sunrise|sky"),
    ("holiday", r"圣诞|聖誕|christmas"),
]

# Drawing codes are resolved through the shipped catalog. Variations choose a
# new composition or a different phase, never a new place just to fill a beat.
FACES = {
    "smile": ("微笑", "大笑", "眨眼"), "shy": ("惊讶", "害羞", "微笑"),
    "nerves": ("疑惑", "慌张", "害羞"), "cry": ("失落", "忍泪", "落泪"),
    "dialogue": ("疑惑", "惊讶", "期待"), "fight": ("赌气", "生气", "无语"),
    "lonely": ("疑惑", "失落", "忍泪"), "broken": ("惊讶", "失落", "痛哭"),
    "heart": ("微笑", "期待", "害羞"), "wish": ("微笑", "期待", "大笑")
}
PAIR = {"bouquet":"送花", "part":"挥手告别", "hold":"拉袖挽留", "fight":"争吵"}
SOLO = {"cry":"擦泪", "hold":"挽留", "run":"奔跑", "walk":"迈步", "sleep":"抱膝",
        "wave":"挥手", "lonely":"低头", "jump":"欢跳", "shy":"害羞"}
MOTIONS = {"hands":"walk", "message":"message", "power":"message", "gift":"handoff",
           "shoulder":"shoulder", "selfie":"selfie", "letter":"letter",
           "five":"highFive", "jump":"spin", "hug":"together", "wish":"star"}
PLACES = {
    "classic": ("city", "garden", "street", "room", "shore"),
    "winter": ("street", "sky", "room", "city", "garden"),
    "coast": ("shore", "garden", "city", "room", "sky"),
    "album": ("room", "street", "garden", "city", "shore"),
    "y2k": ("music", "city", "burst", "room", "street")
}
SIZES = {"远景":.205, "全景":.312, "中景":.422, "近景":.55, "特写":.68}
NAMES = {(key.split("/")[0], key.split("/")[1].split("-")[-1],
          key.split("/")[1].split("-")[0]):key for key in RIGS["sprites"]}


def sprite(group, pose, role=""):
    if group in ("视角", "表情", "单人"):
        return NAMES[group, pose, role]
    return next(k for k in RIGS["sprites"] if k.startswith(group+"/") and k.endswith("-"+pose))


def matches(cue):
    found = []
    times = cue.get("times") or cue.get("estimatedWordTimes")
    line = cue["text"]
    for kind, pattern in RULES:
        for match in re.finditer(pattern, line, re.I):
            i, j = match.span()
            if re.search(r"(?:没有|不再|别再|从不|没能|不要|从未|没)[了过]?$",line[:i]):
                continue
            if any(a < j and i < b for _, _, _, a, b in found):
                continue
            when = times[i][0] if times else cue["start"]+(cue["end"]-cue["start"])*i/len(line)
            found.append((kind, match[0], when, i, j))
    return found


def stage(style, kind, line, seed, count, accent):
    festival = bool(re.search("圣诞|聖誕|christmas", line, re.I))
    weather = next((event for event,pattern in [
        ("rain", "下雨|雨天|雨中|雨滴|雨水|淋雨|rain"), ("snow", "雪|snow"), ("leaves", "秋|枫|落叶|maple")
    ] if re.search(pattern,line,re.I)), "")
    if kind in ("cloud", "rain", "leaves", "snow"):
        weather = kind
    if not weather and style=="winter":
        weather = "snow"
    night = festival or kind in ("aurora", "sleep") or re.search("夜|天.{0,3}黑|星星|月亮|晚安|moon|night",line,re.I)
    light = "night" if night or style=="y2k" else "dusk" if re.search("日落|黄昏|夕阳|晚霞|sunset",line,re.I) else (
        "day" if style in ("coast","winter") or kind in ("sky","sea") else "dusk")
    choices = PLACES[style]
    place = {"letter":"desk", "photo":"album", "selfie":"street", "message":"room",
             "power":"room", "sleep":"window", "music":"music", "time":"room", "sky":"sky",
             "stars":"cosmos", "game":"game",
             "wish":"sky", "aurora":"sky", "leaves":"garden", "flower":"garden",
             "rain":"city", "cloud":"city", "holiday":"street", "sea":"shore",
             "nerves":"burst", "dialogue":"burst", "shy":"room", "shoulder":"sky",
             "smile":"burst", "ring":"jewel", "gift":"room", "cat":"garden",
             "friends":"street", "bird":"garden", "dog":"shore", "heart":"burst",
             "broken":"burst", "jump":"shore" if style=="coast" else "garden"}.get(kind,choices[seed%len(choices)])
    if count and kind in ("message","selfie","gift","smile","shy","shoulder","hug","fight","friends"):
        place = {"message":"city", "selfie":"garden", "gift":"street", "smile":"garden",
                 "shy":"burst", "shoulder":"city", "hug":"shore", "fight":"room", "friends":"garden"}[kind]
    if kind=="message" and re.search("我们|互相|聊天|聊几句|互发|回复|回消息",line):
        place="split"
    if kind in ("walk","run","hands","five") and place in ("room","music","burst"):
        place="shore" if style=="coast" else "street"
    if kind in ("walk","run","hands") and re.search("海|河|湖|岸|沙滩",line):
        place="shore"
    return dict(style=style, place=place, light=light, weather=weather, feature=kind,
                seed=seed, festival=festival, accent=round(accent,5))


def single(name,x,y,scale,**more):
    return dict(sprite=name,keys=[[0,x,y,round(scale,4)]],**more)


def course(seed, take, span):
    """One playable-looking path per phrase. Reprises run the other way."""
    keys=[]
    for n in range(8):
        x=94+n*110+round(13*math.sin(seed+2.9*n))
        y=245+round(94*math.cos(seed*.71+n*1.44)+24*math.sin(seed+n*2.6))
        keys.append([round(span*n/8.82,6),960-x if take%2 else x,y,.31])
    return keys


def reaction(role,kind,x,duration,at,other=False):
    names = FACES[kind]
    if other and kind=="fight":
        names = ("疑惑","无语","赌气")
    elif other:
        names = ("期待","眨眼","大笑")
    start, peak, after = [sprite("表情",pose,role) for pose in names]
    hit = at+min(.26,.46*(duration-at)) if other else at
    end = hit+.63*(duration-hit)
    return single(start,x,577,1.07 if other else 1.1,changes=[[round(hit,5),peak],[round(end,5),after]])


def extra(start, end, x, y, scale, at, **kwargs):
    return single("配角/"+start,x,y,scale,changes=[[round(at,5),"配角/"+end]],shadow=True,**kwargs)


def cast(kind, line, role, count, view, x, z, span, hit, world):
    """Keep all layers on their performance clock, even on a reverse angle."""
    person = "girl" if role=="女生" else "boy"
    delay = hit+min(.18,.5*(span-hit))
    pair = bool(re.search("我和你|两人|一起|你和我|我们|彼此|双方|互相", line))
    other = "男生" if role=="女生" else "女生"
    floor = 418
    def motion(key, px, size, **kw):
        return dict(motion=key, keys=[[0,px,floor,round(size,4)]], duration=span, hit=hit, **kw)
    def body(who,pose,px=x,size=z):
        return single(sprite("单人",pose,who),px,floor,size,shadow=True)
    def bounce(layer, height):
        _,X,Y,S = layer["keys"][0]
        layer["keys"] = [[0,X,Y,S,-4],[hit*.6,X+12,Y,S,7],[hit,X,Y-height,S,2],
                         [hit+.56*(span-hit),X-11,Y,S,-6],[span,X,Y,S,0]]
        return layer

    if kind in FACES and (kind not in ("fight","cry","heart","broken","lonely","wish") or count%2):
        if pair or kind in ("dialogue","fight"):
            return [reaction(role,kind,310,span,hit),reaction(other,kind,656,span,hit,True)]
        return [reaction(role,kind,x,span,hit)]
    if kind in ("heart","broken"):
        states=("12-爱心-欢喜","12-爱心-心碎")
        if kind=="heart":
            return [bounce(single("配角/"+states[0],x,400,.56,shadow=True),57)]
        return [bounce(extra(*states,x,410,.62,hit),38)]
    if kind=="ring":
        return [motion("jewel",x,.96 if view%2==0 else .71)]
    if kind=="game":
        return [motion("star",x,.52)]
    if kind=="stars":
        return [motion("star",x,1.07), dict(motion="star",keys=[[0,x-201,342,.52]],speed=1.3),
                dict(motion="star",keys=[[0,x+208,362,.48]],speed=.88)]
    if kind=="time":
        return [bounce(extra("11-闹钟-打盹","11-闹钟-响铃",x,411,.52,hit),49)]
    if kind=="friends":
        return [extra("01-眼镜男生-扶包","01-眼镜男生-挥手",x-185,395,z*.86,hit),
                extra("02-短发女生-抱书","02-短发女生-指路",x+183,399,z*.87,delay),
                body(role,"回头" if count%2 else "挥手")]
    if kind in ("cat","dog","bird"):
        pet = {"cat":("05-橘猫-端坐","05-橘猫-扑跳"), "bird":("08-麻雀-鸣叫","08-麻雀-展翅"),
               "dog":("06-柯基-歪头","06-柯基-奔跑")}[kind]
        direction=1 if kind=="cat" else -1
        p=extra(*pet,x-128*direction,433,.25,hit)
        p["keys"]=[[0,x-128*direction,433,.25],[hit,x-128*direction,433,.25],
                   [hit+(span-hit)*.55,x-61*direction,348,.25],[span,x+12*direction,428,.25]]
        return [body(role,"回头",x+100*direction,z),p]
    if kind=="photo":
        pose=sprite("双人","自拍" if count%2 else "牵手同行") if pair else "视角/"+role+"-四分之三侧面"
        return [dict(sprite=pose,keys=[[0,x+31,420,.32,8],[hit,x,405,.41,-4],[span,x,405,.41,-4]])]
    if kind in ("rain","cloud","snow","leaves","flower","sea","sky","aurora","holiday"):
        layers=[single("视角/"+role+("-背面" if kind in ("sky","aurora") else "-四分之三侧面"),
                       x,418,z,shadow=True,changes=[[hit,"视角/"+role+("-正侧面" if count%2 else "-正面")]])]
        if kind in ("rain","cloud"):
            cloud=single("配角/09-天气云-下雨",x+193,186,.28,at=hit)
            cloud["keys"]=[[0,x+193,103,.09,-7],[(span-hit)*.47,x+123,176,.31,4],[span,x+93,161,.27,0]]
            layers.append(cloud)
        if kind=="flower":
            layers=[extra("03-花店店主-捧花","03-花店店主-递花",x-119,411,z,hit),body("女生","害羞",x+113)]
        if kind=="holiday":
            layers=[motion("winter",x,min(.56,z*1.33))]
        if kind in ("aurora","sea") and pair:
            layers=[motion("shoulder",x,z)]
        return layers
    if kind in PAIR:
        pose=sprite("双人",PAIR[kind])
        layer=single(pose,x,floor,z,shadow=True)
        if kind in ("fight","hold"):
            layer["changes"]=[[delay,sprite("双人","冷战" if kind=="fight" else "拉袖挽留")]]
            if kind=="hold":
                layer["sprite"]=sprite("双人","挥手告别")
        if kind=="bouquet":
            layer["changes"]=[[delay,sprite("双人","摸头")]] if count else []
        return [layer]
    if kind in MOTIONS:
        key=MOTIONS[kind]
        if kind=="five" and world["style"]=="winter":
            key="winter"
        if kind=="jump" and role=="男生":
            return [bounce(body(role,"欢跳",x,min(z,.46)),52)]
        if kind=="hug" and count%2:
            return [motion("shoulder",x,z)]
        if kind=="shoulder" and count%2:
            return [motion("together",x,z)]
        if kind=="wish":
            return [single("视角/"+role+"-背面",x-99,floor,min(.27,z),shadow=True),
                    motion("star",x+70,.61)]
        if kind=="letter":
            return [motion(key,x,.86 if view%2==0 else .68)]
        if kind=="gift":
            return [motion(key,x,min(.53,z),prop="gift",role=person)]
        if kind in ("message","power"):
            if pair or re.search("聊天|聊几句|互发|回复|回消息",line):
                a=motion(key,267,min(.47,z),role=person)
                b=motion(key,693,min(.47,z),role="boy" if person=="girl" else "girl")
                b["hit"]=delay
                return [a,b]
            return [motion(key,x,z,role=person)]
        if key=="winter":
            return [motion(key,x,min(.68,z*1.31))]
        if kind in ("selfie","five") and re.search("朋友|同学|大家|伙伴|friends?",line,re.I):
            return [extra("01-眼镜男生-扶包","01-眼镜男生-挥手",x-253,393,.31,hit*.74),
                    extra("02-短发女生-抱书","02-短发女生-指路",x+246,402,.32,delay),
                    motion(key,x,min(.44,z))]
        if kind=="hands":
            return [motion(key,x,min(.49,z))]
        return [motion(key,x,min(.50,z))]
    if kind in SOLO:
        if kind in ("run","walk"):
            key="sprint" if kind=="run" else "stride"
            return [motion(key,480,min(.37,z),role=person,flip=role=="女生")]
        if kind=="cry":
            actor=body(role,"低头")
            actor.update(changes=[[hit,sprite("单人","擦泪",role)]])
            return [actor]
        return [body(role,SOLO[kind])]
    if kind=="instrumental":
        # No invented story during a break. Let the sound drive the object.
        if count%4==1:
            layer=single("陈设/低音音箱",x,416,.48)
            layer["keys"]=[[0,x,416,.46,-5],[hit,x,416,.56,3],[span,x,416,.48,-3]]
            return [layer]
        if count%4==2:
            return [single("陈设/镭射光盘",x,251,.53,anchor=[360,360],spin=-127)]
        if count%4==3:
            return [single("陈设/唱片箱",x,410,.48),
                    dict(sprite="陈设/黑胶唱片",anchor=[360,360],spin=74,
                         keys=[[0,x-55,318,.21],[hit,x+13,190,.33],[span,x+45,240,.32]])]
    if kind in ("instrumental","music"):
        return [single("陈设/黑胶唱片",x,261,.47,anchor=[360,360],spin=81)]
    # A neutral turn is a placeholder. Do not silently invent a relationship.
    turn=["四分之三侧面","正侧面","正面","背面"]
    return [single("视角/"+role+"-"+turn[(count+1)%4],x,floor,z,shadow=True,
                   changes=[[hit,"视角/"+role+"-"+turn[count%4]]])]


def framed_camera(layers, desired):
    """Fit the director's upright cast between the hairline and caption margin.

    Include the worst push/pan from player.js. A follow-up camera is composed
    from the actual poses, not a universal head height or a single foot point.
    """
    boxes = []
    for layer in layers:
        motion=layer.get("motion")
        rig=RIGS["motions"][motion] if motion else RIGS["sprites"][layer["sprite"]]
        ax,ay=layer.get("anchor",rig.get("base",(0,0)))
        l,t,r,b=rig["bounds"]
        if layer.get("flip"):
            l,r=2*ax-r,2*ax-l
        for _,x,y,z,*_ in layer["keys"]:
            dx=457 if motion=="walk" else 0
            boxes.append((x+(l-ax-dx)*z,y+(t-ay)*z,x+(r-ax+dx)*z,y+(b-ay)*z))
    xs,ys,xe,ye=zip(*boxes)
    left,top,right,bottom=min(xs),min(ys),max(xe),max(ye)
    zoom=max(1,round(min(desired,390/((bottom-top)*1.062),884/((right-left)*1.062+43)),3))
    # Keep the floor below the action without putting feet behind the text.
    cy=270+(bottom-270)*1.062-158/zoom
    return [round((left+right)/2),round(cy),zoom]


def plan(song, cues, title, mode="auto", bpm=None, offset=0, *, style="classic", locked=False, environment=False):
    from director import locked_cuts
    from rhythm import schedule
    cuts = list(locked_cuts(song)) if locked else schedule(song,cues,mode,bpm,offset)
    ends = [c[0] for c in cuts[1:]] + [song["duration"]]
    seed = int.from_bytes(hashlib.sha256((title+str(song["energy"][:100])).encode()).digest()[:3],"big")
    groups, used, shots = [], Counter(), []
    # Cut times are independent of performance boundaries. On quick cuts, carry
    # a phrase forward until a new timed verb earns its own action.
    i = 0
    while i < len(cuts):
        start,ci,*_ = cuts[i]
        stop = i+1
        while ci is not None and stop<len(cuts) and cuts[stop][1]==ci:
            stop+=1
        cue = cues[ci] if ci is not None else None
        line = cue["text"] if cue else ""
        hits = matches(cue) if cue else []
        if hits:
            primary = hits[0]
            choices = [primary]
            for h in hits[1:]:
                if h[0]==primary[0] or (h[0] in MOTIONS and MOTIONS[h[0]]==MOTIONS.get(primary[0])):
                    continue
                if h[0] in (*MOTIONS,*FACES,*PAIR,"game") and abs(h[2]-primary[2])>.85:
                    choices.append(h)
                    break
            choices.sort(key=lambda h:h[2])
            if len(choices)>1 and stop>i+1:
                split = min(range(i+1,stop),key=lambda j:abs(cuts[j][0]-choices[1][2]+.34))
                if cuts[split][0]-start>=.55 and ends[stop-1]-cuts[split][0]>=.55:
                    groups.append((i,split,line,choices[0]))
                    i,primary = split,choices[1]
        else:
            primary=("neutral" if cue else "instrumental","",start+(ends[stop-1]-start)*.46,0,0)
        groups.append((i,stop,line,primary))
        i = stop

    lighting=None
    for number,(first,stop,line,(kind,word,when,pos,_)) in enumerate(groups):
        start, end=cuts[first][0], ends[stop-1]
        span=round(end-start,6)
        take=used[kind]
        used[kind]+=1
        unique=seed+7919*number
        role="女生" if re.search("她|女孩|女生|姑娘",line[:pos+1]) else "男生"
        # A second verb alone does not change the speaker of the same line.
        speaker=cuts[first][1]
        if not re.search("她|他|我|女孩|男孩|男生|女生",line) and ((speaker or 0)+seed)%2:
            role="女生"
        if kind in ("jump","walk","run") and "她" in line:
            role="女生"
        # Do not squeeze both halves of a gesture into a single frame.
        lead=min(.18,.22*span)
        hit=round(min(span-lead,max(lead,when-start)),5)
        scene=stage(style,kind,line,unique,take,when-start)
        if kind=="instrumental":
            scene["place"]=("music","burst","cosmos","room")[take%4]
        if re.search("天亮|清晨|晨光|日出|白天|阳光|太阳|morning|sunrise|daylight",line,re.I):
            lighting="day"
        elif re.search("傍晚|黄昏|夕阳|日落|晚霞|sunset|dusk",line,re.I):
            lighting="dusk"
        elif scene["light"]=="night":
            lighting="night"
        scene["light"]=lighting or scene["light"]
        if shots and scene["place"]==shots[-1]["hd"]["stage"]["place"] and kind=="hug":
            scene["place"]="garden" if scene["place"]!="garden" else "city"
        if kind=="neutral" and shots:
            scene = dict(shots[-1]["hd"]["stage"], feature="", accent=hit)
            if scene["place"] not in ("room","garden","street","city","shore","sky","window"):
                scene["place"]=next(place for place in PLACES[style] if place not in ("music","burst"))
            scene["light"]=lighting or scene["light"]
        for i in range(first,stop):
            t,ci,_,occ,power,fast=cuts[i]
            view=i-first
            old=song["shots"][i] if locked else {}
            size=({"gift":"中景","ring":"近景","message":"近景","time":"近景","photo":"近景",
                   "letter":"特写","music":"特写","hands":"全景","sky":"远景","sea":"远景",
                   "aurora":"远景","holiday":"全景","wish":"远景","stars":"特写","shoulder":"中景",
                   "hug":"中景","friends":"全景"}.get(kind,("全景","中景","近景")[unique%3]))
            if not i and title and size in ("特写","近景"):
                size="中景"
            if take or view:
                size=("中景","近景","全景","远景","近景")[(view+take+unique)%5]
            if view and size==shots[-1]["size"]:
                size="近景" if size in ("全景","远景") else "全景"
            if kind in ("ring","stars","time","letter","photo","music","instrumental"):
                size="特写"
            if kind in FACES and (kind not in ("fight","cry","heart","broken","lonely","wish") or take%2):
                size="特写"
            if not view and kind in ("selfie","five") and re.search("朋友|同学|大家|伙伴|friends?",line,re.I):
                size="全景"
            x=(480,368,578,435,528)[(take+view+unique)%5]
            if scene["place"] in ("album","desk","window","split","cosmos") or kind in ("friends","hands","gift","ring","holiday","five"):
                x=(480,435,529)[(view+take)%3]
            z=SIZES[size]
            if environment and size!="特写":
                z=round(z*.76,4)
            if stop>first+1 and (kind in ("hug","shoulder","hands","gift","five","selfie","power") or scene["place"]=="split"):
                z=min(.38,z)
            layers=cast(kind,line,role,take,view,x,z,span,hit,scene)
            if title and first==0:
                for layer in layers:
                    if layer.get("sprite","").startswith("表情/"):
                        layer["keys"][0][3]=.94
            if stop>first+1 and kind in ("letter","ring","stars"):
                layers[0]["keys"][0][3]={"letter":.71,"ring":.78,"stars":.9}[kind]
            if kind=="game":
                layers[0]["keys"]=course(unique,take,span)
            # Make angle changes legible in a fast run without resetting a face or scale of time.
            if size=="特写" and kind in FACES and view and (first or not title):
                for layer in layers:
                    if layer.get("sprite","").startswith("表情/"):
                        layer["keys"][0][3] = (1.12,1.16,1.04)[view%3]
            if scene["place"]=="room" and kind=="message" and len(layers)==1:
                x=531 if x>=480 else 430
                layers[0]["keys"][0][1]=x
            focus=round(x/960,4)
            hd=dict(origin=start,stage=scene,layers=layers)
            if kind=="game" and view:
                # Move into the current section of the course. Keep the avatar,
                # platforms and progress on the same clock across cuts.
                path=layers[0]["keys"]
                lo=max(0,next((j for j,k in enumerate(path) if k[0]>t-start),len(path))-1)
                hi=next((j for j,k in enumerate(path) if k[0]>=ends[i]-start),len(path)-1)
                hd["camera"]=framed_camera([dict(layers[0],keys=path[lo:hi+1])],1.45 if view%2 else 1.18)
            elif scene["place"]=="split" and view:
                # Move into the recipient's side without replaying the notification.
                target=1 if view%2 else 0
                layers=hd["layers"]=[dict(v) for v in shots[first]["hd"]["layers"]]
                layer=layers[target]
                layer["keys"]=[[0,512 if target else 448,*layer["keys"][0][2:]]]
                hd["stage"]=dict(scene,place="city" if target else "room")
                hd["camera"]=framed_camera([layer],1.48)
                hd["subject"]=target
                focus=round(layer["keys"][0][1]/960,4)
                size="近景"
            elif view and kind in ("gift","five","selfie","hug","shoulder","holiday","hands","power") and view%2:
                # Reframe the same performance, including the current contact point.
                hd["layers"]=shots[first]["hd"]["layers"]
                hd["camera"]=framed_camera(hd["layers"],1.7)
                focus=shots[first]["focus"]
                size="近景" if hd["layers"][-1]["keys"][0][3]*hd["camera"][2]>.40 else "中景"
            elif view and kind in ("letter","ring","time","stars","sleep","photo","music"):
                hd["layers"]=shots[first]["hd"]["layers"]
                focus=shots[first]["focus"]
                hd["camera"]=framed_camera(hd["layers"],1.25 if view%2 else 1.07)
                if kind=="sleep":
                    size="近景" if view%2 else shots[first]["size"]
            if kind=="power":
                hd["stage"]["drain"]=not re.search("充电",line)
            prev=shots[-1] if shots else None
            transition="cut"
            if prev and not fast and not view and ends[i]-t>.58:
                if prev["action"] in ("gift","ring","wish","message","letter","five","selfie","heart","music","instrumental","stars","game"):
                    transition="match"
                elif prev["action"]=="photo":
                    transition="page"
                elif prev["action"] in ("walk","run","dog","bird"):
                    transition="whip"
            transition=old.get("transition",transition)
            row=dict(start=t,end=ends[i],cue=ci,occurrence=occ,action=kind,keyword=word,
                     bg=style+"/"+hd["stage"]["place"],size=size,focus=focus,variation=take,
                     move=old.get("move",("push","left","pull","right")[(unique+view)%4]),
                     hero=old.get("hero",False),pace="beat" if fast else "narrative",
                     transition=transition,hd=hd,needsDirection=kind=="neutral")
            if transition not in ("cut","match","whip","page","cloud","shutter","iris","spark","lantern","petal","door","paper","tiles"):
                row.update(transition="cut",replacedTransition=transition)
            shots.append(row)
    if not locked:
        for section in range(3):
            block=[s for s in shots if int(s["start"]/song["duration"]*3)==section]
            if block:
                max(block,key=lambda s:(s["action"] in ("hug","hands","five","shoulder","selfie","gift","ring"),
                                        s["action"]!="neutral",s["end"]-s["start"]))["hero"]=True
    return shots


def cover_time(shots):
    def candidate(shot):
        start,end=shot["start"],shot["end"]
        hd=shot["hd"]
        times=[hd["origin"]+v.get("at",0)+v["hit"] for v in hd["layers"] if "hit" in v]
        at=next((t for t in times if start<=t<end),None)
        score=(shot["action"] in ("gift","five","selfie","hug","hands","bouquet","shoulder"),
               at is not None,len(hd["layers"])==1,shot["action"]!="shoulder",
               shot["hero"],shot["action"]!="neutral",end-start)
        return score,at if at is not None else (start+end)*.5
    return max(map(candidate,shots),key=lambda pair:pair[0])[1]

def inspect_shot(shot, rigs, catalog, folder, seen):
    """Fail while the shot is still editable, before starting a long encode."""
    hd = shot["hd"]
    label = f'{shot["start"]:.3f}s'
    origin = hd.get("origin", shot["start"])
    if not math.isfinite(origin) or origin > shot["start"]:
        raise ValueError(f"{label} 动作起点在镜头之后，延迟入场请设 at")
    if "camera" in hd:
        camera=hd["camera"]
        if len(camera)!=3 or not all(map(math.isfinite,camera)) or camera[2]<1:
            raise ValueError(f"{label} camera 需要 [中心 x,中心 y,倍率]，倍率至少为 1")
    if "subject" in hd and not (isinstance(hd["subject"],int) and 0<=hd["subject"]<len(hd["layers"])):
        raise ValueError(f"{label} subject 必须指向一个存在的图层，从 0 开始")
    for i,item in enumerate(hd["layers"],1):
        where=f"{label} 第 {i} 层"
        name=item.get("motion")
        start=item.get("at",0)
        if not math.isfinite(start) or item.get("until",math.inf)<=start or item.get("speed",1)<=0:
            raise ValueError(f"{where} 检查出入场和播放速度")
        if "anchor" in item and (len(item["anchor"])!=2 or name):
            raise ValueError(f"{where} 静态素材的 anchor 应为 [x,y]")
        if any(not all(math.isfinite(v) for v in key) for key in item["keys"]):
            raise ValueError(f"{where} 关键帧须为有限数值")
        if name:
            if name not in rigs["motions"]:
                raise ValueError(f"{where} 未知动作 {name}")
            files=rigs["motions"][name]["sprites"]
            if item.get("changes"):
                raise ValueError(f"{where} changes 只用于整姿或表情")
            if "duration" in item:
                span = item["duration"]
                if not math.isfinite(span) or not 0<item.get("hit",span*.5)<span or "speed" in item or "offset" in item:
                    raise ValueError(f"{where} 使用 duration 时 hit 必须在动作内，不能同时用 speed 或 offset")
            elif "hit" in item:
                raise ValueError(f"{where} 指定 hit 需要 duration")
        else:
            files=[item["sprite"]]
            previous=0
            for at,pose in item.get("changes",[]):
                if not previous < at or not math.isfinite(at):
                    raise ValueError(f"{where} changes 要从入场后依次递增")
                previous=at
                files.append(pose)
        for key in files:
            if key in seen:
                continue
            if key not in catalog or key not in rigs["sprites"] or not (folder/"art"/(catalog[key]+".webp")).is_file():
                raise ValueError(f"{where} 高清素材或锚点缺失 {key}")
            seen.add(key)


def signature(shot):
    """Compare actual cast, framing and stage, not just the semantic tag."""
    hd=shot["hd"]
    scene=hd.get("stage",{})
    layers=tuple((v.get("motion",v.get("sprite")),tuple(v["keys"][0][1:4]),v.get("role"),
                  tuple(c[1] for c in v.get("changes",[]))) for v in hd["layers"])
    return scene.get("place",shot.get("bg")),scene.get("light"),tuple(hd.get("camera",())),hd.get("subject"),layers
