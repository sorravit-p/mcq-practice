#!/usr/bin/env python3
"""Check every quiz and build the website in _site/. GitHub runs this after each push to main.

  python3 tools/build_site.py            # build
  python3 tools/build_site.py --serve    # build, then open http://localhost:8000
"""
import json, shutil, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tools"))
from quizformat import SLUG, problems


def main():
    bad, catalogue = [], []
    files = sorted(p for p in (ROOT / "quizzes").rglob("*") if p.is_file() and not p.name.startswith("."))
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
            catalogue.append({"path": rel.with_suffix("").as_posix(), "title": q["title"], "course": q["course"],
                              "lang": q["lang"], "minutes": q.get("minutes"), "count": len(q["items"]), "bank": q.get("bank", False), "revision": q["revision"]})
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
    (out / "catalogue.json").write_text(json.dumps(catalogue, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"_site/ built: {len(catalogue)} quizzes")
    if "--serve" in sys.argv:
        subprocess.run([sys.executable, "-m", "http.server", "8000", "--bind", "127.0.0.1", "-d", str(out)])


if __name__ == "__main__":
    main()
