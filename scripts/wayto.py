"""Forward an opted-in screenshot skill to its registered local workbench."""
import argparse
import hashlib
import json
from pathlib import Path
import subprocess
import sys


def main():
    parser=argparse.ArgumentParser()
    parser.add_argument("action",choices=["check","apply","status","later"])
    parser.add_argument("--daily",action="store_true")
    parser.add_argument("--approve")
    a=parser.parse_args()
    registry=Path.home()/".waytoaic"/"updates-v1"/"registry.json"
    current=Path(__file__).resolve().parent.parent
    if registry.is_symlink():
        sys.exit("请检查登记目录")
    items=json.loads(registry.read_bytes()) if registry.exists() else {}
    if items.get("screenshot-to-skill",{}).get("root")!=str(current):
        if a.action in ("apply","later"):
            sys.exit("请先登记原安装")
        print('{"result":"standalone"}')
        return
    voc=items["voc-workbench"]
    root=Path(voc["root"])
    name="工作台/voc_update.py"
    program=root/name
    if root!=root.resolve() or program!=program.resolve() or not program.is_file():
        sys.exit("原工作台目录变化，请重新核对")
    expected=voc["current"]["manifest"]["files"][name][0]
    if hashlib.sha256(program.read_bytes()).hexdigest()!=expected:
        sys.exit("工作台更新器有本地改动，请先检查")
    cmd=[sys.executable,"-B",str(program),a.action]
    if a.daily:
        cmd.append("--daily")
    if a.approve:
        cmd.extend(["--approve",a.approve])
    sys.exit(subprocess.call(cmd,cwd=root))


if __name__=="__main__":
    main()
