"""Install local dependencies in a working directory, never in the skill."""
import argparse
from pathlib import Path
import os
import shutil
import subprocess
import sys
import venv

p = argparse.ArgumentParser(description=__doc__)
p.add_argument("workspace", type=Path)
args = p.parse_args()
folder = args.workspace.resolve()
skill = Path(__file__).resolve().parents[1]
if folder.is_relative_to(skill):
    p.error("Choose a workspace outside the skill")
for tool in ("ffmpeg", "ffprobe", "node", "npm"):
    if not shutil.which(tool):
        p.error(f"Missing executable on PATH: {tool}")
node = subprocess.check_output(["node", "-p", "process.versions.node"], text=True)
if tuple(map(int, node.split(".")[:2])) < (22, 12):
    p.error("Use Node.js >= 22.12")
folder.mkdir(parents=True, exist_ok=True)
env = folder/".venv"
python = env/("Scripts/python.exe" if os.name=="nt" else "bin/python")
if not python.exists():
    venv.create(env, with_pip=True)
subprocess.run([str(python), "-m", "pip", "install", "-r", str(skill/"requirements.txt")], check=True)
subprocess.run([shutil.which("npm"), "install", "--prefix", str(folder), "--no-fund", "--no-audit",
                "puppeteer-core@26.3.0"], cwd=folder, check=True)
print("Workspace:", folder)
print("Python:", python)
print("MV entry:", skill/"scripts"/"mv.py")
