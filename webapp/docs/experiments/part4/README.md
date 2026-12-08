# Part 4

The concert's part 4. Code: `components/part4/<version>/`. Song: ROSÉ, “toxic till the end”.

Like the parametric-interface archive it is standalone: no socket events, relay or server state. Phones on one page share one clock.

## Versions

| Version | Date | State |
| --- | --- | --- |
| v0 | 2026-11-17 | The base: v4's phones rebuilt. |
| v1 | 2026-11-17 | Failed (user, 2026-12-08): the section-by-section staging was too much direction. Kept as it is; not continued. |
| v2 | 2026-12-08 | A copy of v0 with a layout option. Where work continues. |

## v2 (2026-12-08)

`/part4/v2`, `/part4/v2/phones`. Code: `components/part4/v2/`, a whole copy of v0 as it stood (with its Text size option); images are v0's (`public/part4/v0`). Everything under v0 below holds, except:

- **Layout** (options control; `?layout=screens`), `phones/layout.ts` `fitField`:
  - **Phones** (default): v0's field, whole phones fitted inside it.
  - **Screens** (after experiments-jyc goldfishes `pc/2d-mobiles/3` and `/4`): no phone. No bezel, status bar, island or home indicator; square corners; the top 54 pt of each glass, where the status bar was, is cut. The screens touch with no gap, at the scale the chosen phone count would have had as whole phones, in as many columns and rows as cover the field; what runs over is cut by the field's edge. So "Phones" sets the size and more screens than that are shown (12 gives 27 on a 1440 × 836 field, by arithmetic).
- **Messages** (options control; `?direction=sent`), `phones/apps/types.ts` `Direction`: who says the lyric in a chat with one other person. v0 mixed the two across apps (Messages received, LINE sent). Here every chat app follows one option, so a field never mixes them:
  - **Received** (default): the other person sends each line to this phone.
  - **Sent**: the phone's owner sends each line. In Messages, WhatsApp, Instagram DM, Signal, Snapchat, KakaoTalk, 당근 and Discord the line is typed in the composer and lands as an outgoing message once sung (`phones/apps/compose.tsx`); Telegram edits its own outgoing message; Messenger unsends its own; LINE is as v0.
  - Each app keeps its own idea in both (WhatsApp lands whole, Telegram edits, Messenger unsends, Signal and Snapchat delete). What the participant sends is always outgoing.
  - Not covered: the AI chats (ChatGPT still alternates prompt and answer; Gemini and Character.AI answer), and the lock screen, whose notifications are always received.
- **Every chat is 1:1** (user, 2026-12-08). KakaoTalk was a four-person group room and Discord a server channel; both are now a room with the seat's ex (Discord a direct message). Their lock-screen notifications follow.
- **Type**: one iOS stack for every app, declared once (`phones/phone/phone.module.css`), and an app's own face only where it ships one, always falling back to the iOS stack: Google Sans for google.com in Safari and for Gemini (they fell back to Helvetica Neue and to the system face), TikTok Sans for TikTok (it fell back to a generic sans).
- The score's preload stagger is 40 ms a seat or 600 ms over all seats, whichever is closer, so the last seat still mounts its next app before the move (v0 stops preloading from seat 18).

Not checked: nothing of v2 was seen in a browser (2026-12-08). Open: the sent mode of each app, the typed line in each composer, the 1:1 KakaoTalk and Discord rooms and the type changes, all by eye; whether any app keeps something in the cut band; hairlines between screens at fractional sizes; frame rate with 50 or more screens.

## v0 (2026-11-17)

A rebuild of the phones of [parametric-interface v4](../parametric-interface/v4.md) as the base for part 4's iterations. What each phone app shows, and when, is v4's and is described there. v0 changes how the code is organised and how everything is sized.

### Routes

| Route | What it is |
| --- | --- |
| `/part4` | Navigation index |
| `/part4/v0`, `/part4/v0/phones` | The phones: 1–24 (`?phones=`, default 12), 29 text interfaces, moving between apps together by lyric passage. v4's `3_mobiles`. |

Not carried over:
- v4's `1_mobiles` and `2_mobiles`, the two earlier copies that `3_mobiles` superseded. They remain at `/parametric-interface/v4/1` and `/2`.
- v4's browser windows (`tabs` → `tab`) and the eight desktop interfaces they show. They were ported and then removed on the user's direction (2026-11-17), and remain at `/parametric-interface/v4/tabs`.

### Layout

| Directory | Role |
| --- | --- |
| `song/` | The song, its timed words, and `sungLines` (the arrived lines, the last growing as typed). |
| `clock/` | `AudioSongClock` owns the one `<audio>`; `PlayOverlay` is the start button; `wall-clock.ts` maps song time to the real time of day the phones show. |
| `timeline/` | `useLyricCue` (the lyric at the clock, empty before the first word), `useSungLines`. |
| `surface/` | The sizing rule (below). |
| `phones/` | Page, grid, phone frame, `score.ts` (passages, moves, lock lines), `states.ts`, `apps/<state>/`. |

Each version directory owns all of its code and its assets (`public/part4/v0/`). The song's audio stays at `/audio/mp3/`.

### Sizing: surfaces

Every interface is drawn once, at design points, and shown at the width it is given.

- **Desktop**: `DesktopSurface` is a sheet 1440 points wide (`DESKTOP_WIDTH`) whose height follows the shape of the box it fills. The phones page's field is one.
- **Phone**: `PhoneSurface` is the 404 × 858 iOS frame (glass 390 × 844) at the width its seat gives it.
- The sheet is scaled as one unit with CSS `zoom`, not a transform, so text rasterises at the shown size.
- Inside a surface, `1px` is one design point and `100cqw` / `100cqh` are the sheet. Nothing below a surface uses `vw`/`vh`, `position: fixed`, a width media query or `window.innerWidth`. Code that needs the sheet's size reads `useSurface()`.

- Page chrome is not an interface. The options control and the play button sit outside the surface in real pixels (16 px text, 44 px targets) and are the same size in any window.
- Text size (v0 and v1 options control; `?text=1.2|1.5|2`, `?bold=1`): only the element an app marks `data-lyric` is zoomed or set bold (`phones/phone/phone.module.css`); `data-lyric-keep` inside it (a bubble's time stamp) keeps its size. In v0, Safari, Photos, hard-coded earlier messages and the lyric typed into a Line or ChatGPT composer are not marked.

To add an interface, draw it at 1440 points (desktop) or 390 × 844 (phone) with plain `px`, and it is responsive.

### Checked (2026-11-17, headless Chrome 157 against the dev server)

- The phone grid matches v4 at 1440 × 900, 1000 × 700 and 1920 × 1080, in the verses and on a lock line. The options control and play button keep v4's fixed size.
- Playing through a passage move and a lock line in the dev build: 12 phones 58.6 fps (v4 57.4), 24 phones 55.9 fps (v4 55.6). The grid no longer re-renders every frame; a phone re-renders when a character is typed, as before.

### Unresolved

- The scaling relies on text below about 10 real pixels staying legible and unclamped. A browser with a minimum font size set (Chrome's default in some locales) will enlarge small text inside small phones.
- Most main-thread time while playing is every app re-rendering its whole thread for each typed character. Memoising past lines per app would cut it; it was left because it touches all 29 apps.
- v4's unresolved questions stand.
