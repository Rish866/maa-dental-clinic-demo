# Dr. Ma Dental & Polyclinic

Clinical Sanctuary is a Next.js website preview for the Vashi practice. The sculpture and floor plan are illustrative concepts. Address and appointment hours come from the project brief and should be confirmed by the clinic. The public preview is set to noindex.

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
  ClinicSite.tsx              Page layout and booking entry points
  ClinicTrust.tsx             Interactive SVG, clinical board and review guide
  PrimaryCTA.tsx              Magnetic button interaction
  Hero.tsx                    WebGL hero, loading state and illustrated fallback
  Scene.tsx                   R3F geometry, PBR materials, GLSL and post effects
  ScrollRig.tsx               Lenis and GSAP ScrollTrigger story progress
  TreatmentShowcase.tsx       Bento grid, magnetic accents and treatment drawers
  BookingModal.tsx            Slot picker, WhatsApp handoff and optional callback
lib/
  clinic.ts                   Clinic settings, treatments and chapter copy
next.config.ts                Static export and optional deploy subpath
.env.example                  Public configuration examples
```

The five scroll chapters share a WebGL stage. The scene uses physical transmission, attenuation tint and clearcoat to approximate translucent enamel. Its GLSL background produces decorative caustic patterns. The WebGL stage stops continuous rendering outside the viewport, caps pixel density and skips bloom and transmission on compact displays. Reduced motion removes the scroll pin, camera scrub, and parallax. Treatment information remains available in the grid when 3D is unavailable. Actual frame rates depend on the device.

## Connect clinic assets and booking

Copy `.env.example` to `.env.local`, set the values below, and rebuild. All `NEXT_PUBLIC_*` values are exposed to the browser.

| Item | Configuration |
| --- | --- |
| Model | Add a Draco-compressed `.glb` under `public/models/` and set `NEXT_PUBLIC_IMPLANT_MODEL=models/implant.glb`. Center it at the origin, Y up, roughly 2.8 scene units tall. The custom slot changes the implant model, while the aligner and family forms remain procedural. The built-in implant crown alone supports the procedural lift animation. To independently animate GLB layers, bind the model’s named nodes inside `Model` in `Scene.tsx`. |
| Architecture | The labeled concept plan and interactive zones live in `ClinicTrust.tsx`. Replace the drawing only with a clinic-approved plan if you intend to present it as the actual layout. |
| Clinicians and reviews | `ClinicTrust.tsx` provides a clinical board for questions and three review topics. Replace these with clinician names, credentials and patient comments only once verified and approved by the practice. The review link opens a Google Maps search for the exact Vashi location. |
| Click-to-call and WhatsApp | The preview uses the publicly listed landline from [Justdial](https://wap.justdial.com/Mumbai/Dr-Ma-Dental-Polyclinic-Near-Sector-9-Opposite-Motimala-Jewellery-Vashi/022P122396_BZDET). Confirm it directly with the clinic and override it through `NEXT_PUBLIC_CLINIC_PHONE` if required. Set `NEXT_PUBLIC_CLINIC_WHATSAPP` to the clinic-approved international WhatsApp number to select it automatically. When that number is blank the patient explicitly selects their saved contact on WhatsApp. |
| Callback requests | Set `NEXT_PUBLIC_BOOKING_ENDPOINT` to the clinic’s public HTTPS endpoint. It receives JSON with `name`, `phone`, `treatment` (a treatment key), `day`, `time`, and `consent`. Return 2xx only after accepting the request. Configure CORS for your website origin, handle validation and spam prevention server-side, and review the clinic’s privacy and retention requirements before enabling it. |

For WhatsApp Business API automation, implement requests on the booking backend with server-side tokens. Never place tokens in the static site. The browser prepares the WhatsApp message locally. Opening WhatsApp shares the draft with that service and the patient chooses whether to send it. The website does not confirm appointments or store drafts. When the callback endpoint is blank, the optional callback submission is hidden.

## Deploy

For GitHub Pages project hosting, set `NEXT_PUBLIC_BASE_PATH` to the complete repository and subfolder path at build time. For the preview in this repository, use `/maa-dental-clinic-demo/flagship` and publish the contents of `out/` under `docs/flagship/`. The repository root's existing Pages configuration includes `docs/.nojekyll` so Next.js assets under `_next/` are served. To move the approved site to a domain root, clear the base path, rebuild, and publish to that domain’s root.
