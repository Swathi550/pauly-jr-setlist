# Interview notes

## Architecture

A single-page React app with no backend. State lives in one reducer behind a context provider; the reducer output is written to `localStorage` on every change. Navigation uses the URL hash. Everything the UI shows about order (sorted scenes and cast) is derived from state, never stored.

```
main.jsx
 └─ ToastProvider
     └─ CallSheetProvider        (reducer + localStorage)
         └─ App                  (hash route -> page)
             ├─ AppShell + page  (overview, details, scenes, cast, callsheet)
             └─ SharedCallSheetPage (read-only, from the URL)
```

## Component structure

- `components/common`: generic building blocks with no knowledge of scenes or cast (Button, Modal, ConfirmDialog, Field, ScheduleRow, EmptyState).
- `components/scenes`, `components/cast`: forms only. They own their draft values and errors and call `onSubmit` with clean values.
- `components/callsheet/CallSheetDocument`: pure and presentational; it receives already-sorted data. The same component renders the owner's call sheet and the shared one.
- `pages/*`: wire the store to components. Scenes and Cast share the same dialog pattern (`null | add | edit | delete`).

## State management

`callSheetReducer` handles `shoot/update`, `scene/add|update|delete`, `cast/add|update|delete` and `replace`. It is a pure function. `CallSheetProvider` exposes state, memoised sorted lists and bound actions through `useCallSheet()`. No state library was needed for three small collections.

Form drafts are local component state. Nothing reaches the store until validation passes.

## LocalStorage implementation

`utils/storage.js` has `loadState`, `saveState` and `sanitizeState`.

- Single key `setlist:v1` holding `{ version, shoot, scenes, cast }`.
- On load: missing means first visit (demo data); present means parse then sanitize.
- `sanitizeState` checks the shape, validates each time and date, drops malformed scenes or cast members, and repairs missing ids.
- If the stored value is unparseable or the wrong shape, the raw string is copied to `setlist:v1:corrupt-backup` before demo data is loaded, so nothing is silently destroyed. The user sees a notice.
- Writes are wrapped in try/catch. If storage is blocked or full, a banner explains that changes are not being saved.
- The same sanitizer is used for share links, since both are untrusted input.

## Data flow

User input → form validation → page handler → store action → reducer → new state → (a) re-render with derived sorted lists, (b) effect writes to localStorage.

## Chronological sorting

`utils/schedule.js`. Times are `"HH:MM"` strings converted to minutes; ties break on a numeric-aware `Intl.Collator`, so scene 2 sorts before 10 and 10A. Sorting returns a new array and happens in `useMemo`, so stored order is irrelevant and a time edit re-sorts instantly. The demo data is intentionally stored out of order.

## Sharing implementation

LocalStorage cannot cross browsers, and there is no backend, so the data travels in the URL. `utils/share.js` maps the state to compact arrays (no ids), JSON-stringifies, encodes as UTF-8, then base64url, and the link is `origin + path + #/shared/<payload>`. Opening it decodes, sanitizes and renders read-only. The hash is not sent to servers. Viewers can print, or save it to their own browser behind a confirmation that explains it replaces their data. I verified this in two separate browser profiles.

## Testing strategy

49 tests in two files.

- `utils.test.js`: unit tests for time formatting, sorting (including ties and no mutation), upcoming-scene logic, validation, share round-trip (with unicode) and garbage input, storage (fresh, restored, corrupt JSON, wrong shape, partial salvage).
- `App.test.jsx`: integration tests through the real UI and real providers with jsdom's localStorage: create, edit, delete (including cancel) for scenes and cast; validation messages; duplicate scene numbers; persistence across remount; reset confirmation; call sheet content and ordering; share dialog link decodes to the right data; shared view and import confirmation; mobile menu.

I tested behaviour (what a user sees) rather than implementation, so refactors are cheap.

## Technical trade-offs

- Hash routing instead of a router library: fewer dependencies, works on static hosting; no nested routes (not needed).
- Context + reducer instead of Redux/Zustand: enough for this scope.
- Share-by-URL instead of a backend: zero infrastructure and no sign-in, but snapshots, not live data, and limited by URL length.
- No compression of the payload: simpler and debuggable; compression would help very long sheets.
- 24-hour strings instead of Date objects: no timezone bugs, trivial sorting.
- Custom modal instead of `<dialog>`: consistent focus handling and testable in jsdom; costs ~50 lines.

## Potential improvements

Compress share payloads (CompressionStream) or add short links via a small backend; live editing and sync; multiple productions and days; PDF export; scene-to-cast linking ("who is called for scene 18"); 24-hour display option; undo for deletes; import/export JSON.

## Ten likely interview questions

1. **Why this state setup?** The data is small and changes through a handful of well-defined operations, so a reducer plus context is clear and testable without extra dependencies. The reducer is pure, so I can test it in isolation, and persistence is a single effect.

2. **How does sorting work and why not store sorted order?** Stored order is just insertion order. Sorting is derived with `useMemo`, so there is one source of truth and edits cannot leave data inconsistent. Ties break with a numeric collator so "10A" follows "10".

3. **Why store times as strings?** `"HH:MM"` sorts lexicographically, matches the native time input and has no timezone semantics. A call time is a wall-clock time at the location, not an instant, so `Date` would add risk without benefit.

4. **How does sharing work without a backend?** The call sheet is serialised into the URL hash. It is decoded and sanitized on open. Trade-off: it is a snapshot and limited by URL length.

5. **Is it safe to load arbitrary data from a URL?** The payload is treated as untrusted. It is parsed in try/catch, validated field by field in `sanitizeState`, and rendered as text by React (no `dangerouslySetInnerHTML`), so it cannot inject markup. Bad payloads show an error page.

6. **What happens if localStorage is corrupted or unavailable?** Corrupt data is backed up and replaced with demo data with a visible notice. If storage is unavailable or full, the app still works in memory and shows a banner that changes are not being saved.

7. **How did you handle accessibility?** Programmatic labels via `useId`, error text linked with `aria-describedby` and announced with `role="alert"`, a modal with `aria-modal`, focus trapping and restoration, Esc to close, native radios in the segmented controls, a skip link, and `aria-current` on navigation.

8. **How does printing work?** A print stylesheet plus Tailwind `print:` variants hide navigation and controls, drop the card border, set page margins with `@page`, and keep rows from splitting across pages. The document is the only thing on the printed page.

9. **How would you scale this to real multi-user use?** Move state to a server (Postgres, API), add auth and roles, use optimistic updates with conflict handling, and replace snapshot links with permissioned, live links. The reducer actions map cleanly to API mutations.

10. **What would you test next?** Print layout with visual regression tests, the Web Share API path, behaviour when storage throws, keyboard-only flows end to end, and a Playwright smoke test across browsers.
