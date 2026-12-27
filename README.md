# Maa Dental Clinic · Three.js concept

[Open the live preview](https://rish866.github.io/maa-dental-clinic-demo/)

## Dr. Ma flagship

[Open the Clinical Sanctuary flagship preview](https://rish866.github.io/maa-dental-clinic-demo/flagship/). The separate Next.js source, setup guide, and clinic integration instructions are in [flagship/](flagship/README.md).

This client preview uses sample services and generated concept imagery. The appointment planner keeps all input in the browser and does not send or store appointment requests. Replace the sample content and connect a clinic-approved booking system before using it as an official clinic website.

## Run and publish

```sh
npm ci
npm run build
```

Open `dist/index.html` in a modern browser. The build embeds fonts, images, and the Three.js bundle, so it can also be opened offline. GitHub Pages publishes the checked-in `docs/index.html` from `main`. To publish changes, run `npm run build -- docs/index.html` and commit the result alongside the source.

`npm test` smoke-tests the built site in Chromium. Set `DENTAL_BROWSER` to your Chromium executable if Chrome is installed in a different location. To check the live deployment, pass its URL after `npm test --`.

## How the site works

- **`index.html`** holds the page content, treatment disclosures, and appointment fields.
- **`styles.css`** defines the mint and ivory design system, typography, and mobile layouts.
- **`main.js`** samples a shape made of blended ovals and builds an original Three.js tooth mesh with Marching Cubes. The enamel gets its highlights from a generated studio environment and directional lights. Buttons select preset front, side, or top views, and pointer or keyboard input rotates the mesh. Preset transitions respect the reduced-motion preference.
- **`build.mjs`** bundles the scripts and embeds the production assets and third-party license notices.

## Image generation

The built-in image generator created two fictional editorial visuals. They do not depict the actual clinic or its patients.

- **`assets/editorial-portrait.jpg`** — Premium dental brand editorial photograph. Landscape 3:2 that can crop square. Close natural portrait of a South Asian woman in her early thirties with dark hair loosely tied back, warm near-profile spontaneous smile looking toward soft daylight just outside frame, off-white linen shirt. Muted pale sage plaster background, gentle shadows, real skin texture, sophisticated restrained magazine photography and ivory-mint color grading. Center the face for cropping. No text, logos, or watermark.
- **`assets/studio-concept.jpg`** — Website editorial photo, landscape 3:2. Architectural Digest style interior photograph of a sophisticated contemporary Indian dental studio concept, quiet oak cabinetry and pale ivory travertine, soft sage dental chair and tasteful clinical equipment, large arched window with gently patterned sunlight falling from the left, modern and welcoming. A few olive branches and natural cotton. Mint green and warm ivory, photojournalistic real material textures, beautifully graded but believable. Main treatment chair fully visible just right of center. No people, signage, text, logos, or watermark.
