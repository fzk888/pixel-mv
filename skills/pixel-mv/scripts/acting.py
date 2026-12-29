"""Resolve editable acting notes against a song's words, not a fixed shot list."""
import math
import re

SINGLE = {"catch", "miss", "release", "drop", "show", "hold", "pickup"}
PAIR = {"give", "refuse"}
CONTACT = SINGLE | PAIR
PARALLEL = {"wave","reach","message","show","hold","pickup","drop"}
# Sprite pair, scale and height of the support point at rest.
COMPANIONS = {
    "friend":("01-眼镜男生-扶包","01-眼镜男生-挥手",.32,393),
    "friendGirl":("02-短发女生-抱书","02-短发女生-指路",.32,393),
    "florist":("03-花店店主-捧花","03-花店店主-递花",.32,393),
    "grandpa":("04-爷爷-看照片","04-爷爷-眺望",.32,393),
    "cat":("05-橘猫-端坐","05-橘猫-扑跳",.23,431),
    "dog":("06-柯基-歪头","06-柯基-奔跑",.24,431),
    "rabbit":("07-白兔-熟睡","07-白兔-跃起",.21,431),
    "bird":("08-麻雀-鸣叫","08-麻雀-展翅",.16,316),
    "cloud":("09-天气云-下雨","09-天气云-放晴",.19,206),
    "envelope":("10-信封-等待","10-信封-拆信",.2,371),
    "clock":("11-闹钟-打盹","11-闹钟-响铃",.22,426),
    "heart":("12-爱心-欢喜","12-爱心-心碎",.18,316),
}
PLACES = {"city", "garden", "street", "room", "shore", "sky", "window", "split",
          "cosmos", "jewel", "game", "desk", "album", "music", "burst"}
LIFE = {"traffic", "walkers", "tide", "bunting", "petals", "fireflies", "birds", "shafts", "dust", "ripples",
        "haze", "reflection", "reeds"}
WEATHER = {"", "rain", "snow", "leaves", "cloud"}
SHOPS = {"home":r"住宅|家门口|公寓楼","books":r"书店|书屋|书局|bookshop|bookstore",
         "cafe":r"咖啡屋|咖啡厅|咖啡馆|coffee shop|caf[eé]\b","florist":r"花店|花铺|florist|flower shop",
         "records":r"唱片店|唱片行|音像店|record store|record shop","studio":r"照相馆|摄影馆|相馆|photo studio"}
# Old tags that describe an event or setting on their own keep their actions.
OBJECTS = {"plane", "pinwheel", "boat", "bubble", "lantern", "sprout", "camera",
           "record", "mug", "umbrella", "key", "ball", "book", "balloon", "shell", "cassette", "apple"}
NOUNS = {
    "key": r"钥匙|鑰匙|\bkeys?\b",
    "flower": r"花束|一束花|一朵花|雏菊|鲜花|玫瑰|花(?!店|开|园|火|掉|费)|\b(?:flowers?|bouquet|rose)\b",
    "ball": r"皮球|彩球|沙滩球|(?<!气)球(?!场|队)|\bball\b",
    "star": r"星星|一颗星|\bstars?\b",
    "leaf": r"枫叶|落叶|树叶|叶子|\bleaf\b",
    "book": r"书本|书籍|日记本|(?<![情证])书(?!店|包|写|信|房)|\bbooks?\b",
    "phone": r"手机|电话|\bphone\b",
    "letter": r"信封|来信|情书|信纸|(?<![相自微坚])信(?!息|号|任|用|心|仰|不|念)|\bletters?\b",
    "photo": r"相片|照片|拍立得|\bphotos?\b",
    "gift": r"礼物|禮物|礼盒|\bgifts?\b",
    "ring": r"戒指|指环|钻戒|\bring\b",
    "balloon": r"气球|氣球|\bballoons?\b",
    "shell": r"贝壳|貝殼|海螺|\b(?:sea)?shells?\b",
    "cassette": r"磁带|录音带|\bcassette\b",
    "apple": r"苹果|蘋果|\bapples?\b",
    "heart": r"爱心|小红心|心形",
    "umbrella": r"雨伞|伞|\bumbrella\b",
}
VERBS = {
    "miss": r"(?:没|未)[有能]*接(?:到|住)|接不住|没能抓住|扑了?个?空|\b(?:miss(?:ed)?(?!\s+(?:you|him|her|them|me)\b)|couldn't catch|didn't catch|failed to catch)\b",
    "refuse": r"拒(?:绝|收)|不肯收|不收下|不愿接|没(?:有)?接(?!住|到)|不接(?!电话)|推回|\b(?:refus(?:e[ds]?|ing)|reject(?:ed)?)\b",
    "pickup": r"捡(?:起|到|了)?|拾起|拾到|捡回来|撿起|\bpick(?:s|ed|ing)? (?:it )?up\b",
    "release": r"扔出|丢出|扔掉|丢掉|掷出|抛(?:出|向|起|给|开)|放飞|放走|撒开|松开|松手|扔|放开|\b(?:thro(?:w|ws|wing|wn)|threw|toss(?:ed)?|releas(?:e[ds]?|ing)|let go)\b",
    "drop": r"滑落|掉落|掉在|掉到|掉了|摔落|打翻|失手|弄掉|脱手|跌落|\bdrop(?:ped|s|ping)?\b",
    "give": r"递(?:给|出|来|去|上|过)?|送给|送出|交给|转交|还给|送[她他你我]|送(?=花|礼物)|\b(?:g[ia]ve|gives|giving|pass(?:es|ed|ing)?|hand(?:s|ed|ing)?)\b",
    "catch": r"接住|接过|接到|收下|接下|落在.{0,5}手|抓住|接(?:了|着)?(?=[那这纸球泡钥])|\b(?:catch(?:es|ing)?|caught|receive[sd]?)\b",
    "show": r"举(?:起|高|着)|扬起|展示|亮出|拿给|拿出|掏出|摊开|捧高|高举|\b(?:show(?:s|ed|ing)?|rais(?:e[ds]?|ing)|lift(?:ed|s)?)\b",
    "hold": r"抱紧|怀抱|搂着|揽入|握(?:紧|住|着)|捧(?:起|住|着)?|拿(?:起|着|在手)|攥(?:紧|着|住)|贴在|抱着|手[里中](?:的|有)|手心里|紧抱|\b(?:hold(?:s|ing)?|held|clutch(?:ed|ing)?)\b",
}
GESTURES = {
    "nod": r"点(?:了点|点|了下|了)?头|\bnod(?:s|ded|ding)?\b",
    "shake": r"摇(?:了摇|摇|了下|了)?头|\b(?:shake[s]?|shook|shaking) (?:his|her|my) head\b",
    "down": r"低(?:下了?|着|了)?头|垂(?:下|着)?眼|垂眸|\blook(?:s|ed|ing)? down\b",
    "up": r"抬(?:起了?|着|了)?头|仰(?:起|着)?头|抬眸|\blook(?:s|ed|ing)? up\b",
    "avert": r"移开(?:了)?(?:视线|目光)|避开.{0,2}(?:视线|目光)|别过脸|\blook(?:s|ed|ing)? away\b",
}
GESTURABLE = CONTACT|{"face","walk","run"}
FEELINGS = {
    "含泪微笑": r"含[着著]?泪.{0,3}笑|带[着著]?泪.{0,3}笑|泪中带笑|破涕为笑|笑着哭",
    "忍泪": r"忍[住着]?(?:眼泪|泪水|泪|不哭|没哭)|红了眼|眼泪.{0,5}打转|泪眼|眼眶.{0,3}红|(?:不让|忍着不让|强忍|忍住).{0,4}(?:眼泪|泪水)|想哭.{0,4}忍住|\b(?:hold(?:ing)?|held) back (?:the |my |her |his )?tears\b",
    "落泪": r"落泪|流泪|流下眼泪|掉眼泪|含泪|泪水滑落|哭了|哭泣|哭着|\b(?:tears?|crying)\b",
    "痛哭": r"大哭|痛哭|崩溃|泪如雨下",
    "失落": r"不开心|不高兴|笑不出|无精打采|失落|难过|难受|悲伤|不舍|伤心|心碎|心痛|遗憾|失望|沮丧|孤单|忧伤|垂头|低落|\b(?:sad(?:ly)?|upset|heartbroken|disappointed)\b",
    "微笑": r"微笑|笑着|笑了|浅笑|开心|快乐|高兴|笑颜|笑容|\b(?:smil(?:e[sd]?|ing)|happy|happily)\b",
    "大笑": r"大笑|哈哈|欢笑|\blaugh(?:ed|ing)?\b",
    "害羞": r"害羞|脸红|羞涩|\bshy(?:ly)?\b",
    "安心": r"安心|放心|松了口气|释然|如释重负",
    "生气": r"生气|气愤|愤怒|怒气|\bangr(?:y|ily)\b",
    "赌气": r"赌气|气鼓鼓|不服|撅嘴|噘嘴",
    "无语": r"无语|无奈|尴尬|翻白眼",
    "慌张": r"慌张|慌忙|紧张|慌乱|害怕|惊慌|\bnervous(?:ly)?\b",
    "疑惑": r"疑惑|不解|纳闷|犹豫|迟疑",
    "期待": r"期待|盼望|兴奋",
    "惊讶": r"惊讶|惊喜|吃惊|愣住|吓了?一跳",
    "平静": r"安静|静静|沉默|平静|默默|面无表情|没(?:有)?(?:再|在)?(?:笑|哭)",
}
NEG = re.compile(r"(?:没有|不再|别再|从不|没能|不要|从未|没|未|不|别|无|不敢|不想|无法|不会|不愿|不能)(?:再|在|了|过)?\s*$|(?:don't|won't|never|can't|not|didn't|cannot|couldn't)\s+$",re.I)
BREAK = re.compile(r"[。？！?!,，、；;]|(?:然后|接着|后来|转身又|紧接着|却又|随后|再把|又把|\bthen\b)",re.I)
SUBJECT = re.compile(r"她|他|女孩|男孩|姑娘|男生|女生|少女|少年|我(?!们)|\b(?:she|he|I)\b",re.I)


