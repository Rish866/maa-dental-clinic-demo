const base = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

export function publicAsset(path: string) {
  return path ? `${base}/${path.replace(/^\/+/, '')}` : '';
}

function internationalNumber(value?: string) {
  const number = value?.replace(/\D/g, '') ?? '';
  return /^[1-9]\d{7,14}$/.test(number) ? number : '';
}

export const clinic = {
  name: 'Dr. Ma Dental & Polyclinic',
  address: 'Block F-2 & A-1, 1st Floor, Sector 9, Juhu Nagar (Opp. Motimala Jewellery), Vashi, Navi Mumbai 400703',
  hours: '9:00 AM – 9:00 PM',
  phone: internationalNumber(process.env.NEXT_PUBLIC_CLINIC_PHONE),
  whatsapp: internationalNumber(process.env.NEXT_PUBLIC_CLINIC_WHATSAPP),
  bookingEndpoint: process.env.NEXT_PUBLIC_BOOKING_ENDPOINT || '',
  model: publicAsset(process.env.NEXT_PUBLIC_IMPLANT_MODEL ?? ''),
  photo: publicAsset(process.env.NEXT_PUBLIC_CLINIC_PHOTO ?? ''),
  directions: 'https://www.google.com/maps/dir/?api=1&destination=Block+F-2+%26+A-1%2C+Sector+9%2C+Juhu+Nagar%2C+Vashi%2C+Navi+Mumbai+400703',
};

export const specialties = [
  { id: 'implants', name: 'Dental implants', category: 'TOOTH REPLACEMENT', intro: 'A considered approach to replacing missing teeth.', detail: 'Discuss whether implants are suitable for you, what the procedure involves, and what to expect during recovery. Your consultation can cover comfort and anaesthesia options.', visual: 'implant' },
  { id: 'aligners', name: 'Aligners & braces', category: 'ORTHODONTICS', intro: 'A straighter smile begins with a plan that fits you.', detail: 'Compare clear aligners and braces based on your bite, goals, lifestyle, and the time you can commit to care.', visual: 'aligner' },
  { id: 'restoration', name: 'Root canal & restoration', category: 'RESTORATIVE DENTISTRY', intro: 'A plan for a tooth you want to keep.', detail: 'Ask about assessment for tooth pain, root canal treatment, crowns, and other restorative options.', visual: 'restoration' },
  { id: 'family', name: 'Pediatric & senior care', category: 'FAMILY DENTISTRY', intro: 'Care shaped around each stage of life.', detail: 'Talk through your child’s first visit or make a plan for an older family member. Let the clinic know about access, comfort, or mobility needs when arranging your visit.', visual: 'family' },
  { id: 'skin', name: 'Skin & polyclinic', category: 'INTEGRATED CARE', intro: 'Space to discuss skin and aesthetic concerns.', detail: 'Ask which skin and aesthetic consultations are available and what information to bring to your first visit.', visual: 'skin' },
] as const;

export const chapters = [
  { title: 'An implant,\nlayer by layer.', category: 'DENTAL IMPLANTS', text: 'Explore how the ceramic crown meets its titanium foundation. In consultation, ask about suitability, pain management and recovery.', treatment: 'implants' },
  { title: 'Alignment,\nin clear focus.', category: 'ALIGNERS & BRACES', text: 'See the clear shell lift away from the dental arch. Talk through aligners and braces to find a treatment plan that fits your life.', treatment: 'aligners' },
  { title: 'Care that grows\nwith your family.', category: 'FAMILY & POLYCLINIC', text: 'From a child’s first appointment to senior dental care, with skin and aesthetic consultations at the same Vashi address.', treatment: 'family' },
] as const;
