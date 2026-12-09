# Part 4

The concert's part 4. Code: `components/rose/<version>/`. Song: ROSÉ, “toxic till the end”.

Like the parametric-interface archive it is standalone: no socket events, relay or server state. Phones on one page share one clock.

## Versions

| Version | Date | State |
| --- | --- | --- |
| v0 | 2026-11-17 | The base: v4's phones rebuilt. |
| v1 | 2026-11-17 | Failed (user, 2026-12-08): the section-by-section staging was too much direction. Kept as it is; not continued. |
| v2 | 2026-12-08 | A copy of v0: layouts in 2D and 3D, one direction for every chat, apps by kind. The plain field. |
| v3 | 2026-12-09 | A copy of v2 with a sequence laid over it. 3D first. Where work continues. |

## v3 (2026-12-09)

`/rose/v3`, `/rose/v3/phones`. Code: `components/rose/v3/`, a whole copy of v2 as it stood; images are v0's (`public/rose/v0`), fonts v2's (`public/rose/v2/fonts`). Everything under v2 below holds, except:

- **3D first** (user, 2026-12-09). The 2D layout (`phones/flat/`) is kept for now and may be removed.
- **Sequence** (options control "Sequence"; `?sequence=staged`; `phones/sequence/`). A little direction laid over the plain field, not v1's staging (v1 failed by directing too much):
  - **Staged** is how the page opens (user, 2026-12-09); `?sequence=plain` for the other.
  - **Plain**: the field stays as the options have it from first line to last. This is v2.
  - **Staged**: each part of the song (`song/sections.ts`) may have a shot (`phones/sequence/sequence.ts` `SEQUENCE`). A shot names only what it changes (layout, phone count); what it leaves out stays as the options have it, and a part with no shot is the plain field.
  - A shot may also fix the apps (`apps`): one app holds every phone on it.
  - The whole of the direction is that one file, written to be changed at any time (user, 2026-12-09: "언제든지 조절할 수 있도록"): delete a line and the part goes back to the options.
  - Set up so far: **Verse 1 is one phone in Messages and Pre-Chorus 1 one phone in Voicemail, alone, seen from straight before it** (a try; may be reverted). Every other part is still the plain field, so at Chorus 1 the field changes at once to whatever the options hold. That cut is not designed yet.
