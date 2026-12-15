# AI usage

This file describes how AI was used on this project. The checklist at the bottom is for the candidate to complete; nothing in it has been done on their behalf.

## Tools used

- **Claude (Anthropic), via the Claude chat interface with a code-execution sandbox.** Used for the whole implementation from a single written brief.

## What the AI did

- Planned the architecture and visual direction from the assessment brief.
- Wrote all source code: components, hooks, utilities, styles, demo data, configuration.
- Wrote the automated tests (unit and integration) and the three documents (README, INTERVIEW_NOTES, this file).
- In its sandbox, it installed dependencies, ran the test suite and the production build, fixed issues found, and checked the app in a headless browser at desktop and mobile widths (checking for horizontal overflow and console errors, generating a print PDF, and opening a share link in a second browser profile). Those checks were run by the AI. No screenshots are included in the project.

## What the AI did not do

- It did not see the candidate's machine, browsers or real devices, and it did not test on Safari, Firefox, or physical phones.
- It did not run the app under real-world print drivers or on paper.
- The candidate's own review, edits and understanding are not represented here. The AI cannot know whether they have happened.

## Things to verify honestly before presenting

- The 49 automated tests pass on your machine (`npm test`) and the build succeeds (`npm run build`).
- Behaviour in your own browser (print preview, copying a share link, opening it in another browser).
- Any statement in the documents that you cannot explain or reproduce.

## Candidate checklist (complete only what you actually do)

- [ ] I ran `npm install`, `npm run dev`, and used every page.
- [ ] I read every source file and can explain what it does.
- [ ] I ran `npm test` and `npm run build` myself and recorded the results.
- [ ] I tested add, edit and delete for scenes and cast in my browser.
- [ ] I tested refresh persistence and the reset confirmation.
- [ ] I created a share link and opened it in a different browser or private window.
- [ ] I opened the print preview and checked the layout.
- [ ] I checked the layout on a phone or in browser device mode.
- [ ] I changed or corrected the following (list specifics): ______________________
- [ ] I read INTERVIEW_NOTES.md and edited anything that does not match my understanding.
- [ ] I can answer the ten interview questions in my own words.
- [ ] I will tell the interviewers that AI generated the first implementation, and describe my own contribution accurately.
