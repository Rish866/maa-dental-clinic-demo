'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { clinic, specialties } from '../lib/clinic';

export function BookingModal({ initialTreatment, onClose }: { initialTreatment: string; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const request = useRef<AbortController | null>(null);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const connected = Boolean(clinic.bookingEndpoint);

  useEffect(() => {
    const element = dialog.current;
    const previous = document.activeElement as HTMLElement | null;
    element?.showModal();
    return () => {
      request.current?.abort();
      element?.close();
      previous?.focus({ preventScroll: true });
    };
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (request.current) return;
    const form = event.currentTarget;
    const fields = Object.fromEntries(new FormData(form));
    if (!connected) {
      setStatus('Callback preview complete. Your details were not sent or saved.');
      form.reset();
      return;
    }
    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    setStatus('');
    try {
      const response = await fetch(clinic.bookingEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(fields),
        signal: controller.signal,
      });
      if (!response.ok) throw new Error('Request failed');
      setStatus('Callback requested. The clinic will confirm availability with you.');
      form.reset();
    } catch {
      if (!controller.signal.aborted) setStatus('The clinic could not receive your request. Try again, or use another contact option above.');
    } finally {
      request.current = null;
      if (!controller.signal.aborted) setBusy(false);
    }
  }

  return (
    <dialog className="drawer booking-drawer" ref={dialog} aria-labelledby="booking-title" onCancel={onClose} onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div className="drawer-inner" data-lenis-prevent>
        <button className="close" type="button" aria-label="Close booking" onClick={onClose}>×</button>
        <p className="eyebrow"><span /> CONSULTATION</p>
        <h2 id="booking-title">Plan your visit.</h2>
        <p className="drawer-intro">{connected ? 'Tell the clinic when you’d like a callback.' : 'Try the callback planner with sample details. Online callback delivery is not connected in this preview.'}</p>
        {(clinic.phone || clinic.whatsapp) && <div className="contact-actions">
          {clinic.phone && <a className="pill outline" href={`tel:+${clinic.phone}`}>Call the clinic <span aria-hidden="true">↗</span></a>}
          {clinic.whatsapp && <a className="pill outline" href={`https://wa.me/${clinic.whatsapp}?text=${encodeURIComponent('Hello, I would like to book a consultation.')}`} target="_blank" rel="noreferrer">WhatsApp <span aria-hidden="true">↗</span></a>}
        </div>}
        <form onSubmit={submit} autoComplete={connected ? 'on' : 'off'} onChange={() => { if (status) setStatus(''); }}>
          <label>Name<input name="name" required maxLength={80} autoComplete={connected ? 'name' : 'off'} placeholder={connected ? 'Your name' : 'e.g. Asha'} /></label>
          <label>Phone or WhatsApp<input name="phone" type="tel" inputMode="tel" required minLength={8} maxLength={24} pattern="[+0-9 ]{8,24}" autoComplete={connected ? 'tel' : 'off'} placeholder={connected ? '+91' : '0000000000 (sample)'} /></label>
          <label>Preferred treatment<select name="treatment" defaultValue={initialTreatment} required><option value="">Choose a treatment</option>{specialties.map((entry) => <option key={entry.id} value={entry.id}>{entry.name}</option>)}<option value="other">General consultation</option></select></label>
          <div className="form-row">
            <label>Preferred day<input type="date" name="day" required /></label>
            <label>Preferred time<select name="time" required defaultValue=""><option value="">Choose a time</option><option>9 AM – 12 PM</option><option>12 PM – 4 PM</option><option>4 PM – 9 PM</option></select></label>
          </div>
          {connected && <label className="consent"><input type="checkbox" name="consent" required /> I agree to be contacted about this request.</label>}
          <button className="pill gold" type="submit" disabled={busy}>{busy ? 'Sending…' : connected ? 'Request a callback' : 'Preview callback request'} <span aria-hidden="true">↗</span></button>
          <p className="form-status" role="status">{status}</p>
        </form>
      </div>
    </dialog>
  );
}
