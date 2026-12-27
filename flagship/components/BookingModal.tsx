'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { clinic, specialties } from '../lib/clinic';

const slots = Array.from({ length: 24 }, (_, index) => {
  const hour = 9 + Math.floor(index / 2);
  const minute = index % 2 ? '30' : '00';
  return {
    value: `${String(hour).padStart(2, '0')}:${minute}`,
    label: `${hour % 12 || 12}:${minute} ${hour < 12 ? 'AM' : 'PM'}`,
  };
});
const treatmentOptions = [...specialties.map(({ id, name }) => ({ id, name })), { id: 'other', name: 'General consultation' }];
const dayFormat = new Intl.DateTimeFormat('en-IN', { dateStyle: 'full', timeZone: 'Asia/Kolkata' });
const clinicDate = new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: '2-digit', day: '2-digit', timeZone: 'Asia/Kolkata' });

function makeMessage(name: string, treatment: string, day: string, slot: string) {
  const treatmentName = treatmentOptions.find((option) => option.id === treatment)?.name;
  const time = slots.find((option) => option.value === slot)?.label;
  return [
    'Hello Dr. Ma Dental & Polyclinic, I’d like to request a consultation in Vashi.',
    `Name: ${name}`, `Treatment: ${treatmentName}`,
    `Preferred day: ${dayFormat.format(new Date(day + 'T12:00:00+05:30'))}`,
    `Preferred time: ${time} IST`, 'Please let me know if this slot is available.',
  ].join('\n');
}

export function BookingModal({ initialTreatment, onClose }: { initialTreatment: string; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const request = useRef<AbortController | null>(null);
  const handoff = useRef<HTMLAnchorElement>(null);
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const today = clinicDate.format(new Date());
  const connected = Boolean(clinic.bookingEndpoint);
  const whatsapp = `https://wa.me/${clinic.whatsapp}?text=${encodeURIComponent(message)}`;

  useEffect(() => {
    const element = dialog.current;
    const previous = document.activeElement as HTMLElement | null;
    element?.showModal();
    return () => { request.current?.abort(); element?.close(); previous?.focus({ preventScroll: true }); };
  }, []);

  useEffect(() => { if (message) handoff.current?.focus(); }, [message]);

  function clearDraft() {
    if (message) setMessage('');
    if (status) setStatus('');
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (request.current) return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    const name = String(fields.get('name') ?? '').trim();
    const treatment = String(fields.get('treatment') ?? '');
    const day = String(fields.get('day') ?? '');
    const slot = String(fields.get('time') ?? '');
    if (!name || day < today || !slots.some((option) => option.value === slot)) {
      setStatus('Enter your name and choose a future or same-day appointment preference.');
      return;
    }
    const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    if (submitter?.value !== 'callback' || !connected) {
      setMessage(makeMessage(name, treatment, day, slot));
      setStatus('');
      return;
    }
    if (!/^\+?[0-9 ]{8,24}$/.test(String(fields.get('phone') ?? '')) || !fields.get('consent')) {
      setStatus('Enter a valid phone number and agree to be contacted before requesting a callback.');
      return;
    }
    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    setStatus('');
    try {
      const response = await fetch(clinic.bookingEndpoint, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(fields)), signal: controller.signal,
      });
      if (!response.ok) throw new Error('Request failed');
      setStatus('Callback requested. The clinic will confirm availability with you.');
    } catch {
      if (!controller.signal.aborted) setStatus('The clinic could not receive your request. Try again or call the clinic.');
    } finally {
      request.current = null;
      if (!controller.signal.aborted) setBusy(false);
    }
  }

  return <dialog className="drawer booking-drawer" ref={dialog} aria-labelledby="booking-title" onCancel={onClose} onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <div className="drawer-inner" data-lenis-prevent>
      <button className="close" type="button" aria-label="Close booking" onClick={onClose}>×</button>
      <p className="eyebrow"><span /> VASHI CONSULTATION</p>
      <h2 id="booking-title">Plan your visit.</h2>
      <p className="drawer-intro">Choose a preferred slot to include in your message. Your visit is confirmed when the clinic replies.</p>
      <form onSubmit={submit} autoComplete="off" onChange={clearDraft}>
        <fieldset className="treatment-fieldset">
          <legend>Preferred treatment</legend>
          <div className="treatment-options">
            {treatmentOptions.map(({ id, name }) => <label key={id}>
              <input type="radio" name="treatment" value={id} required defaultChecked={id === (initialTreatment || 'other')} />
              <span>{name}</span>
            </label>)}
          </div>
        </fieldset>
        <label>Patient name<input name="name" autoComplete="name" required maxLength={80} placeholder="Your name" /></label>
        <div className="form-row">
          <label>Preferred day<input type="date" name="day" min={today} required /></label>
          <label>Preferred time (IST)<select name="time" required defaultValue=""><option value="">Select a time</option>{slots.map((slot) => <option key={slot.value} value={slot.value}>{slot.label}</option>)}</select></label>
        </div>
        {connected && <>
          <label>Phone for callback<input name="phone" type="tel" minLength={8} maxLength={24} autoComplete="tel" /></label>
          <label className="consent"><input type="checkbox" name="consent" /> I agree to be contacted about a callback request.</label>
        </>}
        <div className="booking-actions">
          <button className="pill gold" type="submit" value="whatsapp" disabled={busy}>Prepare WhatsApp message <span aria-hidden="true">↗</span></button>
          {clinic.phone && <a className="pill outline" href={`tel:+${clinic.phone}`}>Call Clinic <span aria-hidden="true">↗</span></a>}
          {connected && <button className="pill outline" type="submit" value="callback" disabled={busy}>
            {busy ? 'Sending…' : 'Request a callback'}
          </button>}
        </div>
        <p className="form-status" role="status">{status}</p>
      </form>
      {message && <div className="whatsapp-handoff">
        <p>{clinic.whatsapp ? 'Review your message before opening the clinic’s WhatsApp chat.' : 'Choose your saved clinic contact in WhatsApp. This preview does not select a recipient.'}</p>
        <pre>{message}</pre>
        <a className="pill gold" href={whatsapp} ref={handoff} target="_blank" rel="noreferrer">Open WhatsApp <span aria-hidden="true">↗</span></a>
      </div>}
    </div>
  </dialog>;
}
