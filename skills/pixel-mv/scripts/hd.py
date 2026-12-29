"""Direct the HD cast from timed lyric phrases. Keep all staging editable."""
from collections import Counter
import hashlib
import json
import math
from pathlib import Path
import re

import acting
import design


SCRIPTS = ("scenes", "motion", "together", "expression", "parts", "props", "kinetics", "interact", "performance", "weather", "district", "world", "player")
ASSETS = Path(__file__).resolve().parents[1]/"assets"/"hd"
RIGS = json.loads((ASSETS/"rigs.json").read_text(encoding="utf-8"))

# Specific verbs take priority over broad mood or location words. Each match
# retains the actual word and time, so art direction can audit the choice.
RULES = [
    ("plane", r"纸飞机|紙飛機|paper (?:air)?plane"),
    ("pinwheel", r"纸风车|小风车|pinwheel"),
    ("boat", r"纸船|紙船|paper boat"),
    ("bubble", r"泡泡|肥皂泡|bubbles?\b"),
    ("umbrella", r"雨伞|撑.{0,2}伞|打着伞|umbrella"),
    ("camera", r"照相机|相机|\bcamera\b"),
    ("lantern", r"灯笼|燈籠|lantern"),
    ("record", r"黑胶(?:唱片)?|唱片|vinyl"),
    ("mug", r"咖啡杯|热可可|热咖啡|coffee mug"),
    ("sprout", r"发芽|盆栽|sprout"),
    ("lean", r"靠.{0,5}肩|依偎|lean on|rest.{0,12}shoulder"),
    ("shoulder", r"搭[上着住]?肩|搭.{0,4}肩膀|shoulder"),
    ("ring", r"戒指|指环|钻戒|wedding ring"),
    ("ring", r"求婚|proposal"),
    ("gift", r"礼物|禮物|礼盒|送礼|present\b|\bgifts?\b"),
    ("bouquet", r"送花|花束|一束花|玫瑰|bouquet"),
    ("five", r"击掌|擊掌|拍手|high[ -]?five"),
    ("selfie", r"自拍|合照|合影|selfie"),
    ("hug", r"相拥|拥抱|擁抱|抱住|抱紧|抱着[我你她他]|在一起|结婚|結婚|\bhugs?\b|marry"),
    ("hands", r"牵.{0,3}手|牽手|手牵手|手拉手|hand in hand|\b(?:hold(?:s|ing)?|held)\b.{0,8}\bhands?\b"),
    ("fight", r"争吵|吵架|生气|赌气|误会|拌嘴|争执|冷战|argue|angry"),
    ("reach", r"伸(?:出|出了|过来)?手|抬起[了那只]*手|伸向|\breach(?:es|ed|ing)? (?:out|for)\b"),
    ("part", r"放手|松开|松手|分手|挥别|告别|再见(?!你|到)|离开|goodbye|break up"),
    ("hold", r"别走|挽留|拉住|抓住|don't go"),
    ("tearfulSmile", r"含[着著]?泪.{0,3}笑|带[着著]?泪.{0,3}笑|泪中带笑|破涕为笑"),
    ("welling", r"忍[住着]?(?:眼泪|泪水|泪|不哭)|眼泪.{0,3}打转"),
    ("weep", r"落泪|流泪|掉眼泪|泪水滑落"),
    ("cry", r"眼泪|淚|泪[水痕]|哭|\btears?\b|crying"),
    ("letter", r"(?:(?:写|寄|送|拆|回).{0,5}信(?!息|号)|信封|来信|情书|信纸|一封信|\bletters?\b)"),
    ("power", r"没电|沒電|电量|充电|battery"),
    ("message", r"消息|回信|来电|聊天|短信|手机|电话|拨打|接听|未接|打给|简讯|回[复覆]|message|phone|text me"),
    ("photo", r"相片|照片|相册|合影|回忆|记忆|photo|memory|memories"),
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
    ("run", r"奔跑|狂奔|飞奔|追赶|冲刺|跑[去向着过来]|\b(?:runs?|running|ran)\b"),
    ("walk", r"漫步|走路|脚步|散步|走过|走着|走回|迈步|\bwalk(?:s|ed|ing)?\b"),
    ("music", r"音乐盒|音乐|唱歌|首歌|旋律|耳机|麦克风|music|song|melody"),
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
    ("sea", r"大海|看海|海风|海边|海浪|海洋|沙滩|帆船|ocean|\bsea\b|beach"),
    ("flower", r"花店|花园|花开|鲜花|花朵|flower"),
    ("sky", r"天空|夜空|天亮|日出|日落|黄昏|天黑|夜晚|夕阳|晚霞|sunset|sunrise|sky"),
    ("holiday", r"圣诞|聖誕|christmas"),
]

# Drawing codes are resolved through the shipped catalog. Variations choose a
# new composition or a different phase, never a new place just to fill a beat.
FACES = {
    "smile": ("微笑", "大笑", "眨眼"), "shy": ("惊讶", "害羞", "微笑"),
    "nerves": ("疑惑", "慌张", "害羞"), "cry": ("失落", "忍泪", "落泪"),
    "welling": ("平静", "失落", "忍泪"), "weep": ("失落", "忍泪", "落泪"),
    "tearfulSmile": ("失落", "忍泪", "含泪微笑"),
    "dialogue": ("平静", "疑惑", "微笑"), "fight": ("赌气", "生气", "无语"),
    "lonely": ("平静", "失落", "失落"), "broken": ("惊讶", "失落", "忍泪"),
    "heart": ("微笑", "期待", "害羞"), "wish": ("微笑", "期待", "大笑")
}
PAIR = {"bouquet":"送花", "part":"挥手告别", "hold":"拉袖挽留", "fight":"争吵"}
SOLO = {"cry":"擦泪", "hold":"挽留", "run":"奔跑", "walk":"迈步", "sleep":"抱膝",
        "wave":"挥手", "lonely":"低头", "jump":"欢跳", "shy":"害羞"}
