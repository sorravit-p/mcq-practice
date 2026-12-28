# How to add a quiz

For the person or Claude session that writes an exam. **This repository is public.** Only the converted
quiz file belongs here. It shows students the answers and feedback, so do not add items that a real exam will use.

## Steps

1. Write the paper file (`paper.py`) **outside this repository**, as math-mcq-studio does, or from the short form below for any subject.
2. Add `feedback` to every item (see below).
3. Convert it:

   ```bash
   python3 tools/convert.py /path/to/paper.py --course "Calculus I" --out quizzes/calculus-1/derivatives.json
   ```

4. Check and look at it: `python3 tools/build_site.py --serve`, then open http://localhost:8000.
   The author can also open the JSON file at `https://<owner>.github.io/mcq-practice/#preview`. It stays on that device and nothing is recorded.
5. Put the new file on `main`. The site and its list update within a few minutes.
   The link of a quiz is `https://<owner>.github.io/mcq-practice/#calculus-1/derivatives`.

Do not write or edit the JSON by hand: LaTeX backslashes break easily there. Change `paper.py` and convert again.

## The paper file

```python
PAPER = {
 "title": "Derivatives", "lang": "en",            # language of the questions, "en" or "th" (buttons are Thai unless the student switches)
 "header": ["No calculator. One mark each."],     # instructions shown before the start
 "labels": ["A", "B", "C", "D"], "minutes": 20,   # minutes may be None
 "shuffled": False,                               # True: options appear in random order
 "items": [
  {"n": 1, "topic": "Chain rule", "stem": r"What is $\frac{d}{dx}\sin(2x)$?",
   "options": [r"$\cos(2x)$", r"$2\cos(2x)$", r"$-2\cos(2x)$", r"$2\cos x$"], "key": 2,   # counted from 1
   "feedback": [r"The inner function $2x$ adds a factor.", r"", r"The derivative of $\sin$ is $+\cos$.", r"The inner function stays inside: $\cos(2x)$."],
   "solution": r"$\cos(2x)\cdot 2=2\cos(2x)$."}]}
```

Optional: `"shuffle_items": True` for the paper. For an item, `"keep_order": True` when its options must not be shuffled
(ordered values, "none of the above"), and `figure` with `figure_alt`. Use `r"..."` strings.

All other math-mcq-studio fields (`errors`, `cheapest`, `difficulty`, `decisions`, ...) may stay in the paper file. They are not copied.

## Feedback

One text per option, in option order, written **to the student**. The text of the correct option may be empty.

- Start from the item's `errors` list: say what that student probably did and what to reconsider.
- Do not give the answer or name the correct option. The student may try again after reading it.
- Do not name an option by its letter.
- The full working goes in `solution`.

## Text

LaTeX in `$...$`, `$$...$$`, `\(...\)` or `\[...\]` (KaTeX; no TikZ). `**bold**`, `*italic*`, `` `code` ``, simple tables with `|`,
and an empty line for a new paragraph. A dollar sign is `\$`. Pictures: `![what it shows](figure.png)`, relative to the paper file
(PNG, JPEG, GIF, WebP, SVG). The converter puts them inside the quiz file. Describe what a student needs from the picture, without giving the answer.

Examples: `examples/sample-calculus.py`, `examples/sample-matrices-th.py`, and `examples/sample-calculus-long-th.py` (20 items with figures, tables and pictures as options; figures from `make_figures.py`).
