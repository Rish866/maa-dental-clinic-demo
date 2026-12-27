'use client';

import { useState } from 'react';
import { BookingModal } from './BookingModal';
import { Hero } from './Hero';
import { TreatmentShowcase } from './TreatmentShowcase';
import { clinic } from '../lib/clinic';

export default function ClinicSite() {
  const [booking, setBooking] = useState<{ treatment: string } | null>(null);
  const openBooking = (treatment = '') => setBooking({ treatment });

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="site-header" id="top">
        <div className="shell header-inner">
          <a href="#top" className="brand" aria-label="Dr. Ma Dental & Polyclinic home"><span className="monogram">M<span>.</span></span><span>Dr. Ma <small>DENTAL &amp; POLYCLINIC</small></span></a>
          <nav aria-label="Main navigation">
            <a href="#treatments">Treatments</a><a href="#experience">The clinic</a>
          </nav>
          <button className="pill outline" type="button" onClick={() => openBooking()}>Book <span aria-hidden="true">↗</span></button>
        </div>
      </header>
      <main id="main">
        <Hero onBook={openBooking} />
        <TreatmentShowcase onBook={openBooking} />
        <section className="trust" id="experience" aria-labelledby="experience-title">
          <div className="shell trust-inner">
            <div className="trust-heading"><p className="eyebrow"><span /> THE VASHI CLINIC</p><h2 id="experience-title">Care, close<br /> <em>to home.</em></h2></div>
            <div className="location-panel">
              <p className="eyebrow"><span /> LOCATION &amp; APPOINTMENTS</p>
              <h3>Sector 9, Vashi.</h3>
              <address>{clinic.address}</address>
              <p className="hours"><time dateTime="09:00">9:00 AM</time> – <time dateTime="21:00">9:00 PM</time><small>Confirm your preferred slot with the clinic.</small></p>
              <a className="pill dark-pill" target="_blank" rel="noreferrer" href={clinic.directions}>Get directions <span aria-hidden="true">↗</span></a>
            </div>
            <div className="clinic-assets">
              {clinic.photo ? <div className="clinic-photo" role="img" aria-label="Dr. Ma Dental & Polyclinic" style={{ backgroundImage: `url("${clinic.photo}")` }} /> : <div className="asset-slot"><span>CLINIC PHOTOGRAPHY</span><p>Space for approved photographs of the Vashi practice.</p></div>}
              <div className="asset-slot"><span>YOUR CLINICAL TEAM</span><p>Clinician profiles and credentials to be supplied by the practice.</p></div>
              <div className="asset-slot"><span>PATIENT EXPERIENCES</span><p>Space for verified patient reviews, shared with permission.</p></div>
            </div>
          </div>
        </section>
        <section className="closing">
          <div className="shell closing-inner">
            <p className="eyebrow"><span /> YOUR FIRST CONSULTATION</p>
            <h2>Let’s talk about<br /><em>your care.</em></h2>
            <button type="button" className="pill gold" onClick={() => openBooking()}>Book a Consultation <span aria-hidden="true">↗</span></button>
          </div>
        </section>
      </main>
      <footer className="shell footer">
        <span>Dr. Ma Dental &amp; Polyclinic</span><span>Website preview · Vashi, Navi Mumbai</span><a href="#top">Back to top ↑</a>
      </footer>
      <aside className="quick-book" aria-label="Quick booking">
        {clinic.phone && <a href={`tel:+${clinic.phone}`}>Call</a>}
        {clinic.whatsapp && <a href={`https://wa.me/${clinic.whatsapp}`} target="_blank" rel="noreferrer">WhatsApp</a>}
        <button className="pill gold" type="button" onClick={() => openBooking()}>Book a Consultation <span aria-hidden="true">↗</span></button>
      </aside>
      {booking && <BookingModal initialTreatment={booking.treatment} onClose={() => setBooking(null)} />}
    </>
  );
}