MOTIONS = {"wave":"wave","hands":"walk", "message":"message", "power":"message", "gift":"handoff",
           "shoulder":"shoulder", "lean":"lean", "selfie":"selfie", "letter":"letter",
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
            if acting.NEG.search(line[:i]):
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
    place={"boat":"shore","plane":"sky","bubble":"garden","pinwheel":"garden",
           "record":"music","sprout":"garden","mug":"room","camera":"album",
           "umbrella":"street","lantern":"city"}.get(kind,place)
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
    elif other and kind=="dialogue":
        names = ("平静","惊讶","微笑")
    elif other and kind in ("cry","welling","weep","broken","lonely"):
        names = ("平静","疑惑","失落")
    elif other and kind=="tearfulSmile":
        names = ("失落","平静","微笑")
    elif other and kind!="nerves":
        names = ("期待","眨眼","大笑")
    hit = at+min(.26,.46*(duration-at)) if other else at
    end = hit+.63*(duration-hit)
    direction = 1 if x<480 else -1 if x>480 else 0
    layer=single(sprite("表情","微笑",role),x,577,1.07 if other else 1.1,
                  face=[[0,names[0]],[round(hit,5),names[1]],[round(end,5),names[2]]],
                  gaze=[[0,0],[round(hit,5),direction],[round(end,5),-.6*direction if kind=="shy" else 0]],
                  blinks=[round(duration*(.47 if other else .82),5)] if duration>1.6 else [])
    if kind=="dialogue" and not other and duration>.6:
        # A speaking gesture, not automatic phoneme alignment.
        layer["mouth"]=[[round(hit*q,6),v] for q,v in ((0,0),(.36,.65),(.55,0),(.83,.46),(1,0))]
    return layer


def extra(start, end, x, y, scale, at, **kwargs):
    return single("配角/"+start,x,y,scale,changes=[[round(at,5),"配角/"+end]],shadow=True,**kwargs)


def objects(kind,x,span,hit,take):
    """A prop insert has its own path and the same model as a held prop."""
    obj=dict(motion="object",duration=span,hit=hit,prop=kind,
             keys=[[0,x,422,1.38,-6],[hit,x,386,1.69,4],[span,x,374,1.59,0]])
    if kind in ("plane","boat","bubble","lantern","balloon","leaf"):
        a,b={"plane":(394,205),"boat":(364,386),"bubble":(422,183),"lantern":(412,196),
             "balloon":(411,183),"leaf":(210,409)}[kind]
        obj["keys"]=[[0,145,a,.95,-6],[hit,468,(a+b)/2,1.18,2],[span,814,b,.93,5]]
        if take%2:
            obj["keys"]=[[t,960-x,y,z,-angle] for t,x,y,z,angle in obj["keys"]]
            obj["flip"]=bool(RIGS["props"][kind].get("directional"))
    return [obj]


def companion(part,layers,hit,span,act,origin=0,stage=None):
    name=part["id"]
    start,end,z,y=acting.COMPANIONS[name]
    person=name in {"friend","friendGirl","florist","grandpa"}
    recover=name=="heart" and act not in {"refuse","miss","drop","fight","part","broken"}
    raining=stage.get("weather")=="rain" if stage else act=="rain"
    reverse=part.get("reverse",recover or name=="cloud" and raining)
    if reverse:
        start,end=end,start
    # Reserve room for the largest pose and the entire hop, not just the
    # perch. Prefer the free side opposite the active hand or flying prop.
    left,_,right,_=extent(layers) if layers else (480,0,480,0)
    if layers and layers[0].get("motion")=="handle":
        actor=layers[0]
        _,ax,_,az=actor["keys"][0]
        reach=(740 if act in {"release","miss","catch"} else 345)*az
        if actor["role"]=="girl":
            left=min(left,ax-reach)
        else:
            right=max(right,ax+reach)
    step=1 if left>960-right else -1
    space=max(left,960-right)
    poses=[RIGS["sprites"]["配角/"+k] for k in (start,end)]
    # The same supporting actor can be taller than the lead when the camera
    # pulls back. Compare the standing envelopes, not just the sprite scales.
    if layers and not (layers[0].get("motion") in ("object","letter","star","jewel")
                       or layers[0].get("sprite","").startswith(("配角/","陈设/"))):
        lead=layers[0]
        _,top,_,bottom=extent([dict(lead,keys=lead["keys"][:1])])
        height=max(r["bounds"][3]-r["bounds"][1] for r in poses)
        z=min(z,(bottom-top)*(.92 if person else .5)/height)
    radius=max(max(r["base"][0]-r["bounds"][0],r["bounds"][2]-r["base"][0]) for r in poses)
    z=round(max(z*.69,min(z,(space-91)/(2*radius))),4)
    margin=63+radius*z
    hop,dx=(0,0) if person else (14,21) if name=="cloud" else (59,56)
    dx=min(dx,max(0,(space-margin-radius*z-23)/1.34))
    distance=max(margin,min(188,space-radius*z-23-dx*1.34))
    x=round(distance if step==1 else 960-distance)
    at=hit+min(.22,.26*(span-hit))
    when=part.get("when")
    if name=="cloud" and when is None and stage:
        when=next((t for t,w in stage["climate"]["changes"] if w in ("rain","") and origin<=t<origin+span),None)
    if when is not None:
        margin=min(.08,span*.17)
        at=max(margin,min(span-margin,when-origin))
    at=round(at,6)
    item=extra(start,end,x,y,z,at,companion=name)
    if name in {"friend","friendGirl","florist","grandpa","dog","bird","rabbit","cat"}:
        faces_left=name in {"dog","bird","friendGirl","grandpa"}
        item["flip"]=faces_left!=(step==-1)
    if person:
        # React about the feet, without a vertical hop or a sliding root.
        item["keys"]=[[0,x,y,z],[at,x,y,z],[round((at+span)/2,6),x,y,z,step*2],[span,x,y,z]]
    elif name in {"cat","dog","rabbit"} and not reverse:
        # Take off and return to a supported pose. Keep the shadow on the road.
        land=round(at+min(.63,.82*(span-at)),6)
        item.update(shadow=False,ground=y)
        item["changes"].append([land,"配角/"+start])
        item["keys"]=[[0,x,y,z],[at,x,y,z],[round((at+land)/2,6),x+step*dx*.72,y-hop,z,step*6],
                      [land,x+step*dx*1.34,y,z],[span,x+step*dx*1.34,y,z]]
    else:
        item["shadow"]=False
        rise=66 if name=="bird" else 0
        if name=="clock":
            hop,dx=27,6
            rise=-(poses[1]["base"][1]-poses[1]["bounds"][3])*z
        item["keys"]=[[0,x,y,z],[at,x,y,z],[round((at+span)/2,6),x+step*dx,y-hop,z,step*6],
                      [span,x+step*dx*1.34,y-rise,z]]
    return item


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

    if kind in acting.OBJECTS:
        return objects(kind,x,span,hit,count)
    if kind in FACES and (kind not in ("fight","cry","heart","broken","lonely","wish") or count%2):
        if pair or kind in ("dialogue","fight"):
            return [reaction(who,kind,292 if who=="男生" else 668,span,hit,bool(i))
                    for i,who in enumerate((role,other))]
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
        animal=min(.25,round(z*.78,4))
        p=extra(*pet,x-128*direction,433,animal,hit)
        p["keys"]=[[0,x-128*direction,433,animal],[hit,x-128*direction,433,animal],
                   [hit+(span-hit)*.55,x-61*direction,348,animal],[span,x+12*direction,428,animal]]
        return [body(role,"回头",x+100*direction,z),p]
    if kind=="photo":
        pose=sprite("双人","自拍" if count%2 else "牵手同行") if pair else "视角/"+role+"-四分之三侧面"
        return [dict(sprite=pose,keys=[[0,x+31,420,.32,8],[hit,x,405,.41,-4],[span,x,405,.41,-4]])]
    if kind in ("rain","cloud","snow","leaves","flower","sea","sky","aurora","holiday"):
        layers=[single("视角/"+role+("-背面" if kind in ("sky","aurora") else "-四分之三侧面"),
                       x,418,z,shadow=True,changes=[[hit,"视角/"+role+("-正侧面" if count%2 else "-正面")]])]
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
    if kind=="reach":
        return [motion("reach",x,min(.49,z),role=person)]
    if kind in MOTIONS:
        key=MOTIONS[kind]
        if kind=="wave":
            if pair:
                return [dict(motion(key,px,min(z,limit),role=who),hit=hit if who==person else delay)
                        for px,limit,who in [(313,.44,"boy"),(643,.43,"girl")]]
            return [motion(key,x,min(.5,z),role=person)]
        if kind=="jump" and role=="男生":
            return [bounce(body(role,"欢跳",x,min(z,.46)),52)]
        if kind=="wish":
            return [single("视角/"+role+"-背面",x-99,floor,min(.27,z),shadow=True),
                    motion("star",x+70,.61)]
        if kind=="letter":
            return [motion(key,x,.86 if view%2==0 else .68)]
        if kind=="gift":
            return [motion(key,x,min(.53,z),prop="gift",role=person)]
        if kind in ("message","power"):
            if pair or re.search("聊天|聊几句|互发|回复|回消息",line):
                sender=267 if person=="boy" else 693
                a=motion(key,sender,min(.47,z),role=person)
                b=motion(key,960-sender,min(.47,z),role="boy" if person=="girl" else "girl")
                b["hit"]=delay
                return [a,b]
            return [motion(key,x,z,role=person)]
        if kind in ("selfie","five") and re.search("朋友|同学|大家|伙伴|friends?",line,re.I):
            return [extra("01-眼镜男生-扶包","01-眼镜男生-挥手",x-253,393,min(.31,z*.86),hit*.74),
                    extra("02-短发女生-抱书","02-短发女生-指路",x+246,402,min(.32,z*.87),delay),
                    motion(key,x,min(.44,z))]
        # A snowy palette alone should not put the pair in holiday costumes.
        if kind=="five" and world["style"]=="winter" and world.get("festival"):
            return [motion("winter",x,min(.68,z*1.31))]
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


def animate_pose(layer,event,start,span,hit,partner=False):
    layer.update(acting.expression(event,start,span,hit,partner))
    if event["act"] in ("message","power"):
        layer["reply"]=event.get("reply",event["act"]=="message")
        layer["quiet"]=not layer["reply"] or any(m in {"失落","生气","忍泪","落泪","痛哭","无语","赌气","慌张"} for _,m in layer["face"])
    return layer


def parallel_cast(event,start,span,hit,z):
    """Two different performances sharing one stage and independent accents."""
    response=event["response"]
    default=hit+min(.32,.38*(span-hit))
    at=response.get("when",start+default)-start
    margin=min(.17,span*.2)
    reply_hit=round(max(margin,min(span-margin,at)),5)
    if abs(reply_hit-at)>.30:
        event["review"]="回应落点超出本段，核实动作次序或切点"
    size=min(.46,z)
    distance=max(115,310*size)
    result=[]
    for note,moment in ((event,hit),(response,reply_hit)):
        role=note["actor"]
        x=round(480+(-1 if role=="boy" else 1)*distance)
        if note["act"] in acting.CONTACT:
            layer=acting.interaction(note,start,span,moment,x,size)
            if note is response and "review" in note:
                event["review"]=note["review"]
        else:
            layer=dict(motion=note["act"],keys=[[0,x,418,size]],duration=span,hit=moment,role=role)
            animate_pose(layer,note,start,span,moment)
        result.append(layer)
    return result


def extent(layers):
    """The cast's movement envelope before applying a camera."""
    boxes = []
    for layer in layers:
        motion=layer.get("motion")
        rig=RIGS["motions"][motion] if motion else RIGS["sprites"][layer["sprite"]]
        ax,ay=layer.get("anchor",rig.get("base",(0,0)))
        l,t,r,b=rig["bounds"]
        if "cycle" in rig:
            period,distance=rig["cycle"]
            l-=rig["hit"]*distance/period
            r+=(rig["duration"]-rig["hit"])*distance/period
        if layer.get("flip"):
            l,r=2*ax-r,2*ax-l
        for _,x,y,z,*_ in layer["keys"]:
            boxes.append((x+(l-ax)*z,y+(t-ay)*z,x+(r-ax)*z,y+(b-ay)*z))
    xs,ys,xe,ye=zip(*boxes)
    return min(xs),min(ys),max(xe),max(ye)


def framed_camera(layers, desired):
    """Fit the cast above the caption margin even after a push or pan."""
    left,top,right,bottom=extent(layers)
    zoom=max(1,round(min(desired,390/((bottom-top)*1.062),884/((right-left)*1.062+43)),3))
    # Keep the floor below the action without putting feet behind the text.
    cy=270+(bottom-270)*1.062-158/zoom
    return [round((left+right)/2),round(cy),zoom]


def connect_flights(shots,groups,locked):
    """An airborne object has one path from the throw to the other hand."""
    for (first,split,throw),(_,stop,receive) in zip(groups,groups[1:]):
        if (throw["act"]!="release" or receive["act"] not in ("catch","miss")
                or throw["prop"]!=receive["prop"] or throw["actor"]==receive["actor"]):
            continue
        a,b=shots[first]["hd"],shots[split]["hd"]
        if a["stage"]["place"]!=b["stage"]["place"] or shots[split]["transition"]!="cut":
            continue
        begin=a["origin"]
        seam=b["origin"]-begin
        span=round(shots[stop-1]["end"]-begin,6)
        sender,receiver=a["layers"][0],b["layers"][0]
        # Keep the original contact times. The receiving hand is already
        # waiting when the object is thrown. The throwing hand is still in
        # the scene after the camera changes sides.
        receiver["hit"]=round(seam+receiver["hit"],6)
        # A cue relative to the catch must move onto the shared flight clock.
        if "propAt" in receiver:
            sender.setdefault("propAt",round(seam+receiver.pop("propAt"),6))
        for track in ("face","gaze"):
            for key in receiver[track][1:]:
                key[0]=round(key[0]+seam,6)
        receiver["blinks"]=[round(v+seam,6) for v in receiver["blinks"]]
        if "gesture" in receiver:
            receiver["gesture"][0]=round(receiver["gesture"][0]+seam,6)
        scale=min(.45,round((sender["keys"][0][3]+receiver["keys"][0][3])*.5,4))
        flight=dict(start=sender["hit"],end=receiver["hit"],cut=round(seam,6),
                    distance=432/scale,miss=receive["act"]=="miss")
        for layer in (sender,receiver):
            layer.update(flight=flight,duration=span,
                         keys=[[0,264 if layer["role"]=="boy" else 696,416,scale]])
        b["stage"]["accent"]=receiver["hit"]
        cast=[sender,receiver]
        for event,layer in [(throw,sender),(receive,receiver)]:
            if event.get("companion") and not any(v.get("companion")==event["companion"]["id"] for v in cast):
                cast.append(companion(event["companion"],cast,layer["hit"],span,event["act"],begin,
                                      (a if layer is sender else b)["stage"]))
        auto_pan="move" not in throw and "move" not in receive
        approach=auto_pan and not receive.get("views") and b["view"]==shots[split-1]["hd"]["view"]=="wide"
        # A third angle in a throw/catch should explain the landing instead
        # of sending us straight back to the same two-person establishing shot.
        # Leave a miss wide enough to see where the unclaimed object goes.
        landing=begin+receiver["hit"]
        for i in range(first,stop):
            row=shots[i]
            hd=row["hd"]
            hd.update(origin=begin,layers=cast)
            if (stop-first>=3 and i>=split and not receive.get("views") and "size" not in receive
                    and not flight["miss"] and row["start"]<=landing<row["end"]
                    and hd["view"]=="wide" and any(s["hd"]["view"]=="wide" for s in shots[first:i])):
                insert="prop" if i+1<stop or landing-row["start"]>.62 else "face"
                hd.update(view=insert,follow=insert,camera=[receiver["keys"][0][1],300,
                          min(9,round((2.25 if insert=="prop" else .76)/scale,3))])
                row["size"]="特写"
            if hd.get("follow"):
                hd["followLayer"]=int(i>=split)
            elif hd["view"]=="medium":
                hd["camera"]=framed_camera(cast,1.52)
            elif approach and i==split:
                camera=framed_camera(cast,1.38)
                if camera[2]>1.03:
                    hd.update(view="medium",camera=camera,approach=[seam,min(span,receiver["hit"]+.24)])
                    row["size"]="中景"
            if auto_pan and not locked:
                row["move"]="right" if sender["role"]=="boy" else "left"


def keep_direction(shots,models):
    """An object still in someone's hands keeps its orientation and progress."""
    prior,location,held=None,None,{}
    for shot in shots:
        hd=shot["hd"]
        if hd["origin"]==prior:
            continue
        prior=hd["origin"]
        scene=hd["stage"]["place"]
        previous=held if scene==location else {}
        location,held=scene,{}
        flight_at=None
        for layer in hd["layers"]:
            act,prop=layer.get("act"),layer.get("prop")
            if act not in acting.CONTACT:
                continue
            model=models[prop]
            if not (model.get("directional") or model.get("parts")):
                continue
            actor=layer["role"]
            opposite="girl" if actor=="boy" else "boy"
            start=prior+layer.get("at",0)
            carried=previous.get((actor,prop))
            if (model.get("parts") and carried and act not in {"catch","miss","pickup"}
                    and "propAt" not in layer):
                layer["propAt"]=round(carried[1]-start,6)
            # connect_flights orders the throw before the catch. Pass on
            # the actual clock, including one inherited from an earlier grip.
            if layer.get("flight"):
                if act=="release":
                    flight_at=layer.get("propAt")
                elif flight_at is not None:
                    layer["propAt"]=flight_at
            # An incoming prop points from the thrower toward the receiver.
            direction=1 if actor=="boy" else -1
            if act in {"catch","miss"}:
                direction=-direction
            elif carried and act not in {"release","pickup"}:
                direction=carried[0]
            if model.get("directional"):
                layer["propFacing"]=direction
            if act not in {"miss","release","drop"}:
                held[opposite if act=="give" else actor,prop]=(direction,start+layer.get("propAt",0))


def plan(song, cues, title, mode="auto", bpm=None, offset=0, *, style="classic", locked=False, environment=False):
    from director import locked_cuts
    from rhythm import schedule
    seed = int.from_bytes(hashlib.sha256((title+str(song["energy"][:100])).encode()).digest()[:3],"big")
    used,shots=Counter(),[]
    notes=song.get("direction",{})
    directed=acting.prepare(cues,matches,notes,{tag for tag,_ in RULES}|{"plead","reach"},RIGS["props"])
    featured={i for i,events in enumerate(directed) if notes.get("cues",{}).get(str(i+1)) or
              any(e["act"] in acting.CONTACT|acting.PARALLEL|{"face","environment","run","walk","hug","five","hands"} for e in events)}
    cuts=list(locked_cuts(song)) if locked else schedule(song,cues,mode,bpm,offset,featured=featured)
    groups=acting.group(cuts,song["duration"],directed,locked)
    ends = [c[0] for c in cuts[1:]] + [song["duration"]]
    lighting=None
    for number,(first,stop,event) in enumerate(groups):
        start, end=cuts[first][0], ends[stop-1]
        ci=cuts[first][1]
        cue=cues[ci] if ci is not None else None
        line=cue["text"] if cue else ""
        act=event["act"]
        interacting=act in acting.CONTACT
        parallel="response" in event
        kind="hold" if act=="plead" else act
        word,when=event["word"],event["when"]
        span=round(end-start,6)
        take=used[act,event.get("prop")]
        used[act,event.get("prop")]+=1
        unique=seed+7919*number
        role="女生" if event["actor"]=="girl" else "男生"
        # Preserve a real anticipation and recovery even on short pickups.
        lead=min(.26 if interacting else .18,.22*span)
        hit=round(min(span-lead,max(lead,when-start)),5)
        hint=event["prop"] if act=="object" else kind
        if interacting:
            hint="interact"
            if event["prop"] in ("shell","boat"):
                hint="sea"
            elif event["prop"] in ("flower","pinwheel","bubble","sprout"):
                hint="flower"
        scene=stage(style,hint,line,unique,take,hit)
        if parallel and scene["place"]=="split" and "place" not in event:
            scene["place"]="room"
        no_reply=act=="message" and event.get("reply") is False
        if no_reply and scene["place"]=="split" and "partnerMood" not in event:
            scene["place"]="room"
        if interacting or act in ("object","face","environment"):
            scene["feature"]=act
        if kind=="instrumental":
            scene["place"]=("music","burst","cosmos","room")[take%4]
        if re.search("天亮|清晨|晨光|日出|白天|阳光|太阳|morning|sunrise|daylight",line,re.I):
            lighting="day"
        elif re.search("傍晚|黄昏|夕阳|日落|晚霞|sunset|dusk",line,re.I):
            lighting="dusk"
        elif scene["light"]=="night" and (style!="y2k" or not lighting or re.search("夜|月亮|晚安|moon|night",line,re.I)):
            lighting="night"
        scene["light"]=lighting or scene["light"]
        if shots and scene["place"]==shots[-1]["hd"]["stage"]["place"] and kind=="hug":
            scene["place"]="garden" if scene["place"]!="garden" else "city"
        if kind=="neutral" and shots:
            scene = dict(shots[-1]["hd"]["stage"], feature="", accent=hit)
            if scene["place"] not in ("room","garden","street","city","shore","sky","window"):
                scene["place"]=next(place for place in PLACES[style] if place not in ("music","burst"))
            scene["light"]=lighting or scene["light"]
        prior=shots[-1]["hd"]["stage"] if shots else None
        if prior and act=="environment" and prior["place"] in {"window","room","shore","garden","street","city","sky"}:
            scene["place"]=prior["place"]
        if prior and (act=="face" or interacting) and (ci==shots[-1]["cue"] or prior["place"] in ("window","room","shore","garden","street","city") and
                        event.get("prop") and event["prop"]==shots[-1].get("object")):
            scene["place"]=prior["place"]
        acting.backdrop(scene,event,cue,start,hit,prior)
        if prior and ci is not None and shots[-1]["cue"]==ci and "weather" not in event and scene["place"]==prior["place"]:
            scene.update(climate=prior["climate"],weather=prior["weather"])
        if "light" in event or "lighting" in scene:
            lighting=scene["light"]
        for i in range(first,stop):
            t,ci,_,occ,power,fast=cuts[i]
            view=i-first
            old=song["shots"][i] if locked else {}
            size=({"gift":"中景","ring":"近景","message":"近景","time":"近景","photo":"近景",
                   "letter":"特写","music":"特写","hands":"全景","sky":"远景","sea":"远景",
                   "aurora":"远景","holiday":"全景","wish":"远景","stars":"特写","shoulder":"中景",
                   "hug":"中景","lean":"中景","friends":"全景"}.get(kind,("全景","中景","近景")[unique%3]))
            if not i and title and size in ("特写","近景"):
                size="中景"
            if take or view:
                size=("中景","近景","全景","远景","近景")[(view+take+unique)%5]
            if view and size==shots[-1]["size"]:
                size="近景" if size in ("全景","远景") else "全景"
            if kind in ("ring","stars","time","letter","photo","music","instrumental","object"):
                size="特写"
            if kind in FACES and (kind not in ("fight","cry","heart","broken","lonely","wish") or take%2):
                size="特写"
            if not view and kind in ("selfie","five") and re.search("朋友|同学|大家|伙伴|friends?",line,re.I):
                size="全景"
            x=(480,368,578,435,528)[(take+view+unique)%5]
            if scene["place"] in ("album","desk","window","split","cosmos") or kind in ("friends","hands","gift","ring","holiday","five"):
                x=(480,435,529)[(view+take)%3]
            if not view and "size" in event:
                size=event["size"]
            elif interacting or parallel:
                size=("全景","中景","远景","中景")[(take+number)%4]
                if stop-first==1 and size=="远景":
                    size="全景"
            elif act in ("object","face"):
                size="特写"
            if not view:
                wide_size=size
            z=SIZES[size]
            if environment and size!="特写":
                z=round(z*.76,4)
            if stop>first+1 and (kind in ("hug","lean","shoulder","hands","gift","five","selfie","power") or scene["place"]=="split"):
                z=min(.38,z)
            if parallel:
                x=480
                layers=parallel_cast(event,start,span,hit,z)
            elif interacting:
                pair=act in acting.PAIR
                direction=1 if role=="男生" else -1
                offset=0 if pair else 132 if act in ("release","miss","catch") else 62
                x=480-offset*direction+(-41,45,0,23)[(take+number)%4]
                limit=.46 if title and not first else .53
                z=max(.207 if environment else .26,min(z,limit))
                layers=[acting.interaction(event,start,span,hit,x,z)]
            elif act=="object":
                layers=objects(event["prop"],x,span,hit,take)
            elif act=="face":
                # Screen direction belongs to the cast. A change of speaker
                # does not move the two performers across the line of action.
                roles=[role]+(["男生" if role=="女生" else "女生"] if {"partnerMood","partnerGesture","partnerFeelings"}&event.keys() else [])
                layers=[single(sprite("表情","微笑",who),x if len(roles)==1 else 292 if who=="男生" else 668,563,1.08,
                               **acting.expression(event,start,span,hit,bool(i))) for i,who in enumerate(roles)]
            elif act=="environment":
                layers=[]
            else:
                pair=act in ("wave","message") and ("partnerMood" in event or "partnerFeelings" in event)
                duet="一起" if pair else "" if no_reply else line
                layers=cast(kind,duet,role,take,view,x,z,span,hit,scene)
                if act in ("walk","run","wave","message","power","reach"):
                    for layer in layers:
                        partner=layer.get("role")!=event["actor"]
                        animate_pose(layer,event,start,span,hit,partner)
                        if act=="power" and re.search("充电",line) and "mood" not in event:
                            layer["face"][-1][1]="安心"
            if "propAt" in event:
                # Both camera angles query the same prop clock in song seconds.
                layer=next(v for v in layers if v.get("prop")==event["prop"])
                layer["propAt"]=round(cue["start"]+event["propAt"]-start-layer.get("at",0),6)
            if "companion" in event:
                part=event["companion"]
                if "when" in part and not start<=part["when"]<end:
                    event["review"]="配角落点超出本段，检查切点和入场时间"
                # A planned return to the wide shot is often the only place
                # where the observer is visible after the hand insert.
                views=event.get("views",[])
                if ("when" not in part and stop-first>1 and views and "wide" in views
                        and part["id"]!="cloud"):
                    visible=next((j for j in range(first,stop) if views[(j-first)%len(views)]=="wide"
                                  and ends[j]-max(cuts[j][0],start+hit+.18)>.28),None)
                    if visible is not None and cuts[visible][0]>start+hit+.18:
                        part=dict(part,when=cuts[visible][0]+.09)
                layers.append(companion(part,layers,hit,span,act,start,scene))
            if not view and "side" not in scene:
                scene["side"]=1 if x>480 else -1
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
            if act=="environment" and not layers:
                last=shots[-1]["hd"].get("view","cast") if shots and shots[-1]["bg"]==style+"/"+scene["place"] else None
                hd["view"],camera=acting.scenery(scene,event,view,last)
                if camera:
                    hd["camera"]=camera
                size=event.get("size","近景" if camera else "远景")
            elif interacting or parallel:
                if view:
                    hd["layers"]=shots[first]["hd"]["layers"]
                    focus=shots[first]["focus"]
                    # A prop insert may precede the first wide view.
                    size=wide_size
                angle,camera=acting.angle(hd["layers"],view,stop-first,t-start,ends[i]-start,event,take,
                                          shots[-1]["hd"].get("view") if view else None)
                # A close-up can hide the supporting actor's only reaction.
                # Respect authored views; flag those for inspection instead.
                if ("views" not in event and angle in ("prop","face","partner")
                        and any(t<=at<ends[i] for _,at in design.reactions(hd["layers"],start))):
                    angle,camera="medium",framed_camera(hd["layers"],1.65)
                elif angle=="medium" and len(hd["layers"])>1:
                    camera=framed_camera(hd["layers"],camera[2])
                hd["view"]=angle
                if camera:
                    hd["camera"]=camera
                    size="近景" if angle=="medium" else "特写"
                    if angle!="medium":
                        hd["follow"]=angle
                        if parallel:
                            hd["followLayer"]=int(angle=="partner" or angle=="prop" and not event.get("prop"))
                            hd["subject"]=hd["followLayer"]
            elif view and (act=="object" or kind in ("wave","walk","run","hands")):
                # Keep the same road, travel direction and pose clock across cuts.
                # A new focus would mirror the café and lamp behind the walker.
                hd["layers"]=shots[first]["hd"]["layers"]
                focus=shots[first]["focus"]
                size=shots[first]["size"]
                if view%2:
                    hd["camera"]=framed_camera(hd["layers"],1.7 if kind=="hands" else 1.45)
                    size="近景" if hd["layers"][0]["keys"][0][3]*hd["camera"][2]>.40 else "中景"
            elif kind=="game" and view:
                # Move into the current section of the course. Keep the avatar,
                # platforms and progress on the same clock across cuts.
                path=layers[0]["keys"]
                lo=max(0,next((j for j,k in enumerate(path) if k[0]>t-start),len(path))-1)
                hi=next((j for j,k in enumerate(path) if k[0]>=ends[i]-start),len(path)-1)
                hd["camera"]=framed_camera([dict(layers[0],keys=path[lo:hi+1])],1.45 if view%2 else 1.18)
            elif scene["place"]=="split" and view and len(layers)>=2 and kind=="message":
                # Move into the recipient's side without replaying the notification.
                target=1 if view%2 else 0
                layers=hd["layers"]=[dict(v) for v in shots[first]["hd"]["layers"]]
                layer=layers[target]
                right=layer["keys"][0][1]>480
                layer["keys"]=[[0,512 if right else 448,*layer["keys"][0][2:]]]
                hd["stage"]=dict(scene,place="city" if right else "room")
                hd["camera"]=framed_camera([layer],1.48)
                hd["subject"]=target
                focus=round(layer["keys"][0][1]/960,4)
                size="近景"
            elif view and kind in ("gift","five","selfie","hug","lean","shoulder","holiday","power") and view%2:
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
                transition=acting.transition(prev,event,hit)
            transition=event.get("transition",old.get("transition",transition)) if not view and i else old.get("transition",transition)
            row=dict(start=t,end=ends[i],cue=ci,occurrence=occ,action=act,keyword=word,
                     bg=style+"/"+hd["stage"]["place"],size=size,focus=focus,variation=take,
                     move=event.get("move",old.get("move",("push","left","pull","right")[(unique+view)%4])),
                     hero=old.get("hero",False),pace="beat" if fast else "narrative",
                     transition=transition,hd=hd,
                     needsDirection=act=="neutral" or bool(event.get("review")))
            if event.get("prop"):
                row["object"]=event["prop"]
            if event.get("review"):
                row["directionIssue"]=event["review"]
            if interacting and not view and abs(start+hit-when)>.30:
                row["needsDirection"]=True
                row["directionIssue"]=row.get("directionIssue","")+f" 动作落点与词首相差 {start+hit-when:+.2f}s，复看动作准备时间"
            if transition not in acting.WIPES:
                row.update(transition="cut",replacedTransition=transition)
            shots.append(row)
    connect_flights(shots,groups,locked)
    keep_direction(shots,{**RIGS["props"],**notes.get("props",{})})
    # Keep the curb clear for the entire visit. A change of angle or a
    # returning observer must not move the parked bicycle between shots.
    curb={s["hd"]["stage"]["seed"] for s in shots if s["bg"]==style+"/street" and
          any(v.get("companion") or "cycle" in RIGS["motions"].get(v.get("motion"),{}) for v in s["hd"]["layers"])}
    for s in shots:
        if s["hd"]["stage"]["seed"] in curb:
            s["hd"]["stage"]["compact"]=True
    if not locked:
        # Prefer a readable reaction, with three different performances.
        selected=set()
        for section in range(3):
            block=[s for s in shots if int(s["start"]/song["duration"]*3)==section and s["hd"]["layers"]]
            if block:
                def score(s):
                    hd=s["hd"]
                    return (hd["origin"] not in selected,not s["needsDirection"],hd.get("follow")!="prop",
                            s["action"] in ("hug","hands","five","shoulder","selfie","gift","ring","catch","give","show","pickup"),
                            s["action"]!="neutral",s["end"]-s["start"])
                winner=max(block,key=score)
                winner["hero"]=True
                selected.add(winner["hd"]["origin"])
    return shots


def cover_time(shots):
    def candidate(shot):
        start,end=shot["start"],shot["end"]
        hd=shot["hd"]
        times=[hd["origin"]+v.get("at",0)+v["hit"] for v in hd["layers"] if "hit" in v]
        at=next((t for t in times if start<=t<end),None)
        score=(bool(hd["layers"]),shot["action"] in ("gift","five","selfie","hug","hands","bouquet","shoulder","catch","give","show","pickup"),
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
    if hd.get("follow"):
        index=hd.get("followLayer",0)
        if not isinstance(index,int) or not 0<=index<len(hd["layers"]):
            raise ValueError(f"{label} followLayer 指向不存在的演员")
        action=hd["layers"][index].get("motion")
        if ("camera" not in hd or action not in ("handle","exchange","wave","reach","message") or
                hd["follow"] not in {"prop","face","partner"} or
                hd["follow"]=="prop" and action not in ("handle","exchange") or
                hd["follow"]=="partner" and action!="exchange" and not index):
            raise ValueError(f"{label} 跟拍需要指定正确的主体与 camera")
    for i,item in enumerate(hd["layers"],1):
        where=f"{label} 第 {i} 层"
        name=item.get("motion")
        if "pose" in item:
            if not isinstance(item["pose"],str) or not item["pose"].strip() or not item.get("sprite") or name or item.get("changes"):
                raise ValueError(f"{where} 自绘 pose 需要单一 sprite，不能混用 motion 或 changes")
            if "poseBounds" in item:
                box=item["poseBounds"]
                if len(box)!=4 or not all(map(math.isfinite,box)) or box[0]>=box[2] or box[1]>=box[3]:
                    raise ValueError(f"{where} poseBounds 需要原图坐标 [左,上,右,下]")
            if "grip" in item and item["grip"] not in ("leftPalm","rightPalm"):
                raise ValueError(f"{where} grip 指定 leftPalm 或 rightPalm")
        elif "poseBounds" in item or "grip" in item:
            raise ValueError(f"{where} poseBounds 和 grip 只用于自绘 pose")
        if name in ("object","handle","exchange") and item.get("prop") not in rigs.get("props",[]):
            raise ValueError(f"{where} 未知道具，请对照 rigs.json 的 props")
        if "propAt" in item and (type(item["propAt"]) not in (int,float) or not math.isfinite(item["propAt"])
                                 or not rigs["props"].get(item.get("prop"),{}).get("parts")):
            raise ValueError(f"{where} propAt 需要带 parts 的道具和相对图层起点的秒数")
        if name=="catch" and item.get("prop","plane") not in ("plane","bubble"):
            raise ValueError(f"{where} 接住动作支持 plane 或 bubble")
        if name in ("handle","exchange"):
            if item.get("act") not in (acting.SINGLE if name=="handle" else acting.PAIR):
                raise ValueError(f"{where} 检查 {name} 的 act")
            if item.get("role") not in ("boy","girl"):
                raise ValueError(f"{where} role 需要 boy 或 girl")
        if "face" in item and not item.get("pose"):
            if (item.get("sprite") not in ("表情/男生-01-微笑","表情/女生-01-微笑") and
                    name not in ("stride","sprint","handle","exchange","wave","reach","message")) or item.get("changes"):
                raise ValueError(f"{where} 该整姿不支持 face，不能混用 changes")
        if "partner" in item and name!="exchange":
            raise ValueError(f"{where} partner 只用于双人交接")
        for performance in ([item] if "face" in item else [])+([item["partner"]] if "partner" in item else []):
            if not performance.get("face") or performance["face"][0][0]!=0:
                raise ValueError(f"{where} face 从 0 秒开始")
            for channel in ("face","gaze","mouth"):
                last=-1
                for point in performance.get(channel,[]):
                    at,value,*fade=point
                    if not (math.isfinite(at) and at>=0 and at>last):
                        raise ValueError(f"{where} {channel} 时间需要递增")
                    last=at
                    if channel=="face":
                        if value not in ("平静","安心") and not any(k.startswith("表情/") and k.endswith("-"+value) for k in catalog):
                            raise ValueError(f"{where} 未知表情 {value}")
                        if fade and (len(fade)>1 or not math.isfinite(fade[0]) or fade[0]<=0):
                            raise ValueError(f"{where} 表情过渡时长应大于零")
                    elif fade or not (-1 if channel=="gaze" else 0)<=value<=1:
                        raise ValueError(f"{where} 检查 {channel} 幅度")
            if "gesture" in performance:
                at,kind=performance["gesture"]
                if not math.isfinite(at) or at<0 or kind not in acting.GESTURES:
                    raise ValueError(f"{where} gesture 需要 [非负秒数,头部动作]")
            if any(not math.isfinite(v) or v<0 for v in performance.get("blinks",[])):
                raise ValueError(f"{where} blinks 需要非负的眨眼秒数")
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


def review_direction(info):
    """Compare the edited performances, not shot labels or the number of cuts."""
    scores={}
    seen={}
    issues=[]
    for shot in info["shots"]:
        ci=shot["cue"]
        if ci is None or not shot.get("hd"):
            continue
        hd=shot["hd"]
        origin=hd.get("origin",shot["start"])
        plays=scores.setdefault(ci,{})
        if origin in plays:
            continue
        layers=hd["layers"]
        roles=[]
        for layer in layers:
            mood=tuple(v[1] for v in layer.get("face",[]))
            partner=tuple(v[1] for v in layer.get("partner",{}).get("face",[]))
            roles.append((layer.get("pose") or layer.get("act",layer.get("motion",layer.get("sprite"))),
                          layer.get("role"),layer.get("prop"),mood,partner,
                          tuple(v.get("gesture",[None,None])[1] for v in (layer,layer.get("partner",{}))),
                          tuple(v[1] for v in layer.get("changes",[]))))
            if "act" not in layer:
                continue
            if layer["act"]=="refuse" and mood and mood[-1] in {"大笑","期待","微笑"}:
                issues.append(f"第 {ci+1} 句拒收后仍在笑，核实是否有意反转")
            if layer["act"] in {"miss","refuse"} and layer.get("accent")=="spark":
                issues.append(f"第 {ci+1} 句核实落空后出现的成功提示")
        plays[origin]=tuple(roles)
    for ci,plays in scores.items():
        line=info["cues"][ci]["text"]
        key=(re.sub(r"\W","",line).lower(),tuple(plays.values()))
        if key in seen:
            issues.append(f"第 {ci+1} 句和第 {seen[key]+1} 句表演相同，复核重唱时的动作结果或对方回应")
        else:
            seen[key]=ci
    return issues


def signature(shot):
    """Compare actual cast, framing and stage, not just the semantic tag."""
    hd=shot["hd"]
    scene=hd.get("stage",{})
    layers=tuple((v.get("motion",v.get("sprite")),v.get("pose"),tuple(v["keys"][0][1:4]),v.get("role"),
                  v.get("prop"),v.get("act"),tuple(c[1] for c in v.get("changes",[])+v.get("face",[]))) for v in hd["layers"])
    return scene.get("place",shot.get("bg")),scene.get("light"),tuple(hd.get("camera",())),hd.get("subject"),hd.get("view"),layers
