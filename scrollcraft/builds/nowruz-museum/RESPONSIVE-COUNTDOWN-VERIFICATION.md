# Responsive scenes and Nowruz 2027

27 November 2026. Canonical source: repository-root index.html. Delivery: site/ and nowruz-museum.zip in this directory. Nothing was deployed.

## Result

- The arrival Earth is smaller and complete at the start of “The cosmos. Closer to home.” Its size and center follow a measured layout slot rather than fixed screen coordinates. At 1440 x 1000 the initial image anchor is 400px wide; at 390 x 844 it is approximately 203px.
- Arrival travel falls from 3.4 to 1.8 viewport-heights, approximately 47% less. Regional rotation, atmosphere, landscape, blossom and reversible timing remain. The spring arrival remains the emotional turn.
- Immersive encounters fit the currently visible viewport. Portrait screens put the globe between the opening copy and countdown. Short landscape screens use a separate two-column composition. Typography responds to width and height; home images take available space. The header, rail and footer retain their glass treatment. Longer reading stays naturally scrollable inside its room.
- A real countdown shares the opening with the globe: days and a compact clock, thin orbit geometry and a small moving sun. No additional buttons or cards. It counts toward **20 March 2027 at 20:25 UTC**, displayed as **23:55 Tehran**, using the [National Weather Service seasonal table](https://www.weather.gov/dvn/Climate_Astronomical_Seasons). The published source has minute precision.
- The countdown recomputes from the current time, pauses updates off-screen and in hidden tabs, avoids negative units and resolves to “Nowruz mobarak.” Its timer does not announce every second to screen readers; completion has a separate polite status. Without JavaScript, the dated target remains visible and empty timer digits stay hidden.

## Creative check

The existing spatial museum atlas remains appropriate: separate cultural rooms connect an astronomical opening to domestic and artistic encounters. The original alternative-grammar decisions and same-build fingerprint history remain in the established brief. This refinement does not claim novelty against its own previous versions. No bitmap generation, new library or paid service was used.

Intended and observed progression through the changed scenes: invitation at the bright opening globe and quiet clock, clarity in the shaded diagram, anticipation through the shorter clouds, arrival at the landscape, intimacy in the home. The clock supports anticipation without becoming another peak. The shared geographic Earth and transferred blossom remain the signature. The final chosen-wish close still resolves and holds.

| Beat | Device and revised score |
|---|---|
| Greeting | Independently layered globe and Persian ornament; measured subject space, quiet live clock |
| Equinox | Shaded geographic diagram; compact landscape arrangement |
| Regional arrival | Smaller Earth; original reversible transformation over 1.8 viewport-heights |
| Home | Photographic arch and transferred blossom; image fits remaining viewport space |
| Culture and close | Existing full-page films, editorial reading, reflection and held wish |

## Findings corrected during verification

The first pass exposed a tablet overflow in the community values, a home photograph below the smallest phone viewport, an inherited dark spring heading, and a short-landscape rule that also resized the shared 800px rendering surface. These are corrected. Later checks found the nested community label/description grid needed its own width rules, and a legacy 35-character paragraph width unnecessarily increased short-landscape home height. Those are corrected too. The phone blossom now remains within the picture area, clear of its reading link. Layout measurements notify both the globe and transferred branch after viewport changes.

Original reports remain in .qa/responsive-clock/, .qa/responsive-clock-final/ and .qa/responsive-clock-release/. Their reported failures are historical. The affected final checks in **.qa/responsive-clock-verified/report.json** supersede them; no failures were hidden or excluded.

## Evidence

- All **30 in-process Node tests pass**, including three countdown tests for rollover, expiry/nonnegative units, and Tehran/UTC equivalence. Existing geographic, narrative reversal, symbol access and sound checks remain intact.
- Safe headless installed Chrome, with native pointer lock and capture disabled in every context. The full matrix covers 2560 x 1440, 1440 x 1000, 1366 x 768, 1280 x 600, 768 x 1024, 390 x 844, 320 x 568, 844 x 390, 640 x 320, and explicit reduced motion at 390 x 844.
- All fourteen rooms were visited in the matrix. Opening copy/clock/Earth bounds, film caption bounds, menu closure and local horizontal overflow were checked. Six arrival positions were captured on desktop and phone, including the compact phone and short landscape. Full-motion travel measures 1.8 viewport-heights, with ordinary integer-pixel rounding.
- Targeted final package rechecks cover the six affected tablet/phone/landscape/reduced modes. No remaining overflow, distorted equinox globe, home image below navigation, scene-caption collision, page error or failed asset response was reported. Wide/desktop/laptop checks passed before the final changes confined to narrow layouts.
- The actual package was served below /scrollcraft/builds/nowruz-museum/site/. Live second changes, exact expiry, viewport resizing, keyboard menu closure, no-WebGL image fallback and no-JavaScript target text were verified. Fallback evidence is in .qa/responsive-clock-release/fallbacks.json.
- Actual screenshots and the final contact sheet were opened and visually inspected, including bright clouds, the resolved landscape, compact opening/home and short-landscape diagram. The sheet is .qa/responsive-clock-verified/contact.jpg. This was visual contrast review, not a comprehensive automated accessibility certification.
- JavaScript parses, git diff --check passes, 106 IDs are unique, and ARIA references resolve. All 75 packaged source/dependency files match the canonical sources byte for byte; README.txt is generated. The ZIP contains 76 files and is approximately 105.5MB.

## Limits

Phone sizes were simulated in Chrome. Physical iOS/Android video decoding, browser-toolbar behavior and touch feel remain unverified. Screen sizes outside the tested range, extreme browser zoom and a full screen-reader audit were not exhaustively tested. The layout adapts scene geometry; it does not shrink all long-form reading onto a single screen. External fonts and resource links still depend on their providers. Full motion remains the user's established default, with the gentler version available in Explore.
