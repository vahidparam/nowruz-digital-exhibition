# A seasonal thread and a turning table

27 November 2026. Canonical source: repository-root index.html. Current package: site/ and nowruz-museum.zip beside this report. No deployment was requested or performed.

## Delivered behavior

The ritual guide now unfolds along a fine vertical thread: khaneh tekani, preparing Haft-Seen, Chaharshanbe Suri, sal-e tahvil, did-o bazdid, and Sizdah Bedar. Each entry has seasonal timing, its Persian name, a concise explanation and a small authored reflection. A boteh-shaped node marks the current step; the thread fills and reverses with native scrolling. The wide-screen photographic window changes with the entry. Phone reading keeps the names and information prominent without a second sticky image. There is no ritual button strip or single detail panel to operate.

The concise cultural copy was checked against Encyclopaedia Iranica's [Nowruz account](https://www.iranicaonline.org/articles/nowruz-ii/) and [Haft-Sin entry](https://www.iranicaonline.org/articles/haft-sin/), linked in the room. Preparations overlap and the page acknowledges household/community variation. This is a seasonal sequence, not a universal daily schedule.

The food room now presents a **turning circle of six real raster photographs**. Scroll brings each dish to the foreground while its companions recede through scale, depth order, perspective, brightness and soft focus. The name, Persian label, description and selected facts sit on a separate readable plane. Fine-pointer tilt adds a little dimensional movement without moving the information. Nothing spins automatically. Five advances use 2.6 viewport-heights of native local travel; keys 1–6 select a dish when the scene is focused. Home and End select the first and last; native vertical input and the site's room navigation remain available.

“At the table, a closer look” opens the complete ordinary reading. All six photographs, descriptions and four fact fields remain in semantic HTML. Returning restores the previously selected dish. JavaScript folds this reading initially so it does not force a duplicate six-dish journey after the orbit. Without JavaScript, the reading is open by default. Reduced motion uses a still composition without animated travel and supports direct selections and ordinary reading. Compact portrait/short-landscape scene overlays retain the name, type and Persian label; the full description and facts remain in the reading.

The fourteen-room museum, forest/olive palette, glass header, supplied films, brighter opening Earth, shorter atmospheric approach and 2027 countdown remain.

## Generated assets

Six separate built-in **image_gen** calls produced six images, one for each existing dish. This used the built-in tool, not a CLI or third-party paid generation pipeline. Every output was visually inspected as a set for identity, plausible ingredients, framing, consistent directional light and matching olive-linen/Persian-runner surroundings.

| Dish | Selected project asset |
|---|---|
| Sabzi Polo ba Mahi | assets/food/sabzi-polo.webp |
| Kuku Sabzi | assets/food/kuku-sabzi.webp |
| Ash-e Reshteh | assets/food/ash-reshteh.webp |
| Reshteh Polo | assets/food/reshteh-polo.webp |
| Shirini-e Eid | assets/food/shirini-e-eid.webp |
| Ajil-e Nowruzi | assets/food/ajil-nowruzi.webp |

The selected images are 1254 x 1254. WebP delivery copies total approximately 2.63MB. The complete shared preamble, six final prompts, original generation paths and project paths are preserved in [the generation manifest](../../../assets/food/generation.json). Originals in the generation directory and the user's footage were left untouched. The uncropped square photographs remain available in the reading even though the orbit uses circular masks.

## Creative and feeling check

This retains the spatial museum atlas. The established whole-site grammar and original alternative-grammar decisions remain appropriate to an in-place room refinement. The new turning table extends the bespoke interaction vocabulary rather than introducing a new site claiming novelty against its own fingerprint history.

The ritual sequence feels like care, preparation, release, togetherness, generosity and openness. The thin thread and ending landscape support that progression. The food circle shifts from recognition to appetite to hospitality as the plates exchange foreground positions; sweets and nuts provide a warm resolution. The original cosmos-to-spring arrival remains the overall emotional turning point. No generated film, competing splash screen, autoplay soundtrack or repeated control row was added.

