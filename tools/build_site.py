#!/usr/bin/env python3
"""Check every quiz and build the website in _site/. GitHub runs this after each push to main.

  python3 tools/build_site.py            # build
  python3 tools/build_site.py --serve    # build, then open http://localhost:8000; only for work on the site's own code

To preview a quiz file, open it on the website's teacher page instead: see FORMAT.md, step 4.
"""
import json, shutil, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tools"))
from quizformat import SLUG, problems


HIDDEN = ROOT / "quizzes" / "hidden.txt"  # one course or course/name per line: reachable by link, not on the home page


def main():
    bad, entries = [], []
    files = sorted(p for p in (ROOT / "quizzes").rglob("*") if p.is_file() and not p.name.startswith(".") and p != HIDDEN)
    lines = [x.split("#")[0].strip() for x in HIDDEN.read_text(encoding="utf-8").splitlines()] if HIDDEN.exists() else []
    hidden = {x for x in lines if x}
    known = {x for f in files for x in (f.parent.name, f"{f.parent.name}/{f.stem}")}
    bad += [f"hidden.txt: there is no course or quiz {x!r}" for x in sorted(hidden - known)]
    for f in files:
        rel = f.relative_to(ROOT / "quizzes")
        if len(rel.parts) != 2 or f.suffix != ".json" or not all(SLUG.fullmatch(x) for x in (rel.parts[0], f.stem)):
            bad.append(f"{rel}: expected quizzes/<course>/<name>.json, in lowercase letters, digits and hyphens")
            continue
        try:
            q = json.loads(f.read_text(encoding="utf-8"))
        except ValueError as e:
            bad.append(f"{rel}: not valid JSON ({e})")
            continue
        found = problems(q)
        bad += [f"{rel}: {x}" for x in found]
        if not found:
            entries.append({"path": rel.with_suffix("").as_posix(), "title": q["title"], "course": q["course"],
                            "lang": q["lang"], "minutes": q.get("minutes"), "count": len(q["items"]), "bank": q.get("bank", False), "revision": q["revision"],
                            "hidden": bool(hidden & {rel.parts[0], rel.with_suffix("").as_posix()})})
    if bad:
        sys.exit("The site was not built:\n" + "\n".join("  " + b for b in bad))
    if files and subprocess.run(["node", ROOT / "tools/check_math.mjs", *files]).returncode:
        sys.exit("The site was not built.")
    out = ROOT / "_site"
    shutil.rmtree(out, ignore_errors=True)
    shutil.copytree(ROOT / "site", out)
    for f in files:
        to = out / "quizzes" / f.relative_to(ROOT / "quizzes")
        to.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy(f, to)
    catalogue = [{k: v for k, v in e.items() if k != "hidden"} for e in entries if not e["hidden"]]
    (out / "teacher.json").write_text(json.dumps(entries, ensure_ascii=False, indent=1), encoding="utf-8")  # for #teacher, with the hidden ones
    (out / "catalogue.json").write_text(json.dumps(catalogue, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"_site/ built: {len(catalogue)} quizzes on the home page, {len(files) - len(catalogue)} hidden")
    if "--serve" in sys.argv:
        subprocess.run([sys.executable, "-m", "http.server", "8000", "--bind", "127.0.0.1", "-d", str(out)])


if __name__ == "__main__":
    main()
