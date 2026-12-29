#!/usr/bin/env python3
"""Turn a lecturer paper file (math-mcq-studio, paper.py or .json) into a student quiz file.

  python3 tools/convert.py ~/exams/paper.py --course "Calculus I" --out quizzes/calculus-1/derivatives.json

Only fields named in this script are copied, so lecturer notes stay behind. The paper file is run as Python:
convert only files that you or your own sessions wrote. See FORMAT.md.
"""
import argparse, base64, hashlib, json, mimetypes, runpy, sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from quizformat import FORMAT, IMAGE, SLUG, coverage, problems

TYPES = {"image/png", "image/jpeg", "image/gif", "image/webp", "image/svg+xml"}


def embed(s, folder):
    """Put local pictures inside the text, so that a quiz is always one file."""
    def one(m):
        alt, src = m.groups()
        if src.startswith("data:"):
            return m[0]
        p = folder / src
        kind = mimetypes.guess_type(p.name)[0]
        if not p.is_file() or kind not in TYPES:
            sys.exit(f"ERROR: picture not found, or not PNG, JPEG, GIF, WebP or SVG: {p}")
        if not alt.strip():
            sys.exit(f"ERROR: picture {src} needs a description: ![what it shows]({src})")
        return f"![{alt}](data:{kind};base64,{base64.b64encode(p.read_bytes()).decode()})"
    return IMAGE.sub(one, s or "")


def fingerprint(x, n):
    return hashlib.sha256(json.dumps(x, ensure_ascii=False, sort_keys=True).encode()).hexdigest()[:n]


def convert(P, folder, course, no_challenges=False):
    if not isinstance(P, dict) or not isinstance(P.get("items"), list):
        sys.exit("ERROR: the file needs PAPER = {..., 'items': [...]}")
    bank = bool(P.get("bank"))
    if bank and (no_id := [str(it.get("n") or k) for k, it in enumerate(P["items"], 1) if not it.get("id")]):
        sys.exit("ERROR: every item of a bank needs its own 'id' that never changes. Missing in item " + ", ".join(no_id))
    missing, items, waiting = [], [], []
    for it in P["items"]:
        # Content that the author has not confirmed as taught stays out of the public file; "challenge: ..." is confirmed.
        taught = str(it.get("needs_taught") or "").strip()
        challenge = taught.startswith("challenge:")
        if taught and not challenge:
            waiting.append(f"{it.get('id') or it.get('n')}: {taught}")
            continue
        if challenge and no_challenges:
            continue
        n, opts, key, fb = it.get("n"), it.get("options") or [], it.get("key"), it.get("feedback") or []
        if not isinstance(key, int) or not 1 <= key <= len(opts):
            sys.exit(f"ERROR: item {n}: key must be a whole number from 1 to {len(opts)}")
        if len(fb) not in (0, len(opts)):
            sys.exit(f"ERROR: item {n}: feedback has {len(fb)} texts for {len(opts)} options")
        fb = list(fb) or [""] * len(opts)
        for k in range(1, len(opts) + 1):
            if k != key and not str(fb[k - 1] or "").strip():
                why = "; ".join(str(e.get("error")) for e in it.get("errors") or [] if e.get("to") == k)
                missing.append(f"  item {n}, option {k}: {opts[k - 1]}\n      lecturer note: {why or 'none'}")
        stem = it.get("stem") or ""
        if it.get("figure") and it["figure"] not in stem:
            stem += f"\n\n![{it.get('figure_alt') or ''}]({it['figure']})"
        new = {"id": str(it.get("id") or f"q{n}"), "topic": it.get("topic") or "", "stem": embed(stem, folder),
               "options": [{"text": embed(o, folder), "correct": k == key, "feedback": embed(fb[k - 1], folder)}
                           for k, o in enumerate(opts, 1)],
               "solution": embed(it.get("solution"), folder)}
        for f in ("difficulty", "minutes", "group"):
            if it.get(f) is not None:
                new[f] = it[f]
        if it.get("keep_order"):
            new["keep_order"] = True
        if challenge:
            new["challenge"] = True
        if it.get("hint"):
            new["hint"] = embed(it["hint"], folder)
        # Results of an item stay comparable for as long as its question and options stay the same.
        new["rev"] = fingerprint([new["stem"], [[o["text"], o["correct"]] for o in new["options"]]], 8)
        items.append(new)
    if missing:
        sys.exit("ERROR: these wrong options have no student feedback. Add a 'feedback' list to the item\n"
                 "(one text per option, written to the student):\n" + "\n".join(missing))
    if waiting:
        print("Waiting for the author, not in the file:\n  " + "\n  ".join(waiting))
    header = P.get("header") or []
    q = {"format": FORMAT, "title": P.get("title") or "", "course": course or P.get("course") or "",
         "lang": P.get("lang") or "en", "labels": P.get("labels") or list("ABCDE"), "minutes": P.get("minutes"),
         "intro": "\n\n".join([header] if isinstance(header, str) else header),
         "shuffle_items": bool(P.get("shuffle_items")), "shuffle_options": bool(P.get("shuffled")), "items": items}
    if bank:
        q["bank"] = True
    if P.get("topics"):
        q["topics"] = list(P["topics"])
    # The revision changes with the content, so saved answers are never matched to a changed quiz.
    q["revision"] = fingerprint(q, 10)
    return q


def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument("paper", type=Path)
    a.add_argument("--course", help="course name shown to students (else PAPER['course'])")
    a.add_argument("--out", type=Path, required=True, help="quizzes/<course>/<name>.json")
    a.add_argument("--no-challenges", action="store_true", help="leave the challenge items out")
    a = a.parse_args()
    if a.out.suffix != ".json" or not all(SLUG.fullmatch(x) for x in (a.out.stem, a.out.resolve().parent.name)):
        sys.exit("ERROR: --out needs a folder and a .json name in lowercase letters, digits and hyphens")
    P = json.loads(a.paper.read_text(encoding="utf-8")) if a.paper.suffix == ".json" else runpy.run_path(str(a.paper)).get("PAPER")
    q = convert(P, a.paper.resolve().parent, a.course, a.no_challenges)
    if bad := problems(q):
        sys.exit("ERROR: no file written.\n" + "\n".join("  " + b for b in bad))
    try:
        old = {i["id"]: i.get("rev") for i in json.loads(a.out.read_text(encoding="utf-8"))["items"]}
    except (OSError, ValueError, KeyError, TypeError):
        old = {}
    changed = [i["id"] for i in q["items"] if old.get(i["id"]) and old[i["id"]] != i["rev"]] if q.get("bank") else []
    a.out.parent.mkdir(parents=True, exist_ok=True)
    a.out.write_text(json.dumps(q, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"{a.out}: {len(q['items'])} items, revision {q['revision']}")
    if changed:
        print("Changed since the last version of this file: " + ", ".join(changed) + "\n  A corrected typing error is fine. If the question or an option means something else now, or options moved, "
              "give the item a new id, or old and new results will be mixed.")
    if extra := [i["id"] for i in q["items"] if i.get("challenge")]:
        print(f"Challenges ({len(extra)}, not counted below): " + ", ".join(extra))
    if q.get("topics"):
        print("\n".join(coverage(q)))
    print("This file is public once pushed. It contains the answers and feedback, and no other lecturer notes.")


if __name__ == "__main__":
    main()