def moments(patterns, line):
    """One token per span. Longer and more specific phrases win over fragments."""
    result=[]
    for key,pattern in patterns.items():
        for m in re.finditer(pattern,line,re.I):
            if not any(i<m.end() and m.start()<j for i,j,_ in result):
                result.append((m.start(),m.end(),key))
    return sorted(result)


def instant(cue, pos):
    times=cue.get("times") or cue.get("estimatedWordTimes")
    if times and pos<len(times):
        return times[pos][0]
    return cue["start"]+(cue["end"]-cue["start"])*pos/max(1,len(cue["text"]))


def role_of(line, pos, fallback):
    names=[]
    for m in SUBJECT.finditer(line,0,pos+1):
        prefix=line[:m.start()]
        if line[m.end():m.end()+1]=="的" and not re.match(r"的(?:眼|脸|嘴|泪|表情)",line[m.end():]):
            continue
        # The subject of 看着他举起... is different from 对着他挥手.
        if (re.search(r"[给和跟对向替从陪与为帮朝让着把见等看]$|\b(?:to|for|with)\s+$",prefix,re.I)
                and not re.search(r"(?:看(?:见|着)?|望着|等着|发现)$",prefix)):
            continue
        names.append(m)
    if not names:
        return fallback
    return "girl" if names[-1][0].lower() in ("她","女孩","姑娘","女生","少女","she") else "boy"


def feelings(cue,a=0,b=None):
    line=cue["text"]
    return [[instant(cue,a+i),name] for i,_,name in moments(FEELINGS,line[a:b])
            if not NEG.search(line[:a+i])]


def interpret(cue, hits, previous, named, nouns):
    """Extract supported physical events and uncertain negations by clause."""
    line=cue["text"]
    nouns=list(named)+[v for v in nouns if not any(l<v[1] and v[0]<r for l,r,_ in named)]
    nouns.extend((i,j,tag) for tag,word,at,i,j in hits if tag in OBJECTS and
                 not any(l<j and i<r for l,r,_ in nouns))
    verbs=moments(VERBS,line)
    clauses=[0]+[m.end() for m in BREAK.finditer(line)]+[len(line)+1]
    results=[]
    last=previous
    for a,b in zip(clauses,clauses[1:]):
        candidates=[(i,j,tag) for i,j,tag in nouns if a<=i<b]
        for i,j,act in verbs:
            if not a<=i<b:
                continue
            # A hand held by a person, a phone call, and a gift being refused
            # are not interchangeable with a prop resting on a hand.
            if re.search(r"接到.{0,3}电话|收下.{0,3}祝福|手(?:牵|拉)手|hand in hand",line[i:b],re.I):
                continue
            obj=min(candidates,key=lambda x:min(abs(x[0]-j),abs(x[1]-i)),default=None)
            if obj and len(re.sub(r"\s+","",line[min(obj[1],j):max(i,obj[0])]))>13:
                obj=None
            if not obj and last and (re.search(r"它|那件|这个|\bit\b",line[a:b],re.I) or
                                     (results and act in PAIR|{"release","drop","show","hold","catch","miss"} and
                                      not re.search(r"(手(?!心|里|中)|肩|你我|我们)",line[j:b]))):
                obj=(i,j,last)
            if not obj:
                continue
            lo,hi,prop=obj
            # Relative clauses describe provenance, not a second performance.
            if lo>=j and "的" in line[j:lo] and act in {"give","release"}:
                if results and results[-1]["prop"]==prop:
                    continue
                if re.fullmatch(r"(?:给|向)?[她他你我]?(?:来|过|去)?的(?:那|这)?(?:一[份只个枚张朵本颗])?",line[j:lo]):
                    results.append(dict(act="object",prop=prop,pos=lo,word=line[lo:hi],when=instant(cue,lo)))
                    last=prop
                    continue
            if act=="hold" and re.search(r"(?:hold(?:s|ing)?|held)\b.{0,8}\bhands?\b|抱着[他她你我](?!的)",line[i:b],re.I):
                continue
            if act=="drop" and re.search(r"(眼泪|泪水|泪滴|雨水|雨滴)$",line[a:i]):
                continue
            if act=="give" and line[i:j].lower()=="hand" and not re.search(r"^\s+(?:you|her|him|me|the|a|my)\b",line[j:],re.I):
                continue
            if prop=="phone" and (act in {"catch","miss","refuse"} and
                                  (line[lo:hi] in {"电话","来电"} or line[i:j] in ("接到","接了","接","没接","没有接","不接"))):
                continue
            negated=NEG.search(line[a:i]) or re.search(r"不[想愿肯]再?$",line[a:i])
            if negated:
                act="object"
            event=dict(act=act,prop=prop,pos=i,word=line[i:j],when=instant(cue,i),
                       feelings=feelings(cue,a,b))
            if negated:
                event["review"]="否定或意愿未落实，只展示物件"
            if act=="refuse":
                event["receiver"]=True
            same=results and results[-1]["prop"]==prop
            if same and act=="miss" and results[-1]["act"]=="give":
                results[-1]["act"]="release"
            if same and act in ("catch","refuse") and results[-1]["act"]=="give":
                results[-1]["act"]="refuse" if act=="refuse" else "give"
                results[-1]["word"]=line[results[-1]["pos"]:j]
            else:
                results.append(event)
            last=prop
    return results


