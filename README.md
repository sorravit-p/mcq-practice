# MCQ practice

A website where students practise multiple-choice questions, with feedback on each wrong answer, a score, a review and a retry of missed questions. It has three modes: practice, exam and a game.

- **Plans and history:** [ROADMAP.md](ROADMAP.md), [CHANGELOG.md](CHANGELOG.md).
- **Add a quiz:** see [FORMAT.md](FORMAT.md). A finished quiz file can also be uploaded on GitHub into `quizzes/<course>/`.
- **See every question with its answers:** open `#teacher` on the site. The home page does not link to it, but anyone with the link can open it. A new quiz file can be checked and published from there by someone who may change this repository.
- **Hide a quiz:** add its course, or `course/name`, to `quizzes/hidden.txt`. It leaves the home page, but its link still works.
- **Remove a quiz:** delete its file. It stays visible in the repository's history.
- **First publication:** Settings → Pages → Source: *GitHub Actions*. After that, every change on `main` is checked and published. If a file has an error, the old site stays online and the Actions tab says what is wrong.

Everything here is public, including the answers. Never add lecturer papers, future exam items or student data.
Answers are saved in the student's browser. If recording is set up, they are also sent anonymously to the lecturer: see [recording/README.md](recording/README.md).

`site/` the page · `quizzes/` quiz files · `tools/` converter and checks · `recording/` results in a Google Sheet · `examples/` sample papers

Includes [KaTeX](https://katex.org) (MIT) and the Sarabun and Mali fonts (OFL); licences are in `site/vendor/`.
