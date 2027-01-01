# Anonymous results in a Google Sheet

The page sends each attempt to a Google Apps Script web app, which adds a row to a Sheet that only its owner can open.

**Recorded:** a random code per browser, quiz and version, mode, start time, time spent, the first and later answers to each question,
the version of the question, and whether a hint was opened.
**Not recorded:** names, emails, student IDs. Students see this before they start and can switch it off.
**Comments** are sent only when a student presses "ส่ง": a problem with one question, or a remark on using the site. They carry no browser code, so they cannot be
joined with answers, but a student may still type a name.
Quiz files opened from a device are never recorded.

## Set up (once)

1. Create an empty Google Sheet, for example "Quiz results". Keep it private: do not share it.
2. In the Sheet: **Extensions → Apps Script**. Delete the code shown there, paste all of [Code.gs](Code.gs), and save.
3. Choose **setup** in the function menu at the top and press **Run**. Google asks for permission. For your own script it warns that the app is
   not verified: **Advanced → Go to (project name)**, then allow. The script can use this one Sheet and read the public quiz files.
4. **Deploy → New deployment → gear icon → Web app**. *Execute as:* **Me**. *Who has access:* **Anyone**. Press **Deploy** and copy the
   **Web app URL**, which ends in `/exec`.
5. Open that link in a private window. It should say "Quiz recording works".
6. Put the link in `site/config.mjs` and push to `main`.

After a change to Code.gs, paste it again and save. The menu uses the saved code at once. Only a change to how results are received (`doPost`)
also needs **Deploy → Manage deployments → pencil → Version: New version**. The link stays the same.

**Comments** need this new version. Afterwards the link must say "Quiz recording works. Rows in the log: … Comments: …". Only then set `COMMENTS = true` in `site/config.mjs`:
before that the page shows no comment box, because an older script would drop the comments.

## Read the results

In the Sheet, choose **Quiz results → Update summary** (reload the Sheet if the menu is missing).

- **Settings:** a start date. Only attempts begun from that day on are counted, for example for one semester. Empty counts everything.
- **Quizzes:** how much each quiz is used. An exam whose time ran out more than 10 minutes after the student had left the page is not "finished".
- **Questions:** from the first time each browser met a question (since the start date), in practice, exam or game: how many were right at first, and the most common wrong answer with what it means.
  A question left blank in a submitted exam counts as not right; "left blank" gives the share. Exams from before January 2027 did not record which questions were blank,
  so these blanks are only in the total on the tab Quizzes.
  "Likely range" says how far the share may be from the true one (95 %). A measured difficulty is given from 50 students on, and not for challenges.
- **Answers:** one row for every answer, to export (File → Download, with this tab open). Attempt 1 is the first time a browser answered the question, over all sets;
  0 means "I don't know", and empty means left blank in a submitted exam. The date is the day the attempt began, by the clock of the student's device unless that is plainly wrong. "After a hint" and "question version" are empty for results from before they were recorded. The browser numbers are new at each update, so two exports cannot be joined.
- **Comments:** what students reported, newest last. The question is named by its id; find it on the page for teachers (`#teacher`). Rows may be deleted. After 5000 comments no more are taken until some are deleted.
- **Log:** every message received. One attempt can have several rows; the highest `seq` is the newest. Do not edit it.

Practice results are a guide, not a measurement: students choose to take part, may guess or use notes, may use two devices,
and the link is public, so anyone could send false rows.

To stop recording, make the link in `site/config.mjs` empty, or archive the deployment.