def reactions(cue,events):
    """Assign emotional beats to the person experiencing them, not to every layer."""
    if len(events)!=1 or events[0]["act"] not in GESTURABLE|{"wave","message","power","reach"}:
        return
    e=events[0]
    line=cue["text"]
    active=role_of(line,e["pos"],"boy")
    if e.get("receiver"):
        active="girl" if active=="boy" else "boy"
    own,other=[],[]
    for i,j,name in moments(FEELINGS,line):
        if NEG.search(line[:i]):
            continue
        target=own if role_of(line,i,active)==active else other
        target.append((i,j,name))
    e["feelings"]=[[instant(cue,i),name] for i,_,name in own]
    if other:
        beats=[[instant(cue,i),name] for i,_,name in other]
        if e["act"] in PAIR|{"wave","message","face"}:
            e["partnerFeelings"]=beats
        else:
            i,j,_=other[0]
            events.append(dict(act="face",pos=i,word=line[i:j],when=beats[0][0],feelings=beats))
            events.sort(key=lambda event:event["when"])


def gestures(cue,events):
    """A head beat may be an answer to a hand action, on a different word."""
    if len(events)!=1:
        return
    e=events[0]
    line=cue["text"]
    for i,j,kind in moments(GESTURES,line):
        if NEG.search(line[:i]) or re.search("不想再|不要再|还没有|不愿意|不肯",line[max(0,i-4):i]):
            continue
        when=instant(cue,i)
        if e["act"] in {"neutral","lonely","smile","nerves","shy","welling","weep","cry","sky","dialogue","environment"}:
            e.update(act="face",pos=i,word=line[i:j],when=when,feelings=feelings(cue))
        if e["act"] not in GESTURABLE:
            continue
        who=role_of(line,e["pos"],"boy")
        if e.get("receiver"):
            who="girl" if who=="boy" else "boy"
        other=role_of(line,i,who)!=who
        if other and e["act"] not in PAIR|{"face"}:
            continue
        if other and e["act"]=="give" and kind=="shake":
            e.update(act="refuse",review="核实摇头是否表示拒收")
        key="partnerGesture" if other else "gesture"
        e.setdefault(key,dict(id=kind,when=when))


def numbers(row, count):
    return (isinstance(row, list) and len(row)==count and
            all(type(x) in (int,float) and math.isfinite(x) for x in row))


def check_model(name, model):
    if not re.fullmatch(r"[a-zA-Z][a-zA-Z0-9_-]*",name):
        raise ValueError(f"道具名 {name} 请使用英文标识")
    if not isinstance(model,dict) or not isinstance(model.get("label"),str) or not model["label"].strip() or model.get("physics") not in {"solid","rise","glide","flutter","bounce"}:
        raise ValueError(f"{name} 缺少道具名称 label 或运动类型 physics")
    aliases=model.get("aliases",[])
    if not isinstance(aliases,list) or any(not isinstance(s,str) or not s.strip() for s in aliases):
        raise ValueError(f"{name} aliases 需要非空简称组成的列表")
    grip=model.get("grip",[])
    scale,span=model.get("scale"),model.get("span")
    if (not numbers(grip,2) or max(map(abs,grip))>80 or not numbers([scale,span],2)
            or not 0<scale<=1.5 or not 0<span<=80):
        raise ValueError(f"{name} grip、scale 或 span 范围有误")
    if model.get("grasp","palm") not in ("palm","stem","pinch"):
        raise ValueError(f"{name} grasp 可选 palm、pinch、stem")
    if "directional" in model and not isinstance(model["directional"],bool):
        raise ValueError(f"{name} directional 请填 true 或 false")
    if "bottom" in model and (not numbers([model["bottom"]],1) or not 0<=model["bottom"]-grip[1]<=80):
        raise ValueError(f"{name} bottom 为底部纵坐标，需要在握点下方 0 至 80 单位")
    if not model.get("paths") or any(not isinstance(p,list) or not 2<=len(p)<=5 or
                                     len(p)==5 and not isinstance(p[4],str) or
                                     not isinstance(p[0],str) or not p[0].lstrip().startswith(("m","M")) for p in model["paths"]):
        raise ValueError(f"{name} 需要 paths，每项为 [路径,填色,可选描边,可选线宽,可选部件名]")
    parts=model.get("parts",{})
    if not isinstance(parts,dict) or "" in parts or set(parts)!={p[4] for p in model["paths"] if len(p)==5}:
        raise ValueError(f"{name} 的 parts 名称与路径引用不一致")
    for key, part in parts.items():
        where=f"{name} 部件 {key}"
        if (not isinstance(part,dict) or not numbers(part.get("pivot"),2) or
                not isinstance(part.get("loop",False),bool)):
            raise ValueError(f"{where} 需要 pivot [轴心 x,轴心 y]，loop 可选布尔值")
        keys=part.get("keys")
        if (not isinstance(keys,list) or len(keys)<2 or
                any(not numbers(row,6) or row[4]<=0 or not 0<=row[5]<=1 for row in keys)):
            raise ValueError(f"{where} 至少两帧 [秒,横移,纵移,角度,正倍率,不透明度 0–1]")
        if keys[0][0]!=0 or any(a[0]>=b[0] for a,b in zip(keys,keys[1:])):
            raise ValueError(f"{where} 必须从 0 秒开始且时间递增")


