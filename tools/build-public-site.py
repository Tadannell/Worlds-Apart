#!/usr/bin/env python3
"""Stage the public play-test site (D-085, D-090): the built game from dist/ and nothing else. No docs, no tests, no tools, no source.
Refuses to stage anything that could carry likeness art, photos or private files (D-053).
Run `npm run build` first. Usage: python3 tools/build-public-site.py [output_dir]   (default: _site)"""
import pathlib, shutil, sys

root = pathlib.Path(__file__).resolve().parent.parent
dist = root / "dist"
out = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else root / "_site"
BAD_EXT = {".png", ".jpg", ".jpeg", ".webp", ".gif", ".heic", ".psd", ".zip", ".mp4", ".mov"}
BAD_WORDS = ("likeness", "private", "photo", "standin", "stand-in")
if not (dist / "index.html").is_file():
    sys.exit("dist/index.html not found: run `npm run build` first")
if out.exists():
    shutil.rmtree(out)
n = 0
for f in sorted(dist.rglob("*")):
    if not f.is_file():
        continue
    rel = f.relative_to(dist).as_posix()
    if f.suffix.lower() in BAD_EXT or any(w in rel.lower() for w in BAD_WORDS) or f.name == ".DS_Store":
        sys.exit(f"REFUSED: {rel} must not go in the public site (D-053)")
    dest = out / rel
    dest.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(f, dest)
    n += 1
print(f"staged {n} files into {out}")
