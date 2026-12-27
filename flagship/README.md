# Dr. Ma Dental & Polyclinic

Clinical Sanctuary is a Next.js website preview for the Vashi practice. The sculpture and treatment diagrams are illustrative. Address and hours come from the project brief and should be confirmed by the clinic. The build contains no invented clinicians or patient reviews. The public preview is set to noindex.

## Run locally

Use Node.js 22 or later.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. For a production check, run `npm run typecheck` and `npm run build`. Serve the generated `out/` directory with a static web server. Next.js does not support running this App Router export by double-clicking index.html.

## Architecture

```text
app/
  fonts/                     Local font files and licenses
  globals.css                Tailwind entry and Clinical Sanctuary design system
  layout.tsx                  HTML shell and preview metadata
  page.tsx                    App Router entry
components/
  ClinicSite.tsx              Page layout, trust content and booking entry points
  Hero.tsx                    WebGL hero, loading state and illustrated fallback
  Scene.tsx                   R3F geometry, PBR materials, GLSL and post effects
  ScrollRig.tsx               Lenis and GSAP ScrollTrigger story progress
  TreatmentShowcase.tsx       Bento grid, magnetic accents and treatment drawers
  BookingModal.tsx            Consultation drawer and callback integration
lib/
  clinic.ts                   Clinic settings, treatments and chapter copy
next.config.ts                Static export and optional deploy subpath
.env.example                  Public configuration examples
```

The scene uses physical transmission, attenuation tint and clearcoat to approximate translucent enamel. Its GLSL background produces decorative caustic patterns. Neither represents a measured clinical simulation. The WebGL stage stops continuous rendering outside the viewport, caps pixel density and skips bloom and transmission on compact displays. Reduced motion removes the scroll pin, camera scrub, and parallax. Treatment information remains available in the grid when 3D is unavailable.

## Connect clinic assets and booking

Copy `.env.example` to `.env.local`, set the values below, and rebuild. All `NEXT_PUBLIC_*` values are exposed to the browser.

| Item | Configuration |
| --- | --- |
| Model | Add a Draco-compressed `.glb` under `public/models/` and set `NEXT_PUBLIC_IMPLANT_MODEL=models/implant.glb`. Center it at the origin, Y up, roughly 2.8 scene units tall. The custom slot changes the implant model, while the aligner and family forms remain procedural. The built-in implant crown alone supports the procedural lift animation. To independently animate GLB layers, bind the model’s named nodes inside `Model` in `Scene.tsx`. |
| Architecture or photo | Place approved images under `public/clinic/` and set `NEXT_PUBLIC_CLINIC_PHOTO=clinic/vashi.jpg`. To render an architectural GLB in the family chapter, mount the existing `Model` loader in the `Orbit` group with a second asset path. |
| Clinicians and reviews | Replace the labeled placeholders in `ClinicSite.tsx` with approved clinician names, photographs, credentials and verified, permissioned review excerpts. |
| Click-to-call and WhatsApp | Set `NEXT_PUBLIC_CLINIC_PHONE` and `NEXT_PUBLIC_CLINIC_WHATSAPP` to verified international numbers, with country code. The site creates a telephone link and a WhatsApp click-to-chat link. These require no WhatsApp API credentials. |
| Callback requests | Set `NEXT_PUBLIC_BOOKING_ENDPOINT` to the clinic’s public HTTPS endpoint. It receives JSON with `name`, `phone`, `treatment` (a treatment key), `day`, `time`, and `consent`. Return 2xx only after accepting the request. Configure CORS for your website origin, handle validation and spam prevention server-side, and review the clinic’s privacy and retention requirements before enabling it. |

For WhatsApp Business API automation, implement requests on the booking backend with server-side tokens. Never place tokens in the static site. When the callback endpoint is blank, the appointment drawer demonstrates the flow without transmitting or persisting entries.

## Deploy

For GitHub Pages project hosting, set `NEXT_PUBLIC_BASE_PATH` to the complete repository and subfolder path at build time. For the preview in this repository, use `/maa-dental-clinic-demo/flagship` and publish the contents of `out/` under `docs/flagship/`. The repository root's existing Pages configuration includes `docs/.nojekyll` so Next.js assets under `_next/` are served. To move the approved site to a domain root, clear the base path, rebuild, and publish to that domain’s root.