def check_notes(notes,cues,props):
    if not isinstance(notes,dict) or set(notes)-{"cues","props"}:
        raise ValueError("分镜文件顶层只接受 cues 和 props")
    if any(not isinstance(notes.get(key,{}),dict) for key in ("props","cues")):
        raise ValueError("props 和 cues 是按名称、句号索引的对象")
    for name,model in notes.get("props",{}).items():
        if name in props:
            raise ValueError(f"请给自绘道具 {name} 单独命名")
        check_model(name,model)
    indices={str(i) for i in range(1,len(cues)+1)}
    for n in notes.get("cues",{}):
        if n not in indices:
            raise ValueError(f"不存在第 {n} 句，请从 1 开始编号")


OPTIONS = {"act","prop","actor","mood","partnerMood","gesture","partnerGesture","at","on","place","light","weather","weatherAt",
           "wind","life","size","companion","transition","views","move","cueText","reply","response","lightAt","frontage","propAt"}
FACES = set(FEELINGS) | {"眨眼"}
MOVES = {"left","right","push","pull"}
WIPES = {"cut","match","fan","fold","whip","page","cloud","shutter","iris","spark","lantern","petal","door","paper","tiles"}


def anchor(note,cue,fail):
    line=cue["text"]
    if "on" in note:
        word=note["on"]
        if "at" in note or not isinstance(word,str) or not word or word not in line:
            fail("on 应为本句原词，不能和 at 混用")
        i=line.index(word)
        return dict(pos=i,word=word,when=instant(cue,i))
    if "at" in note:
        if not 0<=note["at"]<cue["end"]-cue["start"]:
            fail("at 需要填写从本句起唱算起的秒数")
        when=cue["start"]+note["at"]
        pos=max((i for i in range(len(line)) if instant(cue,i)<=when),default=0)
        return dict(when=when,word="",pos=pos)
    return {}


def check_mood(value,fail):
    moods=value if isinstance(value,list) else [value]
    if not 1<=len(moods)<=3 or set(moods)-FACES:
        fail("请指定 1 至 3 个有效表情")


def head_beat(value,cue,fail):
    note={"id":value} if isinstance(value,str) else value
    if not isinstance(note,dict) or set(note)-{"id","on","at"} or note.get("id") not in GESTURES:
        fail("头部动作可选 nod shake up down avert，也可加 on 或 at")
    return {"id":note["id"],**anchor(note,cue,fail)}


