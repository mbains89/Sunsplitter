#!/usr/bin/env python3
"""SUN-LIGHT-LOAD-01: write the light copy of every picture in images/.

The game shows images/light/<name>.webp, the same picture at the same size in a smaller file. The
picture in images/ stays the master: it is never changed here, and the game falls back to it.

Run it after adding or replacing a picture:   python3 scripts/make-light-pictures.py
It needs Pillow (pip install pillow). Only pictures that are new or have changed are written, and
artifacts/light-pictures.json records which master each copy was made from, for
scripts/sun-playerflow-light-load-checks.mjs.
"""
import hashlib
import json
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
MASTERS = ROOT / "images"
LIGHT = MASTERS / "light"
RECORD = ROOT / "artifacts" / "light-pictures.json"
QUALITY = 88  # compared side by side with the masters at twice their size: no difference to see


def main():
    LIGHT.mkdir(exist_ok=True)
    old = json.loads(RECORD.read_text()) if RECORD.exists() else {}
    record = {}
    for master in sorted(MASTERS.glob("*.jpg")):
        digest = hashlib.sha256(master.read_bytes()).hexdigest()
        copy = LIGHT / f"{master.stem}.webp"
        if old.get(master.stem) != digest or not copy.exists():
            with Image.open(master) as picture:
                picture.convert("RGB").save(copy, "WEBP", quality=QUALITY, method=6, use_sharp_yuv=True)
            print(f"{copy.relative_to(ROOT)}  {master.stat().st_size // 1024} KB -> {copy.stat().st_size // 1024} KB")
        record[master.stem] = digest
    for copy in LIGHT.glob("*.webp"):
        if copy.stem not in record:
            print(f"{copy.relative_to(ROOT)}  removed, its master is gone")
            copy.unlink()
    RECORD.write_text(json.dumps(record, indent=1, sort_keys=True) + "\n")


if __name__ == "__main__":
    main()