- **Lock line, typographic** (options control "Lock line"; `?lock=notification` for the first way; `phones/apps/lock/`). A try, being tuned with the user (2026-12-09). On a "We were toxic …" line the lock screen comes down over the app as before and keeps only its padlock, flashlight and camera: no date, no clock, no notification. From under the padlock down to the two buttons the line is set in white straight on the wallpaper, one word to a band, in capitals (`fill.tsx`, `fill.module.css`).
  - Every word is set across the full width, and a band is as tall as its word is at that width, so the whole line is stretched by one amount: WE stands tall, TOXIC low, and no letter is pulled wider than another. Face: Helvetica Neue Bold, experiments-jyc goldfishes `pc/2d-mobiles/5`'s first (`filters/word-paint.ts` `FACES[0]`), whose page was looked at in the browser and whose code was read.
  - Later the same day (user): nothing of the lock screen is left at all — no padlock, no flashlight or camera, no home indicator — and the line fills the glass from under the island to the bottom margin. Each word comes up into its band as it is sung (150 ms, transform and opacity).
  - **Lock face** (`?face=0…5`): Helvetica Neue Bold as it opens (the reference's), and five heavy sans faces this Mac has, each found to resolve to a face of its own by measuring in the browser: Helvetica Neue Condensed Black, Arial Black, Avenir Next Heavy, Avenir Next Condensed Heavy, DIN Condensed Bold. The reference's other six (Impact, SF Black, Futura, Menlo, Didot, UltraLight) were offered first and thrown out by the user; none of the five has been judged yet. **Lock ink** (`?ink=difference`): white, or `mix-blend-mode: difference`, the wallpaper's own colours turned over under the letters. Difference seen in the browser on 24 phones.
  - **The lock screen is down before the line**: it starts down 680 ms ahead, over the end of the line before, and comes down empty, so the wallpaper is at rest when WE lands (measured: down 625 ms before the line). Before, WE was already there as the lock screen slid.
  - **Edges**: the words were short of their right edge by more the more letters they had, because the phone's letter-spacing (−0.41 pt) reached the SVG text while the measure was taken without it. Now every word's ink is within a point of both edges of its band (measured).
  - **On the beat**: the line is not deferred while a lock line is sung, and the apps beneath change under cover — once the lock screen has come down, in the widest pause between two of the line's words, and again just before it lifts — instead of scrolling while the lock screen moves. Logged against the song's own onsets: before, the second word came 170 ms after its mark (every phone changed app in that frame); after, all six words 53–89 ms before their onsets.
  - Only the lock line itself is shown, complete once sung, never the line before or after it (the lock screen is on its way down or up while those are sung).
  - **Three wrong versions the same day**, each corrected by the user: (1) the words over the whole glass, covering the padlock and buttons; (2) white cells with black words, and the date and clock left on — the reference's cells carried over as they are ("기능만 그대로 옮겨 담으면 그게 맞는 방법임?", "백그라운드는 왜 넣어?", "내가 언제 wednesday 랑 14:19 넣으라했어?"); (3) bands of equal height, which pulled the short words far wider than the long ones. The lead had copied what the reference does without looking at what it looks like.
- **Sending, in Messages**: the typed words rise from the field, black on no ground, and turn into the blue bubble on the way up (460 ms); "Delivered" comes a moment after it lands. Sampled in the browser: the bubble starts 26 points left and 43 down, a third blue.
- **Every ring alike** (`phones/score.ts` `appsAt`): a phone takes its app by its place in its ring, so in 2×12 the lower ring shows the same apps in the same order as the upper (checked in the browser: twelve and twelve, the same). User, 2026-12-09: tidier; may be reverted.
- **A wallpaper means the lock line only**: the notification-summary app (a lock screen with a stack of notifications, dealt as an app through the whole song) is out of v3; it remains in v2.
- **Layouts are 3D only; the cylinder is the target** (user, 2026-12-09). The 2D grid (`phones/flat/`) and the 3D grid were taken out of v3; the 2D grid is still v0's and v2's. Left: Cylinder, Cylinder inside, Sphere, Sphere inside.
- **Lyric size opens at 1.2×, and bubbles keep their width under it.** The lyric scale zooms the element that holds the lyric, and with it every length of that element, its `max-width` too; and the first rule lifted that cap to the row's whole width. At 1.5× a WhatsApp bubble was 376 points wide, flush with the glass's left edge. Now each chat app divides its lyric bubble's cap by the scale (Messages, WhatsApp, KakaoTalk, Telegram, LINE, Instagram DM, Signal, Messenger), so a bubble is as wide on the glass as at 1×: at 1.5×, Messages 264, WhatsApp 288, KakaoTalk 235 points, each clear of the edge (measured on the phones facing the camera; the others cannot be measured through the perspective and were not looked at).
- **Lock line opens in Difference** ink; the lock screen starts down 480 ms before its line (it was 680: "약간 더 느려도 됨").
- **The one phone, pixel for pixel**: in a focus the phone is laid out at exactly the size it is seen (`space/screens/dom.ts`), so the browser's drawing reaches the display unscaled, as on a flat page; it had been laid out at full size and brought down a few per cent by the camera, which resampled it soft. Measured: laid out 378 points wide, shown 385.9 px in a sheet zoomed 1.02. A shot may set the lyric's size (`text`): Verse 1 and Pre-Chorus 1 are at 1×, the rest at the option's 1.2×.
- **After the camera lands**: the stall was not in the move but just after it — every phone laid out again at the new detail in one frame (measured 167, 67 and 83 ms). Two a frame now, the focused one first: over the same five seconds, three slow frames of 34, 51 and 33 ms.
- **Chorus 1 in the six messengers** (`sequence.ts`): Messages, KakaoTalk, Instagram DM, WhatsApp, LINE, Snapchat, repeated along each ring and moving on together at the score's passages. One app for every phone (Messenger; then WhatsApp, then KakaoTalk from the first lock line) was tried the same day and found dull by the user. A part can still have several shots, each from one of its lines on (`fromLine`); none uses it now. **The whole arrangement is framed closer** (`space/stage.ts` `WHOLE_FIT` 0.86): its ends run a little off the picture.
- **Spoken interlude on the wallpaper** (`sequence.ts` `lock: "spiral"`; `phones/apps/lock/spiral.tsx`). "Ladies and gentlemen, I present to you: the ex" does not go back to the apps. The wallpaper the chorus's last lock line brought down stays; the big words fade out (0.9 s); and the sentence winds in small in the middle of each glass, in capitals on a spiral that starts at the top and turns inward clockwise, letters' heads outward — after the discs of Duchamp's Anémic Cinéma (Rrose Sélavy). Helvetica Neue Bold as the lock line (it follows "Lock face" and "Lock ink"). It comes in turning a little into place (1.1 s) and the sentence arrives along it as spoken. Seen in the browser at 52.8 s (the fade half way, the spiral beginning) and 57.1 s (the whole sentence, about one turn).
- **Into Chorus 1** (`sequence.ts` `enter`, `scatter`, `grain`): 1.4 s before the chorus the one phone turns from Voicemail to KakaoTalk; then the camera draws back to all the phones, each in one of the chat apps in no order (the rings unlike; all eleven of "1 Chat" since later the same day, six at first), the line typed by character. Logged: KakaoTalk on the focused phone at 28.00 s, the camera leaving at 28.90 s, all 24 in view by 29.08 s; slow frames in that stretch 84, 33, 34, 33 ms. By character over 7.8 s of the chorus: p99 17.5 ms, two frames over 20 ms.
- **LINE's ex answers a little oftener**: after about one sent line in three (one in nine, then six, then doubled).
- **One name** (`phones/apps/types.ts` `contactFor`): the other person is Daniel on every phone, in every app, the whole song (it was one of six names a seat; KakaoTalk had six Korean names of its own). Karrot shows a nickname instead, the same on every phone: 어은동주민 (it had six).
- **Typed by character everywhere** (`phones/index.tsx`; a shot may still ask for words, `sequence.ts` `grain`): a crowd of ten or more took the line a word at a time until 2026-12-09; the user found it awkward. Measured over the same 10.5 s of Chorus 2 (24 phones, the mixed pool), one run each: by word mean 16.8 ms, 5 frames over 20 ms, worst 49; by character mean 16.9 ms, 9 frames over 20 ms, worst 50.
- **Bridge, a word at a time** (`sequence.ts` `lock: "word"`): the wallpaper stays down from Chorus 2's last lock line, whose words fade; then each word of the bridge fills the glass alone (one band, stretched both ways to the whole room) and gives way to the next. Logged on the beat from 109.2 s (FORGIVE, YOU, FOR, ALL, OF, THE, THINGS …). The lock line before it is gone the moment the first word is there (faded over it at first: the two overlapped), and a word is cut in with no animation at all (`fill.module.css` `data-cut`; a rise, then a 110 ms blink, were tried and taken out). A long word is drawn very tall and narrow (TIFFANY), that being what filling the glass with one word means.
- **What a character costs, and the composers' store** (`phones/apps/typing.ts`, `apps/compose.tsx`). Typing by character did cost: the main thread was busy 40 % of Chorus 2 and 21 % of Chorus 1, against 26 % and 10 % by word (3 % with the song paused) — every phone rendered its whole app again at each character. Where the phone's owner is the singer and the app has a composer (Messages, Discord, Instagram DM, Karrot, KakaoTalk, Signal, Snapchat, WhatsApp) a character changes only the text in the field: those apps now take their lines by the word, and the field reads the characters from a small store, so a character renders one text node a phone. The typographic lock screen takes words too. Same picture (the field's text logged a character at a time). After: 35 % and 15 %. The other apps (posts, AI chats, Telegram, LINE, Messenger …) still render whole at each character; that is what is left in Chorus 2.
- **Framed closer again**: `WHOLE_FIT` 0.72 (0.86, then 0.78, the same day).
- **A bowed wall is framed by its corners** (`space/stage.ts` `BOWED_FIT`, 2026-12-09): with the arc opening at 180 the wall's middle stood nearer the eye and the default 2×12 ran off the top and bottom (computed at 16:9: 107 % of the picture's height). An arc of a cylinder is now framed from the nearest distance at which every phone's corners, in perspective, fall within 97 % of the picture's width and 92 % of its height; `WHOLE_FIT` is left to flat arrangements. Computed, not yet seen in the browser: 2×12 at 180 is 13 % farther at 16:9 (92 % high, 72 % wide); 2×12 at 120 within 2 %; 3×8, which ran 136 % high, is 43 % farther.
- **Options panel in folds** (`phones/controls/`), as experiments-jyc goldfishes bubble/9's panels fold: Sequence, Layout, Lock line, Lyric, Apps, each under a rule with its current choice after its title, open or shut as last left; in a fold, one option to a row, named at the left.
- **The camera leaves early** (`CAMERA_LEAD_MS`, `sequence/index.ts` `fieldAt`): into or out of a focus it sets off 520 ms before the part begins and takes 600 ms, so it arrives about on the part's first word; the apps still change with the part itself.
- **A focus, and the way out of it** (`phones/sequence/sequence.ts` `focus`; `phones/space/stage.ts` `look`). Verse 1 and Pre-Chorus 1 are no longer a separate scene of one phone, cut to the full scene at Chorus 1. The scene is the whole formation throughout; in a focus the nearest phone fills the picture, seen from straight before it, and is the only one there. At Chorus 1 the camera draws back in 0.9 s while the others grow in; phones are woken two a frame, the layers keep their detail until it lands, and no phone slides to its new app during the move (the first version took 1.6 s and stalled: every phone woke, mounted and slid in one frame). Seen: the one phone in Verse 1 and Pre-Chorus 1, the formation at the chorus; the journey itself only in stills.
- **Messages are sent when typed** (`song/lines.ts` `typed`, `timeline/use-sung-lines.ts`): in "sent" a line left the composer when its last word began; then, after a first fix, in the same moment as its last character, which still read as sent unfinished. It now stands whole in the composer for 380 ms and is then sent. Logged in Messages through Verse 1: each line stood whole for 420–450 ms before its bubble; the verse's last line is cut short by the next line beginning.
- **Photos** (`phones/apps/photos`): the captures are a pure function of where the song is, each word numbered by its place in the song. They were kept as state and numbered from wherever the app happened to open, so each time a phone came back to Photos the same words were dealt other pictures (seen: three openings in 26 s). After: the same three openings, no capture changed. A seek back no longer leaves captures of words not yet sung.
- **Cylinder arc** (options control "Arc"; `?arc=360|180|120`, opens at 180; 120 until 2026-12-09): how much of a circle a ring takes. Less than the whole circle puts the same phones, as far apart, on that arc of a wider circle, so each turns only a little from its neighbour.
- **Layers are drawn at the size they are seen** (`space/screens/dom.ts`): on the 3D grid the 24 screens were drawn at full phone size and shown a third of it, and frames missed at each change showed as torn screens. 3D grid, 3×8, 1500 frames while playing: p99 17.7 ms, 9 frames over 20 ms; two long frames (129 and 238 ms) remain where a passage changes.
- **Every 3D layout opens from straight before it**, level, never from a slant; a flat arrangement (one phone, the 3D grid, an arc) is framed by its own width and height so it fills the picture.
- **By character under ten phones**, by word from ten (it was by word in all of 3D).
- **Grid in 3D** (`?layout=grid-3d`, user 2026-12-09): a flat wall of the formation's rows, the phones as objects, seen through the same perspective camera as the other 3D layouts. Not goldfishes `pc/3d-mobiles`' wall with a fish before each mobile: phones only.
- **Phones are a formation** (options control "Phones"; `?phones=2x12`; `phones/formation.ts`): rings × phones in a ring — 3×8, 2×12 (as it opens), 1×24 — in place of the counts 1–48. The list is one array, to be changed freely. Cylinder and sphere take their rings from it.
- **The owner speaks** (user, 2026-12-09: "내가 화자인 것임"). The lyric is hers, said to her ex ("you were jealous and possessive … you had me participating"), so "Messages" opens on **Sent**, and in every chat app the exchange from before the song follows the direction too: whoever says the song had been the one writing (Messages, WhatsApp, Instagram DM, Telegram, LINE, Messenger, Snapchat, KakaoTalk, Discord; 당근 keeps its buyer and seller).
- **A screen is shown as it is drawn** (user, 2026-12-09: the first screen must be the hyper-real phone of v0 and v1, not a washed one). A single phone is looked at head-on. Nothing lies over the glass any more: the mirroring cover glass was removed, because any reflection added over the interface lifts its darks. The body is v0's black (#0b0b0c), not bright aluminium. The lead first lowered the reflection twice and reported that its captures showed none; the user still saw it washed. Compared in the browser with v0 at one phone after the change: the same phone.
- Seen in the browser (2026-12-09, staged): Verse 1 as one phone with the line arriving in Messages; at Pre-Chorus 1 the 24-phone cylinder with every screen lit; the layout changed to Sphere from the options while playing.
- **A scene has a canvas of its own** (v2 and v3, `phones/space/index.tsx`). When the arrangement changed while the page was open (a new part, a layout or a phone count chosen in the options), the new scene was started on the old scene's canvas and WebGL context, and every glass came up blank, the cases bare. It had gone unseen in v2 because each layout had only been opened by its address. Each scene now makes its canvas and throws it away with its context. The first attempt threw the context away but kept the canvas, and under React's development double-mount the scene failed to start at all for a few minutes.
- A 3D arrangement is framed round its own middle (`phones/space/stage.ts`), so one phone stands in the middle of the picture.

## v2 (2026-12-08)

`/rose/v2`, `/rose/v2/phones`. Code: `components/rose/v2/`, a whole copy of v0 as it stood (with its Text size option); images are v0's (`public/rose/v0`). Everything under v0 below holds, except:

- **Layouts** (options control "Layout"; `?layout=grid|cylinder|cylinder-in|sphere|sphere-in`; `phones/layout.ts`). The page opens on **Cylinder with 24 phones** (user, 2026-12-08). Two kinds, each with its own way of drawing, both showing the same phones:
  - **Shared**: `phones/phone/`, `phones/apps/`, `phones/seats.ts`. A change to an app or to the phone is a change in every layout. A layout only says where the phones are.
  - **2D** (`phones/flat/`): the phones are ordinary elements, laid out by CSS on the desktop surface. **Grid**: v0's field.
  - **3D** (`phones/space/`): the phones are objects in a three.js scene.
    - **Cylinder**: whole, level rings of upright phones, one above another, every screen facing outward.
    - **Cylinder, inside**: the same rings with every screen facing the axis; the eye stands inside by one wall and looks across at the other.
    - **Sphere**: rings as lines of latitude, evenly spaced from south to north, each holding phones in proportion to its length (24 phones: 7, 10, 7), every phone upright and facing outward.
    - **Sphere, inside** (user, 2026-12-08): the same rings with every screen facing the centre; the eye stands inside by one side and looks across.
    - The camera never moves by itself (a slow turn was removed; user, 2026-12-08), so a view at rest draws no frames. The mouse is three.js's `OrbitControls`: drag to look round, wheel to move in and out. In 3D the phones are looked at, not used.
    - Removed (user, 2026-12-08): Helix and Spiral, and the sphere's first, irregular (Fibonacci) spread.
  - Add a layout by naming it in its kind's `layouts.ts` and giving it an arrangement (`space/arrange.ts`, or drawing it in `flat/index.tsx`).
  - **How 3D is made** (`phones/space/`):
    - `phones.ts`: a phone is a bevelled aluminium case with the lenses' plate on its back, a black face, the glass, and a cover glass that only mirrors the room. Every part is one `InstancedMesh`: any number of phones is five draws. The front's layers lie half a point apart and are drawn in order, and the camera's depth range hugs the phones (`stage.ts`), so they do not z-fight. A polygon offset was used first and removed: it grows with a surface's slant, and on a phone seen from the side it pulled the front through the case's own edge.
    - `screens/source.ts`: the seam. The scene knows only that a source gives the glass's material and is told the camera once a frame. Another way of making screens (a texture, a shader) is another source.
    - `screens/dom.ts`, the source in use: each screen is the browser's own GPU layer of the live interface, moved with the scene's camera (`CSS3DRenderer`) under the WebGL picture. In the picture each glass is a hole that writes depth and clears colour and alpha, so the layer shows exactly where that glass is seen and is covered where a case stands before it: depth between a screen and every object is the depth buffer's. Nothing is copied or uploaded per frame; text is drawn by the browser at the size it is seen.
    - Each glass is a layer of its own (`will-change: transform`): drawn once, then only moved by the compositor as the scene turns. A glass facing away is not composited (its back face is hidden) but its layer is kept. A phone turned well away stops rendering in React and is woken before its glass comes round (`space/index.tsx` `SeatPhone`). A layer is never switched off with `display`: bringing one back means laying it out and drawing it again, and for those frames its glass showed black or half-drawn as it came round the side (seen, and what the user called fighting on the phones at the side).
    - `stage.ts` draws a frame only when the camera has moved or the size has changed.
  - **Fewer renders** (2D and 3D): every phone renders again at each step of the line, so in 3D, and in 2D past 24 phones, the line arrives a word at a time, not a character (`timeline/use-sung-lines.ts` `Grain`). `apps/follow.ts` clamps its target: asked for "the bottom" as a thread's whole height, a thread already there looked a screen away and began another glide at every step. Phones: 1–48.
  - **Measured in the browser** (2026-12-08, Chrome 158, MacBook Air, 1389 × 868 at DPR 2, the dev build, the song playing through line and passage changes):

    | Layout, phones | frames | median | p95 | p99 | worst | over 20 ms |
    | --- | --- | --- | --- | --- | --- | --- |
    | Cylinder, 24, the camera at rest (as the page opens) | 1500 | 16.7 ms | 17.6 ms | 17.6 ms | 34.3 ms | 5 |
    | Cylinder, 24, turning by itself (removed) | 1500 | 16.7 ms | 17.6 ms | 33.1 ms | 49.9 ms | 22 |
    | Sphere, inside, 48 (before the line was deferred) | 900 | 16.7 ms | 33.4 ms | 167 ms | 400 ms | 62 |
    | Sphere, inside, 48 (2026-12-09) | 1200 | 16.7 ms | 17.5 ms | 17.7 ms | 50.1 ms | 6 |
    | Sphere, 48 | 1500 | 16.7 ms | 17.6 ms | 33.7 ms | 67.7 ms | 31 |
    | Grid, 48, by character (before) | 900 | 16.7 ms | 49.9 ms | 83.4 ms | 350 ms | 121 |
    | Grid, 48, by word | 900 | 16.7 ms | 17.6 ms | 66.7 ms | 118 ms | 35 |

    The frames over 20 ms that remain fall where a line or a passage changes: every waking app renders its whole thread. Memoising past lines per app would cut them (v0's unresolved note); it touches all 29 apps and was not done. Seen: the three 3D layouts with their screens lit, sharp when moved close, covered correctly by the cases before them, whole as they come round the side after a fast drag; dragging and the wheel. What made Sphere, inside with 48 phones stutter (profiled 2026-12-09 with long-animation-frame entries): at each new line one React render of every waking phone, 55–70 ms, of which 8–19 ms was layout forced by the threads following their bottom. The line is now a deferred value (`phones/index.tsx`), so React renders the phones in slices between frames; two long frames (about 60 ms) remained in 20 s, at passage changes. Sphere, inside with 24 was seen but not timed. Not looked at: a lock line in 3D, a whole song, the production build, the grid after `follow` was clamped.
  - **What a texture would take.** The screens here are layers, not textures: no shader can touch them. The apps are DOM, so a texture of them is either the apps painted again on canvas (as goldfishes `pc/2d-mobiles` paints its own; 29 painters) or a rasterisation of the DOM, which is slow. Either would be one more source in `screens/`.
  - **The reference, and what must not be taken from it.** experiments-jyc goldfishes `pc/3d-mobiles/1` (and `/2`'s notes) were read for their code and looked at in the browser: the phone's construction, instancing, the stacking against z-fighting, the room light and `OrbitControls` are from there. The user, 2026-12-08: do not take its layout (the wall, one goldfish before each mobile), and do not bring the goldfish — "그러면 죽여버린다". Nothing of its arrangement or its fish is here, and nothing of them is to be added.
  - **Failures, the same day**:
    1. The first helix: the phones' DOM placed by `CSS3DRenderer` alone. Flat rectangles with no body, coplanar front and back faces fighting, one layout, a hand-written drag that did not work. The lead had read the reference's code without looking at the page, and had not looked at its own. The user: "누가 니 멋대로 … 3차원 폰이어야할거 아니니".
    2. The second: real objects, but each screen drawn into a texture with Chrome's experimental HTML-in-canvas (`drawElementImage`) — 3D done as an extension of 2D, a texture uploaded for every phone at every change. The user: "절대로 api drawElementImage 말고 제대로", and 2D and 3D to be separated, each with its own way of drawing, sharing code. Replaced by the above.
  - Removed the same day: "Screens" (bare glass edge to edge, covering the field), tried that morning.
- **Apps, by kind** (options control "Apps"; `phones/apps/groups.ts` `APP_GROUPS`), as v1 does. "State" was the wrong word for them (user, 2026-12-08): in code they are apps (`PhoneApp`, `PHONE_APPS`, `PhoneAppProps`), and the control lists them in six kinds — 1 Chat, 2 AI chat, 3 Posts and comments, 4 Media, 5 Writing and search, 6 Phone and system. A chip puts an app in or out of the pool the phones are dealt from, a kind's name does so for the whole kind, "Lock screen" holds every phone locked. One app left on pins every phone to it (v0's State chips). `appsAt` takes the pool; with eight or more apps it still turns at least four places either way.
- **Options control**: experiments-jyc's sizes (goldfishes `pc/2d-mobiles/4` controls: 42 px trigger, 13 px headings, 12 px chips of 30 px, 260 px panel), not nrf-xr's 16 px / 44 px participant minimums, which made it too large for operator chrome (user, 2026-12-08).
- **Messages** (options control; `?direction=sent`), `phones/apps/types.ts` `Direction`: who says the lyric in a chat with one other person. v0 mixed the two across apps (Messages received, LINE sent). Here every chat app follows one option, so a field never mixes them:
  - **Received** (default): the other person sends each line to this phone.
  - **Sent**: the phone's owner sends each line. In Messages, WhatsApp, Instagram DM, Signal, Snapchat, KakaoTalk, 당근 and Discord the line is typed in the composer and lands as an outgoing message once sung (`phones/apps/compose.tsx`); Telegram edits its own outgoing message; Messenger unsends its own; LINE is as v0.
  - Each app keeps its own idea in both (WhatsApp lands whole, Telegram edits, Messenger unsends, Signal and Snapchat delete). What the participant sends is always outgoing.
  - Not covered: the AI chats (ChatGPT still alternates prompt and answer; Gemini and Character.AI answer), and the lock screen, whose notifications are always received.
- **No app wider than its glass** (2026-12-09). LINE was laid out 416 points wide on a 390-point glass, in both directions: an app drawn as a CSS grid with no column given takes the width of its longest row. Every grid app now has one column no wider than the glass, and every composer field may shrink. Checked in the browser by measuring every element of all 29 apps and the lock screen against its glass at nine points of the song in "sent" (nothing over) and at one in "received" before the fix (LINE only; TikTok's marquee and 지식iN's tab strip run over on purpose).
- **Every chat is 1:1** (user, 2026-12-08). KakaoTalk was a four-person group room and Discord a server channel; both are now a room with the seat's ex (Discord a direct message). Their lock-screen notifications follow.
- **Type**: one iOS stack for every app, declared once (`phones/phone/phone.module.css`), and an app's own face only where it ships one, always falling back to the iOS stack. Self-hosted: Google Sans for google.com in Safari and for Gemini (`public/fonts/google`), TikTok Sans for TikTok, and, fetched 2026-12-08 into `public/rose/v2/fonts`, gg sans for Discord (discord.com/assets), Chirp for X (abs.twimg.com, latin) and Reddit Sans for Reddit (Google Fonts, latin). That those three apps use these faces on iOS is from memory, not checked against the apps. Every other app is set in the iOS face. Not found: Character.AI's (its site answers a bot wall).
- The score's preload stagger is 40 ms a seat or 600 ms over all seats, whichever is closer, so the last seat still mounts its next app before the move (v0 stops preloading from seat 18).

Seen in a browser (2026-12-08): the layouts in space (above), the grid with the options control open. Not looked at closely, so open: the new faces, the options control at its new size, the sent mode of each app, the typed line in each composer, the 1:1 KakaoTalk and Discord rooms and the type changes, all by eye; whether any app keeps something in the cut band; hairlines between screens at fractional sizes; frame rate with 50 or more screens.

## v0 (2026-11-17)

A rebuild of the phones of [parametric-interface v4](../parametric-interface/v4.md) as the base for part 4's iterations. What each phone app shows, and when, is v4's and is described there. v0 changes how the code is organised and how everything is sized.

### Routes

| Route | What it is |
| --- | --- |
| `/rose` | Navigation index |
| `/rose/v0`, `/rose/v0/phones` | The phones: 1–24 (`?phones=`, default 12), 29 text interfaces, moving between apps together by lyric passage. v4's `3_mobiles`. |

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

Each version directory owns all of its code and its assets (`public/rose/v0/`). The song's audio stays at `/audio/mp3/`.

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
