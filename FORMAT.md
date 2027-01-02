# How to write quizzes for this site

For the person or Claude session that writes the items. **This repository is public.** Only the converted quiz file belongs here.
It shows everyone the answers and feedback, so never use items that a real exam will use.
The home page says that nothing here is a real exam. Do not repeat this in the `title` or `header`.

There are two kinds of file:

| | **Item bank** (preferred) | **Fixed quiz** |
|---|---|---|
| What it is | many items of one course; students choose topics, difficulty and how many | one set, always shown whole |
| In the paper file | `"bank": True` | leave `bank` out |
| Each item needs | a permanent `id`, `topic`, `difficulty`, `minutes` | `topic` |

## Steps

1. Write the paper file (`paper.py`) **outside this repository**, as math-mcq-studio does, or from the example below for any subject.
2. Add `feedback` to every item.
3. Convert it. The converter refuses incomplete items and shows how many items each topic and difficulty has:

   ```bash
   python3 tools/convert.py /path/to/paper.py --course "แคลคูลัส 1" --out quizzes/calculus-1/bank.json
   ```

4. Settle everything the converter refuses, then check that every formula can be displayed. This needs no server and prints nothing when all is well:

   ```bash
   node tools/check_math.mjs quizzes/calculus-1/bank.json
   ```

   Then give the author the converted JSON file. The author opens it at `https://<owner>.github.io/mcq-practice/#teacher`, reads every item with its answers, and tries it.
   The file stays on that device and nothing is recorded.
   A session that writes items does not run a local server or build a local copy of the site for preview or review.
5. **After the author has approved the items**, put the JSON file on `main`, or use "เผยแพร่ไฟล์นี้" on that page, which leads to GitHub's editor. The site updates within a few minutes.
   Its link is `https://<owner>.github.io/mcq-practice/#calculus-1/bank`.
6. Give the author the paper file to keep. It is the only source for later changes, and it must not be committed here.

Do not write or edit the JSON by hand: LaTeX backslashes break easily there. Change `paper.py` and convert again.
Do not rename a folder or file that students have used: results are recorded under that name.

## Example of a bank

```python
PAPER = {
 "title": "คลังข้อสอบแคลคูลัส 1", "lang": "th",       # language of the items: "th" or "en"; the buttons are Thai
 "bank": True,
 "topics": ["ลิมิตและความต่อเนื่อง", "อนุพันธ์"],          # all topics, in teaching order, spelled exactly as in the items
 "header": ["ห้ามใช้เครื่องคิดเลข"],                    # instructions that hold for every item
 "labels": ["ก", "ข", "ค", "ง"], "shuffled": False,     # True: options appear in random order
 "items": [
  {"id": "der-chain-01", "topic": "อนุพันธ์", "difficulty": "easy", "minutes": 1.5, "group": "chain-trig",
   "stem": r"อนุพันธ์ของ $\sin(2x)$ คือข้อใด",
   "options": [r"$\cos(2x)$", r"$2\cos(2x)$", r"$-2\cos(2x)$", r"$2\cos x$"], "key": 2,   # counted from 1
   "feedback": [r"ฟังก์ชันภายใน $2x$ ทำให้มีตัวคูณเพิ่ม", r"คุณใช้กฎลูกโซ่ครบทั้งสองส่วน", r"อนุพันธ์ของ $\sin$ คือ $\cos$ ไม่ใช่ $-\cos$", r"ฟังก์ชันภายในต้องคงเป็น $2x$"],
   "solution": r"$\cos(2x)\cdot2=2\cos(2x)$"}]}
```

## Fields

| Field | Meaning |
|---|---|
| `id` | Permanent name of the item: letters, digits, `.`, `_`, `-`; at most 40. **Never change or reuse it**, also when items are added or removed: results are recorded under it. A corrected typing error keeps the id; a question or option that now means something else, or options in a new order, need a new id. |
| `topic` | One entry of `topics`. Use 3 to 8 topics that a student would recognise from the course, not learning-outcome codes. |
| `difficulty` | `easy`, `moderate` or `hard`: how many students of this course would succeed (about 70 % or more, 40 to 70 %, below 40 %). Hard means a harder decision, not longer arithmetic. |
| `minutes` | Time a typical student needs, from the steps they write (1 to 1.5 minutes per step, plus reading). Exam mode adds these up for its time limit. |
| `group` | Optional. The same short name for items that must not appear together: variants of one idea, or an item that helps to answer another. |
| `hint` | Optional. Shown on request before the answer in practice and game, never in an exam. One step to think about, not the answer. LaTeX as in the stem. |
| `needs_taught` | Optional. `"challenge: ..."` makes the item a challenge (below). Any other text means "waiting for the author": the converter leaves the item out of the public file and lists it. The text itself is never copied. |
| `keep_order` | `True` when the options must not be shuffled: ordered numbers, "does not exist" at the end. |
| `figure`, `figure_alt` | Picture below the stem, and its description. |

A fixed quiz may use the same item fields. There `id` may be left out (then it is `q1`, `q2`, ... from `n`), `minutes` of the paper is the time for the
whole set, and `"shuffle_items": True` mixes the questions. `topics` is optional.

All other math-mcq-studio fields (`errors`, `cheapest`, `hard_because`, `decisions`, ...) may stay in the paper file. They are not copied.
**`difficulty` and `minutes` are copied and public.**

## Size of a bank

Students draw items by topic and difficulty, so each combination needs a choice: **at least 4 different items per topic and difficulty**
(a `group` counts once). Five topics need about 60 items. A combination may stay empty when the topic honestly has no such items: do not relabel
an item to fill a gap. Start with one topic, let the author check it, then write the rest.

## Challenges

A challenge needs an idea that is not taught directly. In the paper file: `"needs_taught": "challenge: <note for the lecturer>"`, and a `hint`, which is required.
In the quiz file this becomes `"challenge": true`. `--no-challenges` leaves them out.

- Students switch them on themselves; they never appear in an exam, and their results are counted apart from topics and difficulties.
- In game mode a hard item can be a mini-boss, and a challenge from the chosen topics can be the boss at the end. The hint is its weak point.
- They do not count in the table of items per topic and difficulty. About 2 for each topic give every choice of topics a boss.

## Items in a bank

- Every item stands alone: no "from the previous question", no notation or data that only another item or the title explains.
- Any two items may appear together. If one gives away another's answer or a step of it, give both the same `group`.
- Do not mention an item's number, or an option's letter or place, in any text.
- Spread the correct answers over the positions.

## Feedback

One text per option, in option order, written **to the student**. The text of the correct option may be empty.

- Start from the item's `errors` list: say what that student probably did and what to reconsider.
- Do not give the answer or name the correct option. The student may try again after reading it, and in game mode the item comes back.
- One or two sentences. The full working goes in `solution`.

## Text and pictures

LaTeX in `$...$`, `$$...$$`, `\(...\)` or `\[...\]` (KaTeX; no TikZ). Use `r"..."` strings. `**bold**`, `*italic*`, `` `code` ``, simple tables
with `|`, and an empty line for a new paragraph. A dollar sign is `\$`.

Pictures: `![what it shows](figure.svg)`, relative to the paper file (SVG or PNG preferred; JPEG, GIF, WebP work). They may stand in a stem, an option,
feedback or a solution. The converter puts them inside the quiz file, so keep each below about 200 KB. Draw graphs from their formula, look at every
picture once, and describe what a student needs from it without giving the answer.

More examples: `examples/` (`sample-bank-th.py` is a bank). Their figures come from `examples/make_figures.py`.