def events(cue, hits, notes, ci, allowed, models, previous, named=()):
    """Map a sung verb or explicit direction to one or more timed events."""
    line=cue["text"]
    # Keep the location on the original lyric clock, but don't hand an actor
    # the "record" inside "record shop". A separate mention can still be held.
    shops=moments(SHOPS,line)
    def in_shop(i,j):
        return any(a<j and i<b for a,b,_ in shops)
    hits=[v for v in hits if not in_shop(v[3],v[4])]
    nouns=[v for v in moments(NOUNS,line) if not in_shop(v[0],v[1])]
    named=[v for v in named if not in_shop(v[0],v[1])]
    auto=interpret(cue,hits,previous,named,nouns)
    if not auto:
        emotions=feelings(cue)
        auto=[dict(act="plead" if k=="hold" else k,word=w,when=at,pos=i,feelings=emotions) for k,w,at,i,j in hits]
        physical={"walk","run","message","power","wave","reach","jump","selfie","five","hug","lean","shoulder","game"}
        if named and not any(e["act"] in physical for e in auto):
            auto=[dict(act="object",prop=k,word=line[i:j],when=instant(cue,i),pos=i)
                  for i,j,k in named if not NEG.search(line[:i])] or auto
        silent=re.search(r"(?:不再|没|未|别|不敢|不愿|不想|无[法人]|不能|从不|不要).{0,5}(?:接|回|打|拨|发|说)|未接|不回复|no reply|didn't (?:text|call)",line,re.I)
        if silent and not any(e["act"]=="message" for e in auto) and re.search(r"回[覆复]|回音|no reply|didn't (?:text|call)",line,re.I):
            auto.insert(0,dict(act="message",word=silent[0],pos=silent.start(),when=instant(cue,silent.start()),feelings=emotions))
        if silent:
            for event in auto:
                if event["act"]=="message":
                    event.update(reply=False)
        if not auto:
            auto=[dict(act=k,word=line[i:j],when=instant(cue,i),pos=i)
                  for i,j,k in nouns if k in OBJECTS and not NEG.search(line[:i])]
        if not auto:
            moods=feelings(cue)
            if moods:
                auto=[dict(act="face",word="",when=moods[0][0],pos=0,feelings=moods)]
            elif shops:
                i,j,_=shops[0]
                auto=[dict(act="environment",word=line[i:j],when=instant(cue,i),pos=i)]
            else:
                auto=[dict(act="neutral",word="",pos=0,when=cue["start"]+.46*(cue["end"]-cue["start"]))]
        # The main verb has priority. A separate beat may show its consequence.
        first=auto[0]
        if first["act"] in {"rain","snow","cloud","sky","neutral"} and (
                re.search(WEATHER_WORDS["clear"],line,re.I) or moments(LIGHT_WORDS,line)):
            first=next((e for e in auto if e["act"] in physical),dict(first,act="environment"))
        if first["act"] in {"lonely","smile","nerves","shy","weep","cry","fight","welling","tearfulSmile","broken"}:
            body=next((e for e in auto if e["act"] in physical),None)
            if body and not BREAK.search(line[min(first["pos"],body["pos"]):max(first["pos"],body["pos"])]):
                first=body
            elif (len(emotions)>1 or (first["act"]=="fight" and first["word"] in ("生气","赌气"))
                  or first["act"] in {"cry","smile","weep"} and emotions and emotions[0][1] in {"平静","失落","忍泪","含泪微笑"}):
                first=dict(first,act="face")
        if first["act"]=="cry" and not emotions and re.search(r"不想|不愿|没让|别让|看不见|藏[着起]|忍|止住",line[:first["pos"]]):
            first=dict(first,act="face",mood="忍泪",review="核实眼泪是否真的落下来")
        other=next((e for e in auto if e["act"] in physical|{"part","smile","cry","weep","shy"}
                    and e["act"]!=first["act"] and abs(e["when"]-first["when"])>.9
                    and (e["act"] in physical or first["act"] not in {"walk","run","wave","message","face","power"})),None)
        auto=sorted([first,other] if other else [first],key=lambda e:e["when"])
    gestures(cue,auto)
    reactions(cue,auto)
    if notes is None or notes=={}:
        return auto
    if notes==[]:
        raise ValueError(f"第 {ci+1} 句动作列表不能为空，自动分镜请用空对象")
    edits=notes if isinstance(notes,list) else [notes]
    # A single note without an action can just set the room, actor or weather.
    if isinstance(notes,dict) and not {"act","on","at","prop"}&set(notes):
        edits=[notes]*len(auto)
    results=[]
    for j,note in enumerate(edits):
        def fail(message):
            raise ValueError(f"分镜第 {ci+1} 句第 {j+1} 个动作 {message}")
        if not isinstance(note,dict) or set(note)-OPTIONS:
            fail("有未知字段 "+str(set(note)-OPTIONS if isinstance(note,dict) else note))
        if "cueText" in note and line!=note["cueText"]:
            fail("歌词已变，请重新核对编号")
        base=auto[min(j,len(auto)-1)]
        if len(edits)==1 and "act" in note:
            base=next((v for v in auto if v["act"]==note["act"]),base)
        e=dict(base)
        # A replacement performance cannot inherit an unrelated verb's time.
        if any(k in note and e.get(k)!=note[k] for k in ("act","prop")):
            e.update(word="",pos=0,when=cue["start"]+.46*(cue["end"]-cue["start"]))
            e.pop("reply",None)
            e.pop("gesture",None)
            e.pop("partnerGesture",None)
        e.update(anchor(note,cue,fail))
        e.update(note)
        if "act" in note:
            e.pop("review",None)
            e.pop("receiver",None)
        if "prop" in note and "act" not in note and e["act"] not in CONTACT:
            e["act"]="object"
        action=e["act"]
        if action not in allowed|CONTACT|{"face","object","environment"}:
            fail("不支持的 act "+str(action))
        if action in CONTACT|{"object"}:
            if e.get("prop") not in models:
                fail("请指定存在的 prop")
        elif "prop" in note:
            fail("该动作不使用 prop，请选物件动作")
        else:
            e.pop("prop",None)
        for key,choices in (("actor",{"boy","girl"}),("place",PLACES),("light",{"day","dusk","night"}),
                            ("weather",WEATHER),("move",MOVES),("transition",WIPES),("frontage",SHOPS),
                            ("size",{"远景","全景","中景","近景","特写"})):
            if key in note and note[key] not in choices:
                fail(f"未知 {key} {note[key]}")
        if "propAt" in note:
            t=note["propAt"]
            if not models.get(e.get("prop"),{}).get("parts"):
                fail("propAt 需要带 parts 的自绘道具")
            if type(t) not in (int,float) or not 0<=t<cue["end"]-cue["start"]:
                fail("propAt 填相对本句起点的秒数")
        if "frontage" in note and note.get("place","street")!="street":
            fail("frontage 需要 street 街景")
        if "companion" in note:
            part=note["companion"]
            if isinstance(part,str):
                part={"id":part}
            if (not isinstance(part,dict) or set(part)-{"id","on","at","reverse"} or
                    part.get("id") not in COMPANIONS or not isinstance(part.get("reverse",False),bool)):
                fail("companion 请使用配角名或填写 id、on 或 at、reverse")
            e["companion"]={**part,**anchor(part,cue,fail)}
        for k in ("weather","light"):
            if k+"At" in note:
                if k not in note:
                    fail(k+"At 需要指定 "+k)
                if not 0<=note[k+"At"]<cue["end"]-cue["start"]:
                    fail(k+"At 需要填写从本句起唱算起的秒数")
        if "reply" in note and (action!="message" or not isinstance(note["reply"],bool)):
            fail("reply 仅支持消息动作的布尔值")
        if "life" in note and (not isinstance(note["life"],list) or set(note["life"])-LIFE):
            fail("life 需要环境动效列表")
        if "wind" in note and not -3<=note["wind"]<=3:
            fail("风向强度 wind 应在 -3 到 3")
        if "response" in note:
            reply=note["response"]
            if (not isinstance(reply,dict) or set(reply)-{"act","on","at","mood","prop","reply","gesture"}
                    or {"partnerMood","partnerGesture"}&note.keys() or action not in PARALLEL or reply.get("act") not in PARALLEL):
                fail("response 需要独立的回应动作和表情，可选 "+", ".join(sorted(PARALLEL)))
            if reply["act"] in CONTACT:
                if reply.get("prop") not in models:
                    fail("response 请指定存在的 prop")
            elif "prop" in reply:
                fail("该回应动作不需要道具")
            if "reply" in reply and (reply["act"]!="message" or not isinstance(reply["reply"],bool)):
                fail("response 的 reply 仅用于消息动作")
            if "mood" in reply:
                check_mood(reply["mood"],fail)
            e["response"]={**reply,**anchor(reply,cue,fail)}
            if "gesture" in reply:
                if reply["act"] not in GESTURABLE:
                    fail("response 中的头部动作需要可活动头颈的持物姿势")
                e["response"]["gesture"]=head_beat(reply["gesture"],cue,fail)
        if "views" in note:
            if not isinstance(note["views"],list) or not note["views"] or set(note["views"])-{"wide","medium","face","partner","prop"}:
                fail("views 请按顺序填写机位")
            if "response" in note:
                if "prop" in note["views"] and not (e.get("prop") or e["response"].get("prop")):
                    fail("prop 机位需要至少一人持物")
            elif action not in CONTACT or ("partner" in note["views"] and action not in PAIR):
                fail("views 用于物件表演，partner 用于双人互动")
        for key in ("mood","partnerMood"):
            if key in note:
                check_mood(note[key],fail)
        if {"mood","gesture","partnerGesture"}&note.keys() and action not in GESTURABLE|{"wave","message","power","reach"}:
            if action in {"neutral","smile","nerves","shy","dialogue","cry","weep","welling","tearfulSmile","lonely","fight","heart","broken","wish"}:
                action=e["act"]="face"
            else:
                fail("该动作使用整姿，请单列 face 反应镜头或改用可驱动表情的动作")
        if "partnerMood" in note and action not in PAIR|{"face","wave","message"}:
            fail("partnerMood 用于双人递接、挥手、消息或双人正面反应")
        for key,allowed_acts in (("gesture",GESTURABLE),("partnerGesture",PAIR|{"face"})):
            if key in note:
                if action not in allowed_acts:
                    fail(f"{key} 需要能转动头颈的表演，请用持物或正面反应镜头")
                e[key]=head_beat(note[key],cue,fail)
        if results and e["when"]<=results[-1]["when"]:
            fail("多个动作需依次指定 on 或 at")
        results.append(e)
    return results


