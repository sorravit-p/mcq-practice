"""The rules for a student quiz file (JSON). Used by convert.py and build_site.py. Standard library only."""
import re

FORMAT = "mcq-practice/1"
SLUG = re.compile(r"[a-z0-9]+(-[a-z0-9]+)*")
IMAGE = re.compile(r"!\[([^\]]*)\]\(([^)\s]+)\)")
ITEM_ID = re.compile(r"[A-Za-z0-9][\w.-]{0,39}", re.A)
DATA_IMAGE = re.compile(r"data:image/(png|jpeg|gif|webp|svg\+xml);base64,[A-Za-z0-9+/=]+")
PLACE = re.compile(r"\b(?:option|choice|answer)s?\s+\(?[A-H]\b|(?:ตัวเลือก|ข้อ)(?:ที่)?\s*(?:[ก-จ](?![ก-๙])|\d)", re.I)
DIFFICULTY = ("easy", "moderate", "hard")
QUIZ_KEYS = {"format", "revision", "bank", "topics", "title", "course", "lang", "labels", "minutes", "intro", "shuffle_items", "shuffle_options", "items"}
ITEM_KEYS = {"id", "rev", "topic", "difficulty", "minutes", "group", "stem", "options", "solution", "keep_order", "challenge", "hint"}
OPTION_KEYS = {"text", "correct", "feedback"}


def text(x):
    return isinstance(x, str) and bool(x.strip())


def number(x):
    return isinstance(x, (int, float)) and not isinstance(x, bool) and x > 0


def problems(q):
    """Everything that is wrong with a quiz, as a list of sentences. An empty list means that the page can show it."""
    if not isinstance(q, dict):
        return ["the file is not a quiz object"]
    bad = []
    if q.get("format") != FORMAT:
        bad.append(f'format must be "{FORMAT}"')
    for f in ("title", "course", "revision"):
        if not text(q.get(f)):
            bad.append(f"{f} is missing")
    if q.get("lang") not in ("en", "th"):
        bad.append('lang must be "en" or "th"')
    if q.get("minutes") is not None and not number(q["minutes"]):
        bad.append("minutes must be a positive number or null")
    # Unknown fields are refused: this is what keeps lecturer notes out of a public file.
    bad += [f"unknown field: {k}" for k in sorted(set(q) - QUIZ_KEYS)]
    items = q.get("items")
    if not isinstance(items, list) or not items:
        return bad + ["there are no items"]
    bank, topics = q.get("bank", False), q.get("topics")
    if not isinstance(bank, bool):
        bad.append("bank must be true or false")
    if topics is not None and (not isinstance(topics, list) or not topics or not all(text(x) for x in topics) or len(set(topics)) < len(topics)):
        bad.append("topics must be a list of different names")
        topics = None
    if bank and not topics:
        bad.append("a bank needs the list of its topics")
    labels = q.get("labels")
    if not isinstance(labels, list) or not all(text(x) for x in labels):
        bad.append("labels must be a list of texts")
        labels = []
    seen = set()
    for n, it in enumerate(items, 1):
        w = f"item {n}"
        if not isinstance(it, dict):
            bad.append(f"{w}: not an object")
            continue
        bad += [f"{w}: unknown field: {k}" for k in sorted(set(it) - ITEM_KEYS)]
        if not text(it.get("id")) or not ITEM_ID.fullmatch(it["id"]) or it["id"] in seen:
            bad.append(f"{w}: id is missing, used twice, or not made of letters, digits, '.', '_' and '-'")
        seen.add(str(it.get("id")))
        for f in ("stem", "solution"):
            if not text(it.get(f)):
                bad.append(f"{w}: {f} is missing")
        if topics and it.get("topic") not in topics:
            bad.append(f"{w}: topic {it.get('topic')!r} is not in the list of topics")
        if it.get("difficulty") is not None and it["difficulty"] not in DIFFICULTY:
            bad.append(f"{w}: difficulty must be easy, moderate or hard")
        if it.get("minutes") is not None and (not number(it["minutes"]) or it["minutes"] > 60):
            bad.append(f"{w}: minutes must be a number from 0 to 60")
        if it.get("group") is not None and (not text(it["group"]) or not ITEM_ID.fullmatch(it["group"])):
            bad.append(f"{w}: group must be made of letters, digits, '.', '_' and '-'")
        if it.get("challenge") is not None and it["challenge"] is not True:
            bad.append(f"{w}: challenge must be true, or left out")
        if it.get("hint") is not None and not text(it["hint"]):
            bad.append(f"{w}: hint must be a text")
        if it.get("challenge") and not text(it.get("hint")):
            bad.append(f"{w}: a challenge needs a hint")
        if bank:
            bad += [f"{w}: an item of a bank needs {f}" for f in ("difficulty", "minutes") if it.get(f) is None]
        opts = it.get("options")
        if not isinstance(opts, list) or len(opts) < 2 or not all(isinstance(o, dict) for o in opts):
            bad.append(f"{w}: needs at least two options")
            continue
        if labels and len(opts) > len(labels):
            bad.append(f"{w}: more options than labels")
        if sum(o.get("correct") is True for o in opts) != 1:
            bad.append(f"{w}: exactly one option must be correct")
        for k, o in enumerate(opts, 1):
            bad += [f"{w}, option {k}: unknown field: {x}" for x in sorted(set(o) - OPTION_KEYS)]
            if not text(o.get("text")):
                bad.append(f"{w}, option {k}: text is missing")
            if not text(o.get("feedback")) and o.get("correct") is not True:
                bad.append(f"{w}, option {k}: a wrong option needs feedback")
        texts = [it.get("stem"), it.get("solution"), it.get("hint")] + [o.get(f) for o in opts for f in ("text", "feedback")]
        for t in filter(text, texts):
            if len(re.findall(r"(?<!\\)\$", t)) % 2:
                bad.append(f"{w}: a $ has no partner (write \\$ for a dollar sign): {t[:60]}")
            for _, src in IMAGE.findall(t):
                if not DATA_IMAGE.fullmatch(src):
                    bad.append(f"{w}: picture not embedded: {src[:60]} (tools/convert.py embeds it)")
            if (bank or q.get("shuffle_options") and not it.get("keep_order")) and PLACE.search(IMAGE.sub("", t)):
                bad.append(f"{w}: options may be shuffled, so no text may name an option by its letter: {t[:60]}")
    return bad


def coverage(q):
    """Items per topic and difficulty, as lines of text. Twins (same group) count once, because they are never drawn together. Challenges are not counted."""
    cell = {}
    for n, it in enumerate(q["items"]):
        if it.get("challenge"):
            continue
        cell.setdefault((it.get("topic"), it.get("difficulty")), set()).add(it.get("group") or f"#{n}")
    out, thin = [], []
    for t in q.get("topics") or []:
        counts = [len(cell.get((t, d), ())) for d in DIFFICULTY]
        out.append("  " + "  ".join(f"{d} {c:>2}" for d, c in zip(DIFFICULTY, counts)) + f"   {t}")
        thin += [f"{t} / {d}: {c}" for d, c in zip(DIFFICULTY, counts) if c < 4]
    if thin:
        out += ["Fewer than 4 different items, so students will see repeats soon:"] + ["  " + x for x in thin]
    return out
