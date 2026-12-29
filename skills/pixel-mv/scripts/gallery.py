"""Pack the actor gallery for file:// use without a web server."""
import argparse
import base64
import json
from pathlib import Path

from hd import RIGS, SCRIPTS, companion, parallel_cast
from acting import COMPANIONS, CONTACT, PAIR, PARALLEL, check_notes, interaction, prop_names


def rehearsals():
    """Use the song planner for the offline preview. Only the prop and
    explicit mood are substituted in the browser; timing is a 2.6 s test."""
    result={}
    for role,other in (("girl","boy"),("boy","girl")):
        for act in sorted(CONTACT):
            event=dict(actor=role,act=act,prop="flower")
            x=480 if act in PAIR else 379 if role=="boy" else 581
            primary=interaction(event,0,2.6,1.1,x,.39)
            def take(layers):
                extras={k:companion({"id":k,"when":1.82},layers,1.1,2.6,act) for k in COMPANIONS}
                extras["rain"]=companion({"id":"cloud","reverse":True,"when":.34},layers,1.1,2.6,act)
                return dict(layers=layers,extras=extras)
            result[role+act]=take([primary])
            if act in PARALLEL:
                for reply in ("wave","reach","message"):
                    event["response"]=dict(actor=other,act=reply)
                    result[role+act+reply]=take(parallel_cast(event,0,2.6,1.1,.39))
    return result

def build(output, style="classic", direction=None):
    src = Path(__file__).resolve().parents[1] / "assets"
    if style in ("hd","lab","studio"):
        lab=style in ("lab","studio")
        hd = src/"hd"
        catalog = json.loads((hd/"catalog.json").read_text(encoding="utf-8"))
        if lab:
            used={sprite for rig in RIGS["motions"].values() for sprite in rig["sprites"]}
            catalog={name:key for name,key in catalog.items() if name in used or
                     name.endswith("-01-微笑") or name.startswith("配角/")}
        files = {k:base64.b64encode((hd/"art"/f"{k}.webp").read_bytes()).decode("ascii")
                 for k in catalog.values()}
        rigs=RIGS
        if direction:
            # Rehearse new drawings without embedding lyrics or audio.
            models=json.loads(direction.read_text(encoding="utf-8-sig")).get("props",{})
            check_notes({"props":models},[],RIGS["props"])
            prop_names(models)
            rigs={**RIGS,"props":{**RIGS["props"],**models}}
        data=dict(catalog=catalog,files=files,rigs=rigs,studio=style=="studio")
        if lab:
            data["takes"]=rehearsals()
            data["parts"]={k:v[0].split("-")[1] for k,v in COMPANIONS.items()}
        code = "window.HDData="+json.dumps(data,ensure_ascii=False).replace("<","\\u003c")+";\n"
        for script in SCRIPTS:
            code += (hd/f"{script}.js").read_text(encoding="utf-8")+"\n"
        if lab:
            code += (src/"pixel-mv.js").read_text(encoding="utf-8")+"\n"
            code += (src/"stage.js").read_text(encoding="utf-8")+"\n"
        page = (hd/("lab.html" if lab else "gallery.html")).read_text(encoding="utf-8")
        with output.open("x", encoding="utf-8") as f:
            f.write(page.replace("/* embedded kit */", code))
        return rigs
    page = (src/"cast.html").read_text(encoding="utf-8")
    motion = (src/"coast" if style in ("coast", "y2k") else src)/"motion"
    catalog = json.loads((motion/"catalog.json").read_text(encoding="utf-8"))
    sheets = {}
    for i in sorted({row["sheet"] for row in catalog}):
        raw = (motion/f"{i}.png").read_bytes()
        sheets[i] = "data:image/png;base64,"+base64.b64encode(raw).decode("ascii")
    script = (src/"actors.js").read_text(encoding="utf-8")
    if style == "classic":
        script = (src/"gestures.js").read_text(encoding="utf-8") + "\n" + script
    if style == "winter":
        script += "\n" + (src/"winter-cast.js").read_text(encoding="utf-8")
    elif style == "y2k":
        script += "\n" + (src/"y2k.js").read_text(encoding="utf-8")
    data = json.dumps(dict(catalog=catalog,sheets=sheets),ensure_ascii=False)
    with output.open("x",encoding="utf-8") as f:
        f.write(page.replace('<script src="actors.js"></script>',
                             '<script>window.PixelCastData='+data+';\n'+script+'</script>'))

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    parser.add_argument("--style", choices=["classic", "coast", "y2k", "album", "winter", "hd", "lab", "studio"], default="classic")
    parser.add_argument("--direction", type=Path, help="Add only this direction file's custom props to the rehearsal")
    args = parser.parse_args()
    if args.direction and args.style not in ("studio","lab"):
        parser.error("--direction needs --style studio or lab")
    build(args.output, args.style,args.direction)
