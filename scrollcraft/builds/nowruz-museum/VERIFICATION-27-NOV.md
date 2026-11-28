# Verification, 27 November 2026

Canonical editable source: repository-root index.html. Local preview: http://127.0.0.1:5500/. Portable delivery: site/ and nowruz-museum.zip in this build folder. No publication was requested or performed.

## Final result

- Light celadon replaces the blue gallery grounds. Deep olive text, Poppins headings and short Noto Nastaliq Urdu Persian accents form the new type and color system.
- Hand-authored SVG boteh outlines, quiet orbit ellipses and a boteh brand mark replace the repeated hatch and halftone treatment. No raster imagery was generated.
- Opening pointer input changes actual globe geography and latitude, shifts its position, moves the near and far motifs independently and counter-moves the ground shadow. The existing shared-Earth journey remains intact.
- Instruments fill the viewport on desktop and phones. Five direct choices, keyboard selection, real HTML reading and deliberately chosen audio remain available. All five phone controls fit without a horizontal control scroller.
- The supplied 1920 x 1080, 24 fps, 4.96-second leap is integrated between the flame and family films. The source is unchanged. The silent CRF 16 derivative has four-frame keyframe spacing, no B-frames and fast-start metadata. Its source hash and dimensions are recorded in assets/media/story/preparation.json.

## Evidence

Safe headless installed Chrome, with native pointer lock and pointer capture disabled in each automated context. Playwright was installed only in the ignored local QA tooling folder. FFmpeg preflight passes with 536 filters and WebP encoding; asset generation credentials are unnecessary.

- The initial sweep captured 127 scene frames across 1440 x 1000 desktop, 390 x 844 phone, 360 x 700 compact phone and 390 x 844 reduced-motion views. Five changing encounters were sampled at six positions each in full-motion modes; every other room was visited. Two additional screenshots compare pointer positions. Contact sheets were opened and visually inspected.
- Initial sweep: no JavaScript page errors, no failed HTTP asset/font responses. Poppins loaded in every mode. Menus closed with Escape; keyboard key 3 reached Kamancheh.
- Final portable-package checks exercised all five instrument choices in each of four modes, reverse seeking, full-viewport media bounds, muted films, explicit audio start/stop, reading controls, the new leap and its reverse handoff, menu closure, a selected wish reaching the closing blessing, and horizontal overflow. Desktop, phone, compact and the corrected reduced-motion run passed.
- Actual media bounds were 0,0 to viewport width/height; object-fit was cover. Poster-based choices worked in reduced motion. No-WebGL globe and aborted-jump-video photographic fallbacks were also exercised and photographed.
- All 27 existing Node tests pass in-process. Updated two stale expectations for the new three-shot fire sequence; the timeline still reverses exactly and stays within source duration. All edited JavaScript parses successfully.

Evidence lives in .qa/nov27/, with final direct-selection screenshots in .qa/nov27/final/. The verification scripts remain there for repeatable local checks. The first screenshot sweep is historical where superseded by corrected-* images.

## Findings and corrections

The initial screenshot sweep found light inherited hero ink, low-contrast equinox navigation, a dark reflection ground beneath olive copy, and the older dark cloud scrim. Corrected the theme specificity and added a local pale ground behind arrival copy, leaving the rest of the image clear. A later reflection screenshot exposed an old important declaration on the lead; its final olive override is verified in corrected screenshots. Phone arrival also received a lower, smaller globe anchor and a local light reading ground so the planet cannot obscure the introductory paragraph.

The final reduced-motion run initially found a 31px horizontal overflow in the equinox. Its oversized decorative star field was contained without clipping the reading content; the repeated reduced-motion acceptance run passed with zero overflowing scrollers. A fixed-delay instrument check initially ran before the decoded frame had settled; the acceptance script now waits for the actual matching selected cue and all direct choices pass.

## Feeling check

Intended: curiosity, clarity, awe, intimacy, care, release, resonance, warmth, belonging, trust, resolve.

Observed from the screenshot sequence: curiosity at the suspended globe, clarity in the diagram, atmospheric scale in the descent, intimacy at home, care at the table, release during the uninterrupted leap, resonance in instrument portraits, and a held personal blessing at the close. The first pass lost clarity in the clouds and reflection because of inherited contrast. Those frames were corrected and re-inspected. The original arrival remains the longest encounter. The leap deliberately carries no competing caption in full motion, while its explanation remains available in ordinary reading and status text.

## Limits

Responsive Chrome is not a physical iPhone or Android check. Actual touch scrolling, mobile decoder behavior, Low Power Mode and speaker quality remain unverified. Keyboard and useful controls were exercised, but this is not a comprehensive screen-reader or WCAG certification. Remote performance/resource links were preserved, not audited for third-party uptime. Fonts require network access. No external publishing or account actions occurred.
