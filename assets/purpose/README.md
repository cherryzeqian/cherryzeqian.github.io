# Purpose-inspired portfolio homepage

Homepage: `../../index.html`. Content and image configuration: `content.js`.
Layout, responsive styles, and animation: `home.css` and `home.js`.

The homepage uses Cherry’s existing content, project links and illustrations. It recreates the reference’s paper palette, oversized angled typography, illustrated hero, rotated cards, rounded dark section, staggered reveals, hero scroll parallax, continuous text ticker, and hover responses. This is a custom implementation, not the original site’s source or animation files. The typeface and illustrations differ from the reference.

To replace copy or imagery, edit `PORTFOLIO_CONTENT` in `content.js`. Store new images under `assets/purpose/`, then update the paths and image alt text. Structural section copy remains in `index.html`. Keep each project `href` pointed at a real route.

Preview from the portfolio folder: `python3 -m http.server 8899`.

Reference: https://www.purposetalent.xyz/
Reduced-motion preference disables motion. All navigation remains native links. New York clock is calculated with the America/New_York timezone.

## Motion revision, 2026-11-17

- Five sticky scenes use scroll progress for sequential word translation, scale, rotation, and opacity. Scrolling backwards reverses the same timeline.
- Four project panels pin and stack; underlying panels scale down and darken as the next panel arrives.
- Hero lettering separates on scroll; intro cards fan into position; principle cards rotate into place.
- A brief progress curtain introduces the hero, and internal case-study navigation uses a paper wipe.
- `reference-hero.gif` and `reference-spark.gif` are temporary reference-site animation assets, downloaded from the public Purpose Talent website. Replace these with the user's own animated GIF/WebP assets in `content.js` and `home.js` before final publication. Static PNGs cannot reproduce character animation.
- Reduced motion uses the user's original static illustration and skips pinned choreography.

These reproduce the main motion mechanisms; timings and compositions are custom and are not a claim of pixel-exact equivalence.

## Homepage character rotation

The approved designer, photographer and tennis action previews are integrated into the hero. `hero-characters.js` draws the original six-frame sheets into a fixed transparent canvas, plays each action once, then crossfades to the next character. Sequence: designer → photographer → tennis (single ponytail) → designer. Timings, order and repeat count live in `content.js` under `heroCharacters` and `heroCharacterLoops`.

The pause button freezes playback; the requested three switch dots have been removed. Animation pauses while the hero or document is hidden, and reduced-motion preference uses a static designer pose. Failed asset loads retain the static designer. This is local integration of the approved action drafts; it has not been published to the production domain.

### Faster rotation (2026-11-20)

| Element | Role | Starts | Duration | Motion | Relationship |
| --- | --- | --- | --- | --- | --- |
| Character action | Lead | After previous crossfade | One complete loop, 2.15–2.39s | Existing action keyframes | Sequence preserves the full action |
| Character swap | Support | At end of complete loop | 180ms | Opacity crossfade | Incoming and outgoing overlap |

Title, layout and character playback speed retain their existing timing. The rotation dots were removed. Feel check: ensure the crossfade remains legible at the faster single-loop pace.

Tennis update: enter directly on the forward swing (frame 2), contact (frame 3), then follow-through (frame 4). Ready, backswing and return-to-ready poses are omitted from the homepage sequence.

## Personal rhythm editor

Open `/?motion=edit`. The panel adjusts each character’s action speed (0.5×–2×), a hold after the final pose (0–2 seconds), and the crossfade between characters (0–600ms). The slider changes are live and preserve the current relative timeline position; “从此角色播放” replays one character’s handoff into the others.

“记住这组节奏” saves only to this browser’s local storage. The ordinary homepage uses that saved preference, but no production file is changed by the panel. “导出设置” downloads `cherry-hero-rhythm.json`; its `heroRhythm` value can be copied into `content.js` for a shared default. Reset restores the file defaults and clears the local preference. The editor itself appears only when explicitly requested via `?motion=edit`.

Timeline: action playback → final-pose hold → overlapping 0–600ms crossfade → next character. Page layout stays fixed; changing speed does not regenerate or interpolate artwork. Reduced motion displays static poses and disables autoplay.

Action endpoints: designer now stops at the raised-head idea pose (frame 3) before switching; photographer stops at the shutter/flash pose (frame 3). Return-to-typing and camera-lowering frames are omitted. Existing personal rhythm settings remain intact.

Designer update: only head-lift (frame 2) and lit-bulb idea reaction (frame 3) play on the homepage. All typing poses are omitted. The idea pose leads directly into the existing handoff.

Photographer update: enters at the shutter/flash (frame 3), releases the shutter with camera still raised (frame 2), lowers the camera (frame 4), then rests at chest height (frame 5) before switching to tennis. The camera-raising intro is omitted.

## Final approved rhythm

The tuning panel has been removed after the user finished adjusting it. All three characters use speed 0.85×, no additional hold, and a 180ms crossfade. These values are now the shared defaults in `content.js`, independent of browser local storage. The old `?motion=edit` URL no longer mounts a panel.

## Natural handoff revision

| Before | After | Why |
| --- | --- | --- |
| Different character silhouettes overlap for 180ms | Outgoing final pose fades to paper for 180ms; incoming character fades in over 180ms | Removes double outlines and overlapping props |
| Incoming first pose is frozen throughout the transition, then restarts at time zero | Incoming action begins during its entrance and continues from that elapsed time | Avoids a repeated/frozen start |
| Linear opacity interpolation | Exact `cubic-bezier(0.23, 1, 0.32, 1)` easing | Softer visible settling |

All three approved action speeds remain 0.85×, with zero extra hold. `heroRhythm.handoff` specifies each fade leg. Since the incoming leg overlaps the incoming action, the steady-state rotation interval remains action duration + 180ms per character. Canvas size, position, action endpoint poses, pause behavior and reduced-motion fallback remain the same.

Timeline: action → final-pose fade-out → next action and fade-in together → next action continues. There is no added blank hold and no overlapping silhouettes. This improves the handoff, not the number of source drawings in each character action.

Verdict: handoff code revised for cohesion; visual feel remains subject to user review in the live preview.

Slower handoff: each fade leg is now 300ms (600ms for fade-out plus fade-in); the three action speeds remain 0.85×.

Further slowdown: each fade leg is 500ms (one second total for the handoff); action playback remains 0.85×.

## Huashu Motion candidate

`/?motion=huashu#top` previews a second choreography without replacing the default. It uses `hero-rhythm-director.js`: fully visible entrance → action at the approved speed → readable result hold → exit. The same pure plan is used in `deliverables/huashu-character-rhythm`, an editable Huashu Motion project. Initial holds: designer 400ms, photographer 300ms, tennis 300ms; entries/exits 500ms. No tuning UI is mounted on the homepage.

## Approved homepage version

The user selected the Huashu Motion choreography. It is now the ordinary homepage default, including legacy `?motion=edit` links (no editor UI returns). Approved values were checked against the actual Huashu composition: 500ms entry, 500ms exit; result holds 400/300/300ms; action speeds 0.85×. Explicit `?motion=previous` retains the previous version for comparison. This is a local default change, not a production deployment.

Clean hero revision: removed the visible pause control and scroll-to-explore hint at the user’s marked locations. Rebalanced the hero grid, vertical padding, illustration alignment, and mobile spacing. The approved Huashu action timeline and reduced-motion/visibility handling are unchanged.
