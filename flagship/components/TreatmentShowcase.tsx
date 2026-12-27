'use client';

import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { specialties, treatmentVisits } from '../lib/clinic';
import { PrimaryCTA } from './PrimaryCTA';

type Specialty = typeof specialties[number];

function SpecialtyDrawer({ selection, close, book }: { selection: Specialty; close: () => void; book: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const visit = treatmentVisits[selection.id];
  useEffect(() => {
    const dialog = ref.current;
    const previous = document.activeElement as HTMLElement | null;
    dialog?.showModal();
    return () => { dialog?.close(); previous?.focus({ preventScroll: true }); };
  }, []);
  return <dialog ref={ref} className="drawer" aria-labelledby="detail-title" onCancel={close} onClick={(event) => { if (event.target === event.currentTarget) close(); }}>
    <div className="drawer-inner" data-lenis-prevent>
      <button className="close" type="button" aria-label="Close treatment details" onClick={close}>×</button>
      <p className="eyebrow"><span /> {selection.category}</p>
      <h2 id="detail-title">{selection.name}</h2>
      <p className="drawer-intro">{selection.detail}</p>
      <section className="drawer-section"><h3>What happens</h3><ol>{visit.steps.map((step) => <li key={step}>{step}</li>)}</ol></section>
      <section className="drawer-section"><h3>Comfort &amp; pacing</h3><p>{visit.comfort}</p></section>
      <section className="drawer-section"><h3>How much time to allow</h3><p>{visit.duration}</p></section>
      {'source' in visit && <a className="drawer-source" href={visit.source} target="_blank" rel="noreferrer">Patient guide from the American Dental Association ↗</a>}
      <PrimaryCTA onClick={book}>Book This Treatment</PrimaryCTA>
    </div>
  </dialog>;
}

function magnet(event: PointerEvent<HTMLButtonElement>) {
  if (event.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const box = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty('--mag-x', `${((event.clientX - box.x) / box.width - 0.5) * 13}px`);
  event.currentTarget.style.setProperty('--mag-y', `${((event.clientY - box.y) / box.height - 0.5) * 13}px`);
  event.currentTarget.style.setProperty('--glow-x', `${(event.clientX - box.x) / box.width * 100}%`);
  event.currentTarget.style.setProperty('--glow-y', `${(event.clientY - box.y) / box.height * 100}%`);
}

export function TreatmentShowcase({ onBook }: { onBook: (id?: string) => void }) {
  const [selection, setSelection] = useState<Specialty | null>(null);
  return <section id="treatments" className="shell specialties">
    <div className="section-heading">
      <div><p className="eyebrow"><span /> CLINICAL SPECIALTIES</p><h2>Care with <em>purpose.</em></h2></div>
      <p>Explore a specialty before you book your consultation.</p>
    </div>
    <div className="bento">
      {specialties.map((item) => <button type="button" key={item.id} className={`specialty-card ${item.visual}`}
        onClick={() => setSelection(item)} onPointerMove={magnet}
        onPointerLeave={(event) => { event.currentTarget.style.removeProperty('--mag-x'); event.currentTarget.style.removeProperty('--mag-y'); }}>
        <span className="card-art" aria-hidden="true"><i /><i /><i /></span>
        <span className="card-category">{item.category}</span>
        <span className="card-copy"><strong>{item.name}</strong><span>{item.intro}</span></span>
        <span className="card-arrow" aria-hidden="true">↗</span>
      </button>)}
    </div>
    {selection && <SpecialtyDrawer selection={selection} close={() => setSelection(null)} book={() => {
      const treatment = selection.id;
      setSelection(null);
      onBook(treatment);
    }} />}
  </section>;
}