| Beat | Device and purpose |
|---|---|
| Ritual guide | Native vertical reading, progressive thread and changing photo: the season becomes a sequence of human gestures |
| Turning table | Independent photographic planes projected around a circle: the chosen dish comes closer while the others remain part of the gathering |
| Detailed food reading | Ordinary text and square photographs: complete content without motion or timing pressure |
| Reflection and close | Existing personal wish and held ending: the journey resolves |

## Findings and corrections

The first ritual screenshot pass revealed corrupted Persian characters introduced by a shell text transfer. The canonical HTML was corrected directly in UTF-8, and later browser checks explicitly verify real Persian characters. A short-screen sticky offset also counted the padded scroll container's header spacing twice; the corrected zero local offset holds the introduction above the footer. The final packaged timeline run supersedes the earlier screenshots where these differed.

The first simple food-photo run exposed image/caption clearance issues. Its layout was corrected, then superseded by the user's explicit turning-circle direction. Those earlier .qa/food-photography* runs are historical and do not certify the delivered orbit.

The orbit's first pointer comparison captured an information entrance transition before it settled. The corrected harness waits for that transition and confirms fixed information bounds while actual photograph pixels change. This was a verification timing issue, not a pointer-induced layout shift. Reading-return state and failed-photo handling were also checked explicitly.

## Verification evidence

- All **32 in-process Node tests pass**. The two new orbit tests verify that each of the six dishes becomes the largest foreground plane at its own stop, and that motion stays bounded, continuous and reversible. Existing astronomical, narrative, symbol, countdown and sound checks still pass.
- Safe headless installed Chrome was used with native pointer lock and capture disabled in every context. Ritual checks cover desktop 1440 x 1000, laptop 1366 x 768, tablet 768 x 1024, phone 390 x 844, compact 320 x 568, landscape 844 x 390, short landscape 640 x 320, explicit reduced motion and no JavaScript. Each entry was traversed forward and backward, including actual wheel and keyboard reading. Menu closure, zero ritual buttons, Persian encoding and horizontal overflow were checked.
- Food checks cover all six foreground stops in both directions at 1440 x 1000, 1366 x 768, 1280 x 600, 768 x 1024, 390 x 844, 320 x 568, 844 x 390 and 640 x 320, plus reduced motion and no JavaScript. Foreground depth, image bounds, information clearance, photo/content agreement, no food buttons, reading access and resize preservation pass. No page errors or failed asset responses were recorded in the normal runs.
- The final site was also served from its actual package subpath. Desktop, phone, short landscape, reduced motion and no-JavaScript package checks pass. Reading return restores the selected dish. A later focused run verifies the default-open no-JavaScript reading and its header clearance.
- Actual wheel input advances and reverses the table. Pointer-state screenshots show changed image pixels with unchanged information bounds. An intentionally aborted Kuku Sabzi image preserves its correct text and a named fallback; selecting the next dish shows its working photograph.
- Actual screenshots and contact sheets were opened and visually reviewed. The source and packaged reports, screenshots and repeatable scripts are retained under .qa/ritual-timeline-final/, .qa/ritual-timeline-packaged/, .qa/food-orbit/, .qa/food-orbit-packaged/ and .qa/food-orbit-final/. The generated image sheet is .qa/food-generated-contact.jpg.
- An additional **2560 x 1440** package run passes every foreground stop and smoke-tests navigation through all fourteen rooms, with no horizontal overflow or page/asset errors. The final combined sheet is .qa/food-orbit-final/contact.jpg. The pointer image region changes by a mean absolute 1.8689/255 while the information bounds remain identical.
- Final integrity checks find **138 unique IDs**, resolving ARIA and local fragment references, and **86 canonical source/dependency files** matching the package byte for byte. The generated README brings the ZIP to **87 files**, approximately **108.3MB**. ZIP contents were checked against the packaged files. JavaScript parses and git diff --check passes.

## Limits

Phone and touch viewport layouts were simulated in Chrome. Physical iOS/Android scrolling, touch feel, low-power behavior and device performance remain unverified. This is not a comprehensive screen-reader or accessibility certification. Reduced motion remains an explicit user-selectable version, following the site's established preference. External fonts and resource links still depend on their providers. The food photographs are generated illustrations of the named dishes, not documentary records of a particular household.
