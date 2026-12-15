# SETLIST

**Every scene. Every call. In sync.**

Setlist is a lightweight call sheet application for film productions. A team keeps shoot-day details, scenes and cast in one place, and Setlist turns them into a typeset call sheet that can be printed or shared by link.

## Features

- **Shoot details**: production name, date, location, general crew call, optional notes.
- **Scenes**: add, edit, delete. Number, description, time, optional INT/EXT and DAY/NIGHT. Always sorted by time, then scene number ("2" before "10" before "10A").
- **Cast**: add, edit, delete. Actor, character, individual call time. Always sorted by call time.
- **Call sheet**: a document-style preview with every schedule in chronological order, a dedicated print stylesheet, and a Share button.
- **Sharing without a backend**: the share link contains the call sheet itself (see Design decisions). Opening it in any browser shows a read-only copy; the viewer can print it or save it into their own browser after a confirmation.
- **Persistence**: everything is saved to `localStorage` automatically and restored on refresh. Corrupt stored data is detected, backed up and replaced with demo data instead of crashing.
- **Safety**: delete confirmations, confirmed "Reset to demo data", form validation with inline messages, duplicate scene numbers rejected.
- **Accessibility**: labelled fields, `aria-invalid` and live error messages, focus-trapped modals that close on Esc and restore focus, skip link, visible focus rings, reduced-motion support.

## Tech stack

React 19, Vite, JavaScript, Tailwind CSS 3, Lucide React, Vitest + React Testing Library. Fonts (Newsreader and Geist) are bundled through `@fontsource-variable`, so the app and print output work offline. No router library, state library or date library.

## Setup

Requires Node.js 20 or newer.

```bash
npm install
npm run dev        # http://localhost:5173
```

## Tests

```bash
npm test           # run once
npm run test:watch # watch mode
```

## Production build

```bash
npm run build      # outputs to dist/
npm run preview    # serve the build at http://localhost:4173
```

## Project structure

```
src/
  components/
    common/     Button, Modal, ConfirmDialog, Field, EmptyState, ScheduleRow, toasts
    layout/     AppShell (top navigation, mobile menu, storage warning)
    scenes/     SceneForm
    cast/       CastForm
    callsheet/  CallSheetDocument (presentational), ShareDialog
  pages/        Overview, ShootDetails, Scenes, Cast, CallSheet, SharedCallSheet
  hooks/        useCallSheetStore (reducer + persistence), useHashRoute, useToast
  utils/        time, schedule (sorting), validation, storage, share, id
  data/         demoData
  styles/       index.css (Tailwind layers + print rules)
  test/         test setup and render helper
```

Business logic (`utils/`, the reducer) is separate from presentation, and `CallSheetDocument` is a pure component used by both the owner's call sheet page and the shared view.

## Design decisions

- **Management pages are quiet, the call sheet is the feature.** Scenes, cast and details use hairline-separated rows and plain forms. Only the call sheet gets editorial typography (serif title, large call time, ruled section headings).
- **Palette** follows the brief: `#F8F7F4` background, white surface, `#20211F` text, `#85857F` secondary, `#C49A5A` accent (used for the active nav underline, the crew-call rule and setting tags), `#EAE8E2` borders. Corner radius is 4px.
- **Type**: Newsreader (serif) for headings, times and the call sheet; Geist for UI. Times use tabular numerals.
- **Times are stored as `"HH:MM"` 24-hour strings.** They sort correctly, match `<input type="time">`, and avoid timezone problems; they are formatted as 12-hour times for display.
- **Hash routing** (`#/scenes`) means no server configuration is needed and share links work on any static host.
- **Sharing** encodes the call sheet as compact JSON, UTF-8, then base64url, and puts it in the URL hash (`#/shared/...`). The hash is never sent to a server, and no account is needed. The demo link is about 1.4k characters.

## Known limitations

- A share link is a **snapshot**. Later edits do not reach people who already have the link; copy a fresh link.
- Share links grow with the content. Very large call sheets could exceed what some messaging apps or browsers accept in a URL (roughly 2,000 characters is fine for most; long links usually still work in browsers).
- Data is stored per browser. There is no multi-user editing or sync.
- Only one production is stored at a time.
- Printing uses the browser print dialog; the default demo prints on two A4 pages.
- Times are shown in 12-hour format only.
