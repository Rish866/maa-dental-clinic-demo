'use client';

import { useState } from 'react';
import { BookingModal } from './BookingModal';
import { Hero } from './Hero';
import { TreatmentShowcase } from './TreatmentShowcase';
import { ClinicTrust } from './ClinicTrust';
import { PrimaryCTA } from './PrimaryCTA';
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
        <ClinicTrust />
        <section className="closing">
          <div className="shell closing-inner">
            <p className="eyebrow"><span /> YOUR FIRST CONSULTATION</p>
            <h2>Let’s talk about<br /><em>your care.</em></h2>
            <PrimaryCTA onClick={() => openBooking()} />
          </div>
        </section>
      </main>
      <footer className="shell footer">
        <span>Dr. Ma Dental &amp; Polyclinic</span><span>Vashi, Navi Mumbai · Website preview</span><a href="#top">Back to top ↑</a>
      </footer>
      <aside className="quick-book desktop-book" aria-label="Quick booking">
        <PrimaryCTA onClick={() => openBooking()} />
      </aside>
      <aside className="quick-book mobile-book" aria-label="Quick contact">
        {clinic.whatsapp ? <a href={`https://wa.me/${clinic.whatsapp}`} target="_blank" rel="noreferrer">WhatsApp</a> : <button type="button" onClick={() => openBooking()}>WhatsApp</button>}
        {clinic.phone && <a href={`tel:+${clinic.phone}`}>Call</a>}
        <a href={clinic.directions} target="_blank" rel="noreferrer">Directions <span aria-hidden="true">↗</span></a>
      </aside>
      {booking && <BookingModal initialTreatment={booking.treatment} onClose={() => setBooking(null)} />}
    </>
  );
}
