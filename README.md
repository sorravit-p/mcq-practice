# MCQ practice

A website where students practise multiple-choice questions, with feedback on each wrong answer, a score, a review and a retry of missed questions.

- **Add a quiz:** see [FORMAT.md](FORMAT.md). A finished quiz file can also be uploaded on GitHub into `quizzes/<course>/`.
- **Remove a quiz:** delete its file. It stays visible in the repository's history.
- **First publication:** Settings → Pages → Source: *GitHub Actions*. After that, every change on `main` is checked and published. If a file has an error, the old site stays online and the Actions tab says what is wrong.

Everything here is public, including the answers. Never add lecturer papers, future exam items or student data.
Answers are saved only in the student's browser.

`site/` the page · `quizzes/` quiz files · `tools/` converter and checks · `examples/` sample papers

Includes [KaTeX](https://katex.org) (MIT) and the Sarabun font (OFL); licences are in `site/vendor/`.