def prop_names(models):
    """Literal project vocabulary, longest alias first. Don't match 'pin' in 'spring'."""
    names={}
    for name,model in models.items():
        for word in [model["label"],*model.get("aliases",[])]:
            s=word.strip().lower()
            if names.setdefault(s,name)!=name:
                raise ValueError(f"自绘道具 {name} 和 {names[s]} 使用了相同的名称 {word}")
    if not names:
        return lambda line: []
    def token(s):
        return (r"(?<![a-z])" if s[0].isascii() and s[0].isalpha() else "")+re.escape(s)+(
            r"(?![a-z])" if s[-1].isascii() and s[-1].isalpha() else "")
    pattern=re.compile("|".join(token(s) for s in sorted(names,key=len,reverse=True)),re.I|re.ASCII)
    return lambda line: [(m.start(),m.end(),names[m[0].lower()]) for m in pattern.finditer(line)]


def prepare(cues, recognize, notes, allowed, props):
    check_notes(notes,cues,props)
    catalog={**props,**notes.get("props",{})}
    named=prop_names(notes.get("props",{}))
    result=[]
    previous=None
    owner=None
    for ci,cue in enumerate(cues):
        line=cue["text"]
        hits=recognize(cue)
        choices=events(cue,hits,notes.get("cues",{}).get(str(ci+1)),ci,allowed,catalog,previous,named(line))
        for event in choices:
            act=event["act"]
            if act in OBJECTS:
                event.update(act="object",prop=act)
            if "actor" not in event:
                pos=event["pos"]
                actor=role_of(line,pos,owner if owner and previous and previous==event.get("prop") else "boy")
                if event.get("receiver"):
                    actor="girl" if actor=="boy" else "boy"
                event["actor"]=actor
            previous=event.get("prop")
            owner=event["actor"]
            if "response" in event:
                response=event["response"]
                response["actor"]="girl" if event["actor"]=="boy" else "boy"
                if not previous and response.get("prop") and response["act"]!="drop":
                    previous=response["prop"]
                    owner=response["actor"]
            if event["act"]=="give":
                owner="boy" if owner=="girl" else "girl"
            if event["act"] in ("miss","release","drop","object"):
                owner=None
        result.append(choices)
    return result


def group(cuts, duration, directed, locked):
    """Split a performance only at an available cut or a safe narrative break."""
    groups=[]
    i=0
    while i<len(cuts):
        start,ci,*_=cuts[i]
        stop=i+1
        while ci is not None and stop<len(cuts) and cuts[stop][1]==ci:
            stop+=1
        end=cuts[stop][0] if stop<len(cuts) else duration
        choices=directed[ci] if ci is not None else [dict(act="instrumental",word="",pos=0,
                                                         when=start+(end-start)*.46,actor="boy")]
        primary=choices[0]
        for event in choices[1:]:
            target=event["when"]-.36
            earliest=max(cuts[i][0]+.6,primary["when"]+.22)
            latest=min(end-.62,event["when"]-.10)
            possible=[j for j in range(i+1,stop) if earliest<=cuts[j][0]<=latest]
            if possible:
                split=min(possible,key=lambda j:abs(cuts[j][0]-target))
            elif not locked and not cuts[i][-1] and earliest<=latest:
                point=round(max(earliest,min(target,latest)),6)
                split=next((j for j in range(i+1,stop) if cuts[j][0]>point),stop)
                if point-cuts[split-1][0]<.45 or (cuts[split][0] if split<stop else end)-point<.45:
                    primary["review"]="两个动作间隔过短，复核第二个落点"
                    continue
                cuts.insert(split,(point,*cuts[i][1:]))
                stop+=1
            else:
                primary["review"]="切点不足，复核未分镜的 "+event["act"]
                continue
            groups.append((i,split,primary))
            i,primary=split,event
        groups.append((i,stop,primary))
        i=stop
    # User-specified cuts can divide a narrative performance. Music-locked
    # and restyled edits report shortages rather than moving existing beats.
    expanded=[]
    added=0
    for first,stop,event in groups:
        first+=added
        stop+=added
        views=event.get("views",[])
        requested=len(views)
        if requested and requested>=stop-first:
            left=cuts[first][0]
            right=cuts[stop][0] if stop<len(cuts) else duration
            if not locked and not cuts[first][-1] and right-left>=requested*.4:
                times=[left+(right-left)*j/requested for j in range(requested+1)]
                response=event.get("response",{})
                for target in ("prop","face","partner"):
                    # Give the hands a readable lead-in, including when the
                    # contact falls exactly on a uniform view boundary.
                    beat=event.get("partnerGesture" if target=="partner" else "gesture",{})
                    if target=="partner" and response:
                        beat=response.get("gesture",{})
                    if target not in views or target!="prop" and not response and "when" not in beat:
                        continue
                    k=views.index(target)
                    when=event["when"]
                    if target=="partner" or target=="prop" and not event.get("prop"):
                        when=response.get("when",when+min(.32,.38*(right-when)))
                    if target!="prop" and "when" in beat:
                        when=beat["when"]
                    if k:
                        times[k]=max(left+.4*k,min(times[k],when-.19))
                        for j in range(k-1,0,-1):
                            times[j]=min(times[j],times[j+1]-.4)
                    if k+1<requested:
                        times[k+1]=min(right-.4*(requested-k-1),max(times[k+1],when+.24))
                        for j in range(k+2,requested):
                            times[j]=max(times[j],times[j-1]+.4)
                    if not times[k]<=when<times[k+1]:
                        event["review"]="指定机位和动作落点相隔过远，复看切点"
                fresh=[(round(at,6),*cuts[first][1:]) for at in times[1:-1]]
                added+=requested-(stop-first)
                cuts[first+1:stop]=fresh
                stop=first+requested
            elif requested>stop-first:
                event["review"]=f"要求 {requested} 个机位，当前切点只能容纳 {stop-first} 个"
        expanded.append((first,stop,event))
    return expanded


DEFAULTS = {
    "catch": ("平静","惊讶","微笑"), "miss": ("期待","惊讶","慌张"), "hold": ("平静","微笑","安心"),
    "pickup": ("疑惑","平静","微笑"), "show": ("微笑","期待","微笑"),
    "release": ("平静","期待","微笑"), "drop": ("平静","惊讶","慌张"),
    "give": ("平静","微笑","害羞"), "refuse": ("平静","疑惑","失落"),
    "walk": ("平静","平静","平静"), "run": ("平静","平静","平静"),
    "face": ("平静","疑惑","平静"), "wave": ("微笑","大笑","微笑"),
    "message": ("平静","惊讶","微笑"), "power": ("平静","惊讶","无语"),
    "reach": ("平静","慌张","失落"),
}


