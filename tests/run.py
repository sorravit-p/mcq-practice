#!/usr/bin/env python3
"""Run all tests at the same time (under a minute). Needs node with Playwright and Chromium.

  python3 tests/run.py            # all
  python3 tests/run.py bank game  # some

The tests use a site built from examples/, so quizzes/ may change freely. Nothing is sent to the real Sheet.
Pictures of some pages are kept in the folder printed at the end.
"""
import functools, os, shutil, subprocess, sys, tempfile, threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
QUIZZES = {"sample-calculus.py": ("calculus", "Calculus (sample)"), "sample-matrices-th.py": ("matrices-th", "พีชคณิตเชิงเส้น (ตัวอย่าง)"),
           "sample-calculus-long-th.py": ("calculus-long-th", "แคลคูลัส 1 (ตัวอย่าง)"), "sample-bank-th.py": ("bank-th", "แคลคูลัส 1 (ตัวอย่าง)")}


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def main():
    tests = sorted(p for p in (ROOT / "tests").iterdir() if p.suffix in (".js", ".mjs") and p.stem != "common" and (len(sys.argv) < 2 or p.stem in sys.argv[1:]))
    if not tests:
        sys.exit("No such test.")
    with tempfile.TemporaryDirectory() as tmp:
        copy = Path(tmp) / "repo"
        for d in ("site", "tools"):
            shutil.copytree(ROOT / d, copy / d)
        for paper, (name, course) in QUIZZES.items():
            subprocess.run([sys.executable, copy / "tools/convert.py", ROOT / "examples" / paper, "--course", course, "--out", copy / f"quizzes/sample/{name}.json"],
                           check=True, stdout=subprocess.DEVNULL)
        subprocess.run([sys.executable, copy / "tools/build_site.py"], check=True, stdout=subprocess.DEVNULL)
        server = ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(copy / "_site")))
        threading.Thread(target=server.serve_forever, daemon=True).start()
        shots = tempfile.mkdtemp(prefix="mcq-shots-")
        env = {**os.environ, "TEST_URL": f"http://127.0.0.1:{server.server_port}/", "TEST_SITE": str(copy / "_site"), "TEST_SHOTS": shots}
        runs = [(p, subprocess.Popen(["node", p], env=env, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, encoding="utf-8")) for p in tests]
        failed = False
        for p, run in runs:
            try:
                out = run.communicate(timeout=90)[0]
            except subprocess.TimeoutExpired:
                run.kill()
                out = run.communicate()[0] + "\nstopped after 90 seconds"
            bad = run.returncode != 0 or "ISSUE" in out or "OVER" in out
            failed |= bad
            print(("FAILED  " if bad else "ok      ") + p.stem + ("\n" + out if bad else ""))
        print("Pictures:", shots)
        sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
