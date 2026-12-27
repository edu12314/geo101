# Geology 101 — study site

A study site for the General Geology course (Geo 101), made by Eto.Edu - Mohammed Saad.

- Eight units: summary, definitions, tables and the facts the exam asks for
- A question bank: multiple choice, answers with a short explanation
- A mock exam in the real format (20 MCQ, 45 minutes, 0.5 each)
- A glossary of the terms
- The questions most likely to come in the final
- A last sheet: the counts, lists and pairs to have in your head

Technical terms stay in English, as the course is taught and examined. The explanation around them is Egyptian Arabic.

Static site: `index.html` + `assets/` + `data/`. No build step.

## Editing content

- `data/units.js` — the eight units. Each unit has `blocks`: `h2`, `p`, `def`, `note`, `list`, `numlist`, `table`, `split`, `img`.
- `data/quiz.js` — the question bank. `{unit, src:'midterm'|'bank', q, opts, a, exp}` where `a` is the index of the right option and `exp` is the Arabic explanation.
- `data/glossary.js` — `{en, ar, def, unit}`.
- `data/predicted.js` — same shape as the quiz, plus `tag` and `why`.
- `data/sheet.js` — sections `{ar, en, inline, items}`.

Bump `CACHE` in `sw.js` whenever the content changes, so phones pick up the new build.