def expression(event,start,span,hit,partner=False):
    """Resolve physical time here, never inside a speed-warped gesture."""
    act=event["act"]
    value=event.get("partnerMood" if partner else "mood")
    result=hit+.55*(span-hit)
    first=hit
    if partner:
        first+=min(.22,(span-hit)*.26)
        result+=min(.17,(span-hit)*.2)
    if value:
        default=[value] if isinstance(value,str) else list(value)
    elif act=="message" and event.get("reply") is False:
        default=("平静","疑惑","失落")
    elif partner:
        default=("疑惑","无语","赌气") if act=="refuse" else ("平静","惊讶","微笑")
    else:
        default=DEFAULTS.get(act,DEFAULTS["face"])
    times=[0,first,result]
    face=[[round(times[i],5),m] for i,m in enumerate(default)]
    feelings=event.get("partnerFeelings" if partner else "feelings")
    if not value and feelings:
        face=[[0,"平静"]]
        for when,name in feelings:
            when=round(min(span-.03,max(0,when-start)),5)
            if when-face[-1][0]<.14:
                face[-1][1]=name
            else:
                face.append([when,name])
    if event["actor"]=="girl":
        direction=1 if partner else -1
    else:
        direction=-1 if partner else 1
    gaze=[[0,.34*direction],[round(first*.72,5),direction],[round(result,5),direction*(-.56 if act=="refuse" else .06)]]
    blinks=[]
    for i in range(math.ceil(span/2.8)):
        point=(first+.32 if not partner else first+.48)+i*2.8
        if point+.2<span and all(abs(point-a)>.2 for a,_ in face):
            blinks.append(round(point,5))
    face=[v for i,v in enumerate(face) if not i or v[1]!=face[i-1][1]]
    pose=dict(face=face,gaze=gaze,blinks=blinks)
    beat=event.get("partnerGesture" if partner else "gesture")
    if beat:
        at=round(beat["when"]-start,5) if "when" in beat else round(first,5)
        if 0<=at<span:
            pose["gesture"]=[at,beat["id"]]
            if beat["id"]=="nod":
                pose["blinks"]=[point for point in blinks if abs(point-at)>.45]
        else:
            event["review"]="头部反应在当前动作之外，检查机位及动作时间"
    return pose


def interaction(event,start,span,hit,x,z):
    act=event["act"]
    pair=act in PAIR
    pose=expression(event,start,span,hit)
    dark=any(m in {"落泪","痛哭","忍泪","失落","生气","慌张","赌气","无语"} for _,m in pose["face"])
    layer=dict(motion="exchange" if pair else "handle",act=act,prop=event["prop"],role=event["actor"],
               keys=[[0,x,416,round(z,4)]],duration=span,hit=hit,quiet=dark,**pose)
    if pair:
        layer["partner"]=expression(event,start,span,hit,True)
    if not dark and act in ("show","catch","pickup") and pose["face"][-1][1] in {"微笑","大笑","期待","害羞"}:
        layer["accent"]="spark"
    return layer


WEATHER_WORDS={
    "cloud":r"乌云|烏雲|阴云|风暴|\b(?:clouds?|storm)\b",
    "rain":r"下雨|淋雨|雨(?![伞衣鞋具])|\brain(?:s|y|ing)?\b",
    "snow":r"下雪|雪(?![糕人])|\bsnow(?:ing)?\b",
    "leaves":r"落叶|枫叶|秋风|飘落的叶|\bautumn\b",
    "clear":r"雨停|放晴|天晴|雪停|云散|雨过天晴|雨过了|雨后|阳光穿过|\bclears? up\b",
}

LIGHT_WORDS={
    "day":r"天(?:空)?(?:渐渐|慢慢|逐渐|快要)?亮|破晓|日出|太阳(?:升起|出来)|\b(?:daybreak|sunrise|dawn)\b",
    "dusk":r"日落|夕阳(?:西下|落下)|黄昏降临|\bsunset\b",
    "night":r"天(?:空)?(?:渐渐|慢慢|逐渐)?黑|入夜|夜幕(?:降临|落下)|\bnightfall\b",
}


def lighting_track(scene,event,cue,start,previous):
    """Absolute changes let the same sunrise span several edited views."""
    before=previous.get("light") if previous else None
    changes=[]
    if "lightAt" in event:
        changes=[[round(cue["start"]+event["lightAt"],5),event["light"]]]
    elif cue and "light" not in event:
        changes=[[round(instant(cue,i),5),name] for i,j,name in moments(LIGHT_WORDS,cue["text"])
                 if not NEG.search(cue["text"][:i])]
    if changes:
        scene["light"]=changes[-1][1]
    history=previous.get("lighting") if previous and "light" not in event else None
    scene.pop("lighting",None)
    if history and history["changes"][-1][0]>start-1.6:
        changes=history["changes"]+[c for c in changes if c[0]>history["changes"][-1][0]]
        before=history["start"]
    if changes:
        initial=before or ("night" if changes[0][1]=="day" else "day")
        scene["lighting"]={"start":initial,"changes":changes}


