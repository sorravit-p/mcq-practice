# Roadmap

What is planned, parked or decided against. What was done is in CHANGELOG.md.

## Next: item banks

- [x] Format: topic, difficulty, time, permanent item ids, twins that are never drawn together (FORMAT.md)
- [x] First bank of a real course
- [x] Start page of a bank: choose topics, difficulty (mixed by default) and number of items, for all three modes. It shows how many items fit
- [x] Draw items the student has not seen first; never two of one `group`
- [x] Exam mode: time is the sum of the chosen items
- [x] Recording: results by item over all versions of a bank, and the measured difficulty beside the estimate
- [x] Challenges with hints, and bosses in game mode
- [x] Table of single answers to export
- [x] Real banks on the home page instead of the sample quizzes
- [x] Challenges for the bank on sequences and series
- [ ] "Report a problem" on an item and a comment box on the results page: built, to be switched on when the Google script is updated
- [x] Page for teachers: all questions with answers, and checking and publishing a quiz file

## Ideas

- The pencil hero gets new clothes at higher levels

## Parked

- English interface. The texts of December 2026 are kept in `site/app.mjs` and `site/game.mjs`. Items may be in English already

## Decided against

- Ranking students by experience points: they show progress to the student, and a public ranking would discourage those behind
- Timer or "game over" in game mode: speed rewards guessing, and losing stops those who need practice most
- Names or student IDs in the recording
