#!/usr/bin/env python3
"""Build bible-data.json for the "Exchange Worlds Bible" artifact from the repo docs.

Usage: python3 tools/build-bible-data.py OUTPUT.json
Sources: docs/decisions/decision-log.md, docs/decisions/open-questions.md,
         docs/design/game-design-bible.md, docs/00-index.md
The repo docs are the source of truth; this file only reshapes them.
"""
import json, re, sys, datetime, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
read = lambda p: (ROOT / p).read_text(encoding="utf-8")

TOPIC = {
    "Story": ["Premise", "Narrative", "Ending", "Arc", "Story", "Identity", "Tone", "Protagonist", "Hobbies", "Party", "Scope"],
    "Gameplay": ["Combat", "Loop", "Exploration", "Failure", "Progression", "Tracking"],
    "World & calendar": ["Setting", "Worlds", "World", "Calendar"],
    "Language & culture": ["Language", "Culture"],
    "Visual": ["Art"],
    "Build & process": ["Process", "Build", "Repo"],
}
AREA_TO_TOPIC = {a: t for t, areas in TOPIC.items() for a in areas}

def status_key(raw):
    r = raw.lower().replace("*", "").replace("~", "").strip()
    if r.startswith("superseded"): return "superseded"
    if r.startswith("approved"): return "approved"
    if r.startswith("hypothesis"): return "hypothesis"
    if r.startswith("recommended") or r.startswith("proposed"): return "proposed"
    return "other"

def cells(line):
    parts = [c.strip() for c in line.strip().strip("|").split("|")]
    return parts

def section(text, heading):
    m = re.search(r"^## " + re.escape(heading) + r".*?$", text, re.M)
    if not m: return ""
    rest = text[m.end():]
    n = re.search(r"^## ", rest, re.M)
    return rest[: n.start()] if n else rest

# ---- decision log ----
dl = read("docs/decisions/decision-log.md")
decisions, fragments, log = [], [], []
for line in dl.splitlines():
    if line.startswith("| D-FRAG"):
        c = cells(line); fragments.append({"id": c[0], "q": c[1], "answer": c[2], "note": c[3]})
    elif line.startswith("| D-"):
        c = cells(line); assert len(c) == 6, line
        decisions.append({"id": c[0], "kind": "decision", "area": c[1], "topic": AREA_TO_TOPIC.get(c[1], "Other"), "text": c[2], "bibleRef": c[3], "statusRaw": c[4], "status": status_key(c[4]), "affects": c[5]})
    elif line.startswith("| P-"):
        c = cells(line); assert len(c) == 4, line
        topic = "Visual" if c[1] == "Art" else "Build & process"
        decisions.append({"id": c[0], "kind": "process", "area": c[1], "topic": topic, "text": c[2], "bibleRef": "", "statusRaw": c[3], "status": status_key(c[3]), "affects": ""})
for line in section(dl, "Session log").splitlines():
    if re.match(r"\|\s*20\d\d-", line):
        c = cells(line); log.append({"date": c[0], "text": c[1]})

# ---- open questions ----
oq = read("docs/decisions/open-questions.md")
def bullets(txt):
    out = []
    for line in txt.splitlines():
        m = re.match(r"^- \*\*(.+?)\*\*:?\s*(.*)$", line)
        if m: out.append({"title": m.group(1).rstrip(":"), "text": m.group(2)})
        elif line.startswith("- "): out.append({"title": "", "text": line[2:]})
    return out
open_items = bullets(section(oq, "B."))
for o in open_items: o["warn"] = o["title"].startswith("⚠")
resolved = bullets(section(oq, "Resolved"))

# ---- game design bible ----
gdb = read("docs/design/game-design-bible.md")
parts = re.split(r"^## ", gdb, flags=re.M)
bible = []
for p in parts[1:]:
    head, _, body = p.partition("\n")
    m = re.match(r"(\d+)\.\s*(.*)", head)
    num, title = (int(m.group(1)), m.group(2)) if m else (None, head)
    bible.append({"n": num, "title": title, "lines": [l for l in body.strip().splitlines() if l.strip() != "---"]})

# ---- document status ----
idx = read("docs/00-index.md")
docs = []
for line in section(idx, "Status of each document").splitlines():
    if line.startswith("|") and not line.startswith("|---") and "Document" not in line:
        c = cells(line); docs.append({"name": c[0], "status": c[1]})

data = {"generated": datetime.date.today().isoformat(), "decisions": decisions, "fragments": fragments,
        "open": open_items, "resolved": resolved, "bible": bible, "docs": docs, "log": log}
pathlib.Path(sys.argv[1]).write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding="utf-8")
from collections import Counter
print("decisions", len(decisions), dict(Counter(d["status"] for d in decisions)), "| open", len(open_items), "| resolved", len(resolved), "| bible sections", len(bible), "| docs", len(docs), "| log", len(log), "| frags", len(fragments))