def backdrop(scene,event,cue,start,hit,previous):
    """Stage weather in song time. Each angle samples the same envelope."""
    line=cue["text"] if cue else ""
    place=next((p for p,pattern in (
        ("window",r"窗前|窗边|窗外|窗台|window"),
        ("room",r"房间|屋里|家里|卧室|\broom\b"),
        ("shore",r"海岸|海边|海滩|沙滩|河岸|河边|湖畔|\b(?:beach|shore)\b"),
        ("garden",r"花园|公园|花丛|草地|\b(?:park|garden)\b"),
        ("street",r"街头|街角|路口|街道|街上|\bstreet\b"),
        ("city",r"城市|天台|高楼|\bcity\b")) if re.search(pattern,line,re.I)),None)
    if place and scene["place"] not in ("game","desk","album","split","jewel"):
        scene["place"]=place
    shop=event.get("frontage") or next((k for k,p in SHOPS.items() if re.search(p,line,re.I)),None)
    if "frontage" in event or shop and not place and scene["place"] not in ("split","desk","album","game"):
        scene["place"]="street"
    scene.update({k:event[k] for k in ("place","light","wind","life") if k in event})
    outdoor=scene["place"] in {"shore","sky","street","garden","city","room","window"}
    same=previous and previous["place"]==scene["place"]
    if scene["place"]=="street":
        scene["frontage"]=shop or (previous.get("frontage") if same else None)
    if outdoor:
        lighting_track(scene,event,cue,start,previous if same else None)
        # Tree species and the string across a street don't change at sunset.
        initial=scene.get("lighting",{}).get("start",scene["light"])
        scene["autumn"]=previous["autumn"] if same and "autumn" in previous else initial=="dusk"
        scene["bulbs"]=previous["bulbs"] if same and "bulbs" in previous else initial!="day"
    scene["wind"]=event.get("wind",1.4 if re.search("风吹|起风|大风|wind",line,re.I) else .68)
    if "life" not in scene:
        scene["life"]={"city":["traffic"],"street":["walkers"],"shore":["tide"],
                       "garden":["fireflies" if scene["light"]=="night" else "petals"],
                       "window":["dust"],"room":["dust"],"sky":["birds"]}.get(scene["place"],[])
        if outdoor and scene["light"]=="day" and re.search("天亮|清晨|阳光|日出|sunrise|sunlight",line,re.I):
            scene["life"].append("shafts")
    prior=previous.get("climate",{}).get("end",previous.get("weather","")) if previous else ""
    state=prior if same else "snow" if scene["style"]=="winter" else ""
    changes=[]
    if "weather" in event:
        state=event["weather"]
        if "weatherAt" in event:
            changes=[[cue["start"]+event["weatherAt"],state]]
            state=prior if same else ""
    else:
        marks=moments({"clear":WEATHER_WORDS["clear"],**WEATHER_WORDS},line)
        if marks and not same and state=="snow" and marks[0][2]=="snow":
            state=""
        for i,j,name in marks:
            if NEG.search(line[:i]) or re.search("不会再|不要再",line[max(0,i-4):i]):
                continue
            if name=="clear":
                if not changes and not state:
                    state="snow" if "雪" in line[i:j] else "rain" if "雨" in line[i:j] else "cloud"
                name=""
            if name!=(changes[-1][1] if changes else state):
                changes.append([round(instant(cue,i),5),name])
        if not marks and not same and (scene.get("weather") in {"snow","leaves"} or event["act"]=="rain"):
            state=scene["weather"]
    if not outdoor:
        state=""
        changes=[]
    # Carry any unfinished fade through a new lyric, including consecutive
    # changes less than a second apart. A deliberate reset wins.
    if same and outdoor and ("weather" not in event or "weatherAt" in event):
        history=previous.get("climate",{})
        past=history.get("changes",[])
        if past and past[-1][0]>start-1 and past[-1][0]<=start and state==prior:
            state=history["start"]
            changes=past+changes
        impulse=previous.get("impulse")
        if impulse is not None and start-1.23<impulse<=start:
            scene["impulse"]=impulse
    end=changes[-1][1] if changes else state
    scene.update(weather=end,climate={"start":state,"changes":changes,"end":end},accent=hit)
    # A gesture disturbs details already present in the location.
    if event["act"] in {"release","miss","drop","pickup"} and outdoor:
        scene["impulse"]=round(start+hit,5)
    if same and outdoor:
        scene["seed"]=previous["seed"]
        if "side" in previous:
            scene["side"]=previous["side"]


def scenery(scene,event,view,previous):
    """When a place is the subject, frame the part that is actually changing."""
    place=scene["place"]
    size=event.get("size")
    if not view and (size in {"远景","全景"} or not size and previous is None):
        return "wide",None
    x=203 if scene.get("side")==1 else 746
    weather=scene["climate"]
    if place in ("window","room"):
        choices=[("glass",[480,186,1.63]),("wide",None)]
    elif place in {"city","garden","shore","street","sky"}:
        sky=("sky",[480+(x-480)*.58 if place in ("street","garden") else x,145,1.98])
        ground=("road",[480 if place!="street" else x,367,2.18])
        if place=="shore":
            ground=("water",[433,293,1.84])
        if place=="street" and scene.get("frontage") and not view and (
                "frontage" in event or moments(SHOPS,event.get("word",""))):
            choices=[("shop",[x,265,2.23]),("wide",None)]
        elif "lighting" in scene and scene["light"]=="night" and place in {"street","city"}:
            choices=[("lamp",[852 if x<480 else 108,174,2.34]),sky,("wide",None)]
        elif "lighting" in scene or "cloud" in (weather["start"],weather["end"]):
            choices=[sky,ground,("wide",None)]
        elif "rain" in (weather["start"],weather["end"]) or place=="shore":
            choices=[ground,sky,("wide",None)]
        else:
            choices=[("wide",None),sky,ground]
    else:
        return "wide",None
    if size in {"近景","特写"}:
        choices=[c for c in choices if c[1]]
    return next((choice for choice in choices if choice[0]!=previous),choices[0])


def angle(layers, view, total, left, right, event, take, previous):
    """Frame a live prop or partner, keeping the underlying action clock intact."""
    layer=layers[0]
    pair=layer["motion"]=="exchange" or "response" in event
    _,x,y,z=layer["keys"][0]
    hit=layer["hit"]
    elapsed=(left+right)*.5
    if "views" in event:
        choices=event["views"]
        name=choices[view%len(choices)]
    elif total==1:
        name="wide"
    elif view==0:
        name="medium" if take%2 else "wide"
    elif left<=hit<right and layer.get("prop") and event["act"] not in {"miss","drop"}:
        name="prop"
    elif elapsed>hit and (view==total-1 or left<=hit+.36):
        name="partner" if pair else ("medium" if event["act"] in {"miss","drop","release"} else "face")
    elif view==total-1:
        name="wide"
    else:
        name=("face","wide","medium")[(view+take)%3]
    if "views" not in event and name==previous:
        if name=="medium" and elapsed>hit:
            name="face" if view==total-1 else "wide"
        elif name=="wide" and left<hit:
            name="face"
        else:
            name="medium"
    if "views" not in event and total>1 and name in ("prop","face","partner"):
        # An insert should not conceal the visible answer to a gesture.
        other=layers[1] if "response" in event else layer.get("partner",{})
        for angle,actor in (("face",layer),("partner",other)):
            if "gesture" not in actor:
                continue
            at=actor["gesture"][0]
            if left<=at<right and name!=angle:
                name="medium" if left<=hit<right or name==previous else angle
                break
    if name=="wide":
        return name,None
    side=-1 if layer["role"]=="girl" else 1
    if name=="medium":
        return name,[round(x if pair else x+side*75*z),round(y-333*z),round(max(1.08,min(1.85,.56/z)),3)]
    # For moving close-ups the browser resolves the actual contact/eye point,
    # not the static centre of a pose. Zoom is capped by the field of view.
    zoom=min(9,(2.54 if name=="prop" else .88 if pair else .97)/z)
    return name,[round(x),round(y-300*z),round(zoom,3)]


def transition(prev,event,hit):
    """Use the outgoing object's gesture. Never cover an incoming contact."""
    obj=prev.get("object")
    action=prev["action"]
    if event["act"] in CONTACT|{"gift","five","hands"} and hit<=.38:
        return "cut"
    if obj and obj==event.get("prop") and action in CONTACT:
        return "cut"
    if action in ("refuse","miss","drop"):
        return "cut"
    if obj in ("pinwheel","plane") and action in ("release","object"):
        wipe="fan" if obj=="pinwheel" else "fold"
    elif action=="release" or action in ("walk","run","dog","bird"):
        wipe="whip"
    elif obj in ("book","letter","photo") or action in ("photo","letter"):
        wipe="page"
    elif action in CONTACT|{"object","gift","ring","wish","message","five","selfie","heart","music","instrumental","stars","game"}:
        wipe="match"
    else:
        return "cut"
    return "cut" if prev["transition"]==wipe else wipe
