# Depth, flow and table audit

The leap now says **Make a wish and jump.** Both the Haft-Seen chapter and the shared-food table contain zero buttons. All seven symbol meanings and six dishes remain in ordinary reading, and keyboard access to the symbol portraits remains available.

The repository root is the canonical site. Preview: http://127.0.0.1:5500/. The portable site and ZIP were refreshed with 73 delivery files. No external publication or account action occurred.

## Findings and implemented improvements

| Finding | Result |
|---|---|
| The leap caption was explicitly hidden | The invitation follows decoded leap frames; it clears for the flame and gathering. No new button, countdown, form or audio. |
| Table controls had only been relocated into reading | Removed the folded symbol index, seven return buttons, the extra opening-return button and the dish jump strip. The reading action is a normal anchor. |
| Removing controls could remove keyboard access | Seven semantic keyboard targets now live with the real symbol captions and Senjed reading entry. Keys 1–7, arrows, Home and End remain usable. |
| The near boteh was trapped behind the shared globe by multiple stacking contexts | Its full-motion plane now lives in the shared sky above the Earth, so the planet is visibly occluded. Reduced motion retains the static composition. |
| Film images and reading overlays lacked separation | Fine-pointer input moves a bounded, overscanned image plane behind stationary captions and glass navigation. The loop stops when settled, off-screen, hidden or in reduced motion. No capture or custom cursor. |
| Local phone scrims exposed a hard upper edge | Added a soft opacity mask, retaining contrast around the words without a full-frame wash. |
| Adjacent room changes took 820ms, and the first sky transition 1240ms | Shortened them to 620ms and 980ms with the same eased curve. A real packaged-site transition measured 695ms including browser automation overhead. |
| Home and closing compositions could convey more separation | Strengthened their offset shadows and restrained edge highlights. No new cards or scroll span. |
| Legacy reading-note, selected-ritual and creator-link colors were too dark on forest | Corrected their foreground/ground colors while preserving the minimal layout and existing controls. |

The full-page films, forest/olive palette, glass header, brighter greeting Earth and shortened cloud passage remain. No new raster assets, libraries or paid generation were added. No historical user footage was modified.

## Creative and feeling check

DEPTH-AUDIT-BRIEF.md records the user evidence, eight brief topics, feeling curve and score changes before implementation. This retains the spatial museum atlas because the user requested an audit of the existing site. The historic same-build fingerprints remain unchanged; this is not a new independent site claiming novelty against itself.

Observed sequence: invitation at the luminous globe, clarity in the shaded diagram, anticipation through the atmosphere, intimacy at home, care at the now quieter table, release at the wish and leap, resonance in music, discovery in the rug, warmth in food and a held personal ending. The established spring arrival remains the story's emotional turning point. The leap gains a short human invitation rather than a competing UI task.

The first visual pass revealed that moving the boteh out of the background still left it inside the isolated scene. The final shared-sky placement fixes the actual occlusion. Phone flame frames also exposed a clipped scrim edge; the final feathered mask removes it. Final screenshots supersede the first pass where these changed.

## Verification

- All 27 existing in-process Node tests pass. The stale table-button expectation now verifies zero buttons, seven semantic keyboard targets, matching inspected portraits and honest Senjed reading. The timeline reversal and source-range tests remain intact.
- Changed JavaScript parses. git diff --check passes. No duplicate IDs or unresolved ARIA references. Packaged files match the canonical sources byte for byte.
- Safe headless installed Chrome was used with pointer lock and capture disabled in every context. Desktop 1440 x 1000, phone 390 x 844, compact 360 x 640 and explicit reduced motion 390 x 844 pass.
- Verified zero buttons in both table chapters, all seven meanings and all six dishes, six symbol portraits reached by their matching keys, Senjed reading, the normal reading link, menu closure and no horizontal overflow.
- Inspected seven flame/leap/gathering positions in each full-motion mode, plus the reduced-motion leap. The invitation reaches full opacity during the leap and follows decoded frames on forward and reverse selection.
- Compared actual pointer-state screenshots. The image region changed while caption bounds stayed identical. Mean absolute pixel difference in the sampled film region was 9.384/255. This verifies visible image movement, rather than only checking a transform value.
- Final package checked under its repository subpath, including corrected near-plane ancestry, overlay visibility, keyboard navigation, faster room transition and complete table content. No page errors or failed asset responses.
- No-WebGL globe poster and aborted-leap-video poster verified. The wish remains visible in the failed-video branch. Reduced motion disables pointer depth and retains readable stills.

Screenshots, contact sheet, reports and repeatable local verification scripts live in .qa/depth-audit/. The final contact sheet was opened and visually inspected.

## Remaining limits

Phone sizes were simulated in Chrome. Physical iOS/Android decoding, touch feel, Low Power Mode and speaker quality remain unverified. This is not a comprehensive screen-reader or WCAG certification. Existing external fonts and resources still depend on their providers. The explicit full-motion default follows the earlier user preference; a gentler version remains in Explore.
