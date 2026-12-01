#!/usr/bin/env python3
"""Build the single-file artifact version of the interim Three.js prototype (P-011).
Usage: python3 tools/build-poc3d-artifact.py <output.html>
Inlines data/ and src/poc3d/game3d.js into the page body. All content is PLACEHOLDER."""
import re, sys, json, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
src = (root / "src/poc3d/index.html").read_text()
style = re.search(r"<style>(.*?)</style>", src, re.S).group(1)
body = re.search(r"<body>(.*?)<!-- Three\.js r128", src, re.S).group(1)
style = style.replace("body { display:flex; flex-direction:column; align-items:center; justify-content:center; gap:10px; padding:8px; }",
  "body { display:flex; flex-direction:column; align-items:center; justify-content:center; gap:10px; padding-block:8px; padding-left:max(16px, env(safe-area-inset-left, 0px)); padding-right:max(16px, env(safe-area-inset-right, 0px)); }")
style = style.replace(":root { --ink", ":root { color-scheme:dark; --ink", 1)
assert "padding-block:8px" in style
def js(p): return (root / p).read_text().replace("</script>", "<\\/script>")
SCHED = json.dumps(json.loads((root / "data/characters/PLACEHOLDER-outfit-schedule.json").read_text())).replace("</", "<\\/")
out = f"""<title>Exchange Worlds 2.5D</title>
<meta name="claude:viewport-fit-sides" content="cover">
<style>{style}</style>
{body}
<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
<script>{js("data/language/PLACEHOLDER-poc-language.js")}</script>
<script>{js("data/dialogue/PLACEHOLDER-poc-dialogue.js")}</script>
<script>{js("data/worlds/PLACEHOLDER-poc-maps.js")}</script>
<script>{js("data/calendar/PLACEHOLDER-calendar-layout.js")}</script>
<script>{js("data/worlds/world-roster.js")}</script>
<script>{js("data/enemies/PLACEHOLDER-combat-tuning.js")}</script>
<script>{js("data/characters/PLACEHOLDER-emotions.js")}</script>
<script>{js("src/portrait/rig.js")}</script>
<script>{js("data/characters/PLACEHOLDER-npc-mannequin.js")}</script>
<script>{js("src/portrait/art.js")}</script>
<script>{js("src/portrait/outfit.js")}</script>
<script>{js("src/portrait/stage.js")}</script>
<script>{js("src/proto/systems.js")}</script>
<script>window.EW_DATA.outfitSchedule = {SCHED};</script>
<script>{js("src/poc3d/game3d.js")}</script>
<script>{js("src/poc3d/stage-bridge.js")}</script>
<script>{js("src/poc3d/planner.js")}</script>
"""
pathlib.Path(sys.argv[1]).write_text(out)
print("wrote", sys.argv[1], len(out), "bytes")
