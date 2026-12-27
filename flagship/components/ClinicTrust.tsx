'use client';

import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { clinic } from '../lib/clinic';

const zones = [
  { id: 'arrival', label: 'Arrival', description: 'A clear route from the entrance to reception.', x: 43, y: 134, width: 173, height: 134 },
  { id: 'consult', label: 'Consultation', description: 'A separate place to talk through questions and preferences.', x: 234, y: 52, width: 114, height: 110 },
  { id: 'treatment', label: 'Treatment', description: 'A calm treatment room with space around the chair.', x: 368, y: 52, width: 181, height: 216 },
] as const;

function Sanctuary() {
  const [zone, setZone] = useState(0);
  const [exploring, setExploring] = useState(false);
  const plan = useRef<SVGSVGElement>(null);
  const [lens, setLens] = useState({ x: 103, y: 195 });
  function light(event: PointerEvent<SVGSVGElement>) {
    if (event.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const bounds = plan.current?.getBoundingClientRect();
    if (!bounds) return;
    setLens({ x: (event.clientX - bounds.left) / bounds.width * 600, y: (event.clientY - bounds.top) / bounds.height * 320 });
  }
  const details = zones[zone];
  return <article className="plan-card" data-exploring={exploring}>
    <div className="plan-header">
      <div><p className="eyebrow">ARCHITECTURAL CONCEPT</p><h3>The Sanctuary.</h3></div>
      <button type="button" className="pill outline" aria-expanded={exploring} onClick={() => setExploring(!exploring)}>Explore Sanctuary <span aria-hidden="true">↗</span></button>
    </div>
    <svg ref={plan} className="blueprint" viewBox="0 0 600 320" aria-hidden="true" onPointerMove={light}>
      <defs>
        <pattern id="blueprint-grid" width="18" height="18" patternUnits="userSpaceOnUse">
          <path d="M 18 0 L 0 0 0 18" fill="none" stroke="#ac8e68" strokeOpacity=".24" strokeWidth=".6" />
        </pattern>
        <radialGradient id="blueprint-lens" gradientUnits="userSpaceOnUse" cx={lens.x} cy={lens.y} r="120">
          <stop stopColor="#eeca99" stopOpacity=".37" /><stop offset="1" stopColor="#eeca99" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x="0" y="0" width="600" height="320" fill="url(#blueprint-grid)" />
      <rect x={details.x} y={details.y} width={details.width} height={details.height} className="zone-highlight" />
      <g className="plan-walls">
        <path d="M43 268V52H549V268H43 M43 125H216V52 M216 268V194 M216 163V125 M234 52V162H278 M314 162H348V52 M368 52V191 M368 225V268 M348 52H368 M43 214H88" />
        <path d="M43 220h-15v45h15 M103 52V38H180V52 M399 52V38H516V52 M549 126h14v64h-14" opacity=".6" />
      </g>
      <g className="plan-furniture">
        <path d="M62 159H115V195H62Z M127 144H201V165H127Z M66 233H132V253H66Z M154 221H192V253H154Z M252 73H335V87H252Z M301 105h26v26h-26z" />
        <circle cx="269" cy="112" r="15" /><circle cx="201" cy="202" r="10" />
        <path d="M426 102 Q444 87 467 103 L491 163 Q495 180 482 186 L440 194 Q424 190 420 167Z M447 191L441 215H492L480 189 M408 128H390V99H406 M529 93V217H511" />
        <circle cx="504" cy="124" r="12" />
      </g>
      <rect x="0" y="0" width="600" height="320" className="plan-lens" fill="url(#blueprint-lens)" />
      <g className="plan-caption"><text x="48" y="294">ARRIVAL</text><text x="232" y="294">CONSULTATION</text><text x="370" y="294">TREATMENT</text></g>
    </svg>
    <p className="plan-note">Illustrative concept. The drawing does not show the actual clinic floor plan.</p>
    {exploring && <div className="plan-detail">
      <div className="plan-options" role="group" aria-label="Explore conceptual spaces">
        {zones.map((item, index) => <button key={item.id} type="button" aria-pressed={zone === index} onClick={() => setZone(index)}>{item.label}</button>)}
      </div>
      <p aria-live="polite">{details.description}</p>
    </div>}
  </article>;
}

const experiences = [
  { number: '01', title: 'Visiting as a senior', text: 'Look for experiences around appointment pace, communication and mobility at the clinic.' },
  { number: '02', title: 'Implant recovery', text: 'Read how patients describe their own follow-up and recovery. Ask the clinician what to expect in your case.' },
  { number: '03', title: 'The Vashi visit', text: 'Explore patient perspectives on finding the practice, the waiting area and the clinic atmosphere.' },
] as const;

function ReviewGuide() {
  const rail = useRef<HTMLDivElement>(null);
  function step(direction: number) {
    const element = rail.current;
    if (!element) return;
    const card = element.firstElementChild?.getBoundingClientRect().width ?? 260;
    element.scrollBy({ left: direction * (card + 10), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }
  return <div className="review-guide">
    <header><div><p className="eyebrow">PATIENT EXPERIENCES</p><h3>What matters on a visit.</h3></div>
      <div className="review-controls" aria-label="Scroll patient experience topics"><button type="button" aria-label="Previous topic" onClick={() => step(-1)}>←</button><button type="button" aria-label="Next topic" onClick={() => step(1)}>→</button></div>
    </header>
    <div className="review-rail" ref={rail} tabIndex={0} aria-label="Topics to explore in patient reviews">
      {experiences.map((item) => <article key={item.number}><span>{item.number}</span><h4>{item.title}</h4><p>{item.text}</p></article>)}
    </div>
    <a className="trust-link" href={clinic.reviews} target="_blank" rel="noreferrer">Read Google Reviews <span aria-hidden="true">↗</span></a>
  </div>;
}

function ClinicalBoard({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    const previous = document.activeElement as HTMLElement | null;
    dialog?.showModal();
    return () => { dialog?.close(); previous?.focus({ preventScroll: true }); };
  }, []);
  return <dialog className="drawer" ref={ref} aria-labelledby="clinical-board-title" onCancel={onClose} onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <div className="drawer-inner" data-lenis-prevent>
      <button type="button" className="close" aria-label="Close clinical board" onClick={onClose}>×</button>
      <p className="eyebrow"><span /> YOUR CLINICAL TEAM</p>
      <h2 id="clinical-board-title">Clinical board.</h2>
      <p className="drawer-intro">Ask the clinic who will lead your treatment and which registration and qualifications apply to their role.</p>
      <dl className="board-topics">
        <div><dt>Qualifications &amp; registration</dt><dd>Confirm the treating clinician’s name, degree and professional registration.</dd></div>
        <div><dt>Implant &amp; restorative care</dt><dd>Ask who plans the case, who performs each stage and who follows up.</dd></div>
        <div><dt>Aesthetic &amp; polyclinic care</dt><dd>Ask which clinician sees your specific concern and what to bring to the visit.</dd></div>
      </dl>
      {clinic.phone && <a className="pill gold" href={`tel:+${clinic.phone}`}>Call the clinic <span aria-hidden="true">↗</span></a>}
    </div>
  </dialog>;
}

export function ClinicTrust() {
  const [board, setBoard] = useState(false);
  return <section className="trust trust-upgrade" id="experience" aria-labelledby="experience-title">
    <div className="shell trust-inner">
      <div className="trust-heading"><p className="eyebrow"><span /> THE VASHI CLINIC</p><h2 id="experience-title">Care, close<br /> <em>to home.</em></h2></div>
      <div className="location-panel">
        <p className="eyebrow"><span /> LOCATION &amp; APPOINTMENTS</p>
        <h3>Sector 9, Vashi.</h3>
        <address>{clinic.address}</address>
        <p className="hours"><time dateTime="09:00">9:00 AM</time> – <time dateTime="21:00">9:00 PM</time><small>Confirm your preferred slot with the clinic.</small></p>
        <a className="pill dark-pill" target="_blank" rel="noreferrer" href={clinic.directions}>Get directions <span aria-hidden="true">↗</span></a>
      </div>
      <Sanctuary />
      <article className="clinician-card">
        <p className="eyebrow">MEET YOUR CARE TEAM</p>
        <h3>Lead clinician<br /><em>spotlight.</em></h3>
        <p>Know who will oversee your care and what to ask before your first appointment.</p>
        <div className="clinical-tags"><span>Qualifications</span><span>Implant care</span><span>Aesthetic care</span></div>
        <button type="button" className="pill dark-pill" onClick={() => setBoard(true)}>View Full Clinical Board <span aria-hidden="true">↗</span></button>
      </article>
      <ReviewGuide />
    </div>
    {board && <ClinicalBoard onClose={() => setBoard(false)} />}
  </section>;
}
