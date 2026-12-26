"""Pack the actor gallery for file:// use without a web server."""
import argparse
import base64
import json
from pathlib import Path

from hd import RIGS, SCRIPTS

def build(output, style="classic"):
    src = Path(__file__).resolve().parents[1] / "assets"
    if style == "hd":
        hd = src/"hd"
        catalog = json.loads((hd/"catalog.json").read_text(encoding="utf-8"))
        files = {k:base64.b64encode((hd/"art"/f"{k}.webp").read_bytes()).decode("ascii")
                 for k in catalog.values()}
        code = "window.HDData="+json.dumps(dict(catalog=catalog, files=files, rigs=RIGS), ensure_ascii=False)+";\n"
        for script in SCRIPTS:
            code += (hd/f"{script}.js").read_text(encoding="utf-8")+"\n"
        page = (hd/"gallery.html").read_text(encoding="utf-8")
        with output.open("x", encoding="utf-8") as f:
            f.write(page.replace("/* embedded kit */", code))
        return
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
    parser.add_argument("--style", choices=["classic", "coast", "y2k", "album", "winter", "hd"], default="classic")
    args = parser.parse_args()
    build(args.output, args.style)
