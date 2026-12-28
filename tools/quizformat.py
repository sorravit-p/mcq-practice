"""The rules for a student quiz file (JSON). Used by convert.py and build_site.py. Standard library only."""
import re

FORMAT = "mcq-practice/1"
SLUG = re.compile(r"[a-z0-9]+(-[a-z0-9]+)*")
IMAGE = re.compile(r"!\[([^\]]*)\]\(([^)\s]+)\)")
ITEM_ID = re.compile(r"[A-Za-z0-9][\w.-]{0,39}", re.A)
DATA_IMAGE = re.compile(r"data:image/(png|jpeg|gif|webp|svg\+xml);base64,[A-Za-z0-9+/=]+")
PLACE = re.compile(r"\b(?:option|choice|answer)s?\s+\(?[A-H]\b|(?:ตัวเลือก|ข้อ)(?:ที่)?\s*(?:[ก-จ](?![ก-๙])|\d)", re.I)
QUIZ_KEYS = {"format", "revision", "title", "course", "lang", "labels", "minutes", "intro", "shuffle_items", "shuffle_options", "items"}
ITEM_KEYS = {"id", "topic", "stem", "options", "solution", "keep_order"}
OPTION_KEYS = {"text", "correct", "feedback"}


def text(x):
    return isinstance(x, str) and bool(x.strip())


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
    m = q.get("minutes")
    if m is not None and (isinstance(m, bool) or not isinstance(m, (int, float)) or m <= 0):
        bad.append("minutes must be a positive number or null")
    # Unknown fields are refused: this is what keeps lecturer notes out of a public file.
    bad += [f"unknown field: {k}" for k in sorted(set(q) - QUIZ_KEYS)]
    items = q.get("items")
    if not isinstance(items, list) or not items:
        return bad + ["there are no items"]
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
        texts = [it.get("stem"), it.get("solution")] + [o.get(f) for o in opts for f in ("text", "feedback")]
        for t in filter(text, texts):
            if len(re.findall(r"(?<!\\)\$", t)) % 2:
                bad.append(f"{w}: a $ has no partner (write \\$ for a dollar sign): {t[:60]}")
            for _, src in IMAGE.findall(t):
                if not DATA_IMAGE.fullmatch(src):
                    bad.append(f"{w}: picture not embedded: {src[:60]} (tools/convert.py embeds it)")
            if q.get("shuffle_options") and not it.get("keep_order") and PLACE.search(IMAGE.sub("", t)):
                bad.append(f"{w}: options are shuffled, so no text may name an option by its letter: {t[:60]}")
    return bad
