#!/usr/bin/env python3
"""Stage the public play-test site (D-085): only src/ and data/ plus a start page. No docs, no tests, no tools.
Refuses to stage anything that could carry likeness art, photos or private files (D-053).
Usage: python3 tools/build-public-site.py [output_dir]   (default: _site)"""
import pathlib, shutil, sys

root = pathlib.Path(__file__).resolve().parent.parent
out = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else root / "_site"
BAD_EXT = {".png", ".jpg", ".jpeg", ".webp", ".gif", ".heic", ".psd", ".zip", ".mp4", ".mov"}
BAD_WORDS = ("likeness", "private", "photo", "standin", "stand-in")
if out.exists():
    shutil.rmtree(out)
n = 0
for top in ("src", "data"):
    for f in sorted((root / top).rglob("*")):
        if not f.is_file():
            continue
        rel = f.relative_to(root).as_posix()
        if f.suffix.lower() in BAD_EXT or any(w in rel.lower() for w in BAD_WORDS) or f.name == ".DS_Store":
            sys.exit(f"REFUSED: {rel} must not go in the public site (D-053)")
        dest = out / rel
        dest.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(f, dest)
        n += 1
(out / "index.html").write_text("""<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Exchange Worlds (early prototype)</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0a081c;color:#f4f1ff;font:16px/1.5 "Courier New",monospace}
main{max-width:34rem;padding:2rem 1rem}h1{color:#ffd98c;font-size:1.4rem;margin:0 0 .6rem}a{color:#8fa6ff}small{color:#8e86c9}</style></head>
<body><main><h1>Exchange Worlds</h1>
<p>An early prototype. All art, words and numbers are placeholders and will change.</p>
<p><a href="src/poc3d/index.html">Play the 2.5D prototype</a><br><small>Arrows or WASD to move, Shift to run, Space to talk, P for the planner, L to change language level. Needs internet (Three.js loads from a CDN).</small></p>
<p><a href="src/poc/index.html">Language dialogue proof of concept</a></p></main></body></html>
""")
print(f"staged {n} files into {out}")
