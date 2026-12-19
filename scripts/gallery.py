"""Pack the actor gallery for file:// use without a web server."""
import argparse
import base64
import json
from pathlib import Path

def build(output):
    src = Path(__file__).resolve().parents[1] / "assets"
    page = (src/"cast.html").read_text(encoding="utf-8")
    catalog = json.loads((src/"motion"/"catalog.json").read_text(encoding="utf-8"))
    sheets = {}
    for i in sorted({row["sheet"] for row in catalog}):
        raw = (src/"motion"/f"{i}.png").read_bytes()
        sheets[i] = "data:image/png;base64,"+base64.b64encode(raw).decode("ascii")
    script = (src/"actors.js").read_text(encoding="utf-8")
    data = json.dumps(dict(catalog=catalog,sheets=sheets),ensure_ascii=False)
    with output.open("x",encoding="utf-8") as f:
        f.write(page.replace('<script src="actors.js"></script>',
                             '<script>window.PixelCastData='+data+';\n'+script+'</script>'))

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    build(parser.parse_args().output)
