# Visible route titles and a Nastaliq opening

28 November 2026. Same museum, typography families, palette and room sequence. No image generation or deployment.

All fourteen timeline titles now display, including Wish, Rituals, Discover and Credits after Food. The rail uses readable minimum-width cells and can scroll horizontally on narrow screens. Navigation brings the selected page into view. Dot/fill geometry is measured from the actual cells, so alignment stays correct when the rail is wider than the viewport. An older mobile rule also set inactive milestone labels to zero opacity; the final override explicitly restores their visibility. Labels remain non-interactive so they cannot block dot clicks. This supersedes the compact current-title-only presentation in NAVIGATION-RESET-VERIFICATION.md; the chapter reset behavior is retained.

The opening adds real Persian **نوروز** text in the existing Noto Nastaliq Urdu family. Original inline SVG curves, a boteh stem, small seed points and a restrained diamond frame the word. Ivory/olive coloring and a small offset shadow fit the forest sky. The signature has its own foreground plane and borrows the existing eased pointer values for slight counter-movement. It fades with the opening's globe handoff and returns with the opening page. Reduced motion keeps a static composition.

Wide screens place the signature above the Earth. Shorter laptops use a smaller upper-right placement; phones place it near the globe and compact portrait screens use spare space beside the English headline. The first visual pass showed that the shared globe could occlude lettering inside the chapter's stacking context. The final full-motion signature uses a body-level foreground layer above the globe, with measured hero coordinates. The static version remains with its poster. No new animation loop, bitmap, font dependency, scroll span or controls were added.

Verification:

- Timeline titles pass at 1440 x 1000, 768 x 1024, 390 x 844, 320 x 568 and 844 x 390. Every label has visible display and opacity. Food through Credits and back to Cosmos are clicked; the selected label remains in view, line and dot centers align, page entries stay at zero, and the document has no horizontal overflow. Desktop-to-phone resizing also passes. Evidence: .qa/timeline-titles-final/report.json.
- The signature passes at 2560 x 1440, 1440 x 1000, 1366 x 768, 1280 x 600, 768 x 1024, 390 x 844, 320 x 568, 844 x 390, 640 x 320 and explicit reduced motion. Checks cover the exact Persian text, loaded font, viewport/header/footer bounds, headline/copy and countdown clearance, transition out and return to the opening. Evidence: .qa/nowruz-signature-final/report.json.
- Safe headless installed Chrome was used with native pointer lock/capture disabled. Normal runs report no page errors or failed requests. Full-size desktop, laptop, phone and compact screenshots were opened and visually inspected. Earlier signature screenshots with occluded text and the earlier display-only label check are historical; final runs supersede them.
- All 32 in-process Node tests pass. The actual generated package is checked at its repository subpath, and packaged dependencies and ZIP contents are compared against canonical source files.

The final packaged desktop, phone, compact and reduced-motion checks pass, including the later titles and navigation back to the opening. Normal package runs report no page errors or failed requests. All 90 canonical dependencies match the generated site; the 91-file ZIP was checked against it. Its size is 108,289,533 bytes. All 147 source IDs are unique, and ARIA/local fragment references resolve.

Physical iOS/Android behavior and a comprehensive screen-reader audit remain unverified. Narrow rails use horizontal navigation to browse all labels; essential page content still fits the viewport. The existing media, chosen wish and reset behavior remain intact.
