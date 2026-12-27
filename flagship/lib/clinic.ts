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
  phone: internationalNumber(process.env.NEXT_PUBLIC_CLINIC_PHONE ?? '912227880690'),
  whatsapp: internationalNumber(process.env.NEXT_PUBLIC_CLINIC_WHATSAPP),
  bookingEndpoint: process.env.NEXT_PUBLIC_BOOKING_ENDPOINT || '',
  model: publicAsset(process.env.NEXT_PUBLIC_IMPLANT_MODEL ?? ''),
  directions: 'https://www.google.com/maps/dir/?api=1&destination=Block+F-2+%26+A-1%2C+Sector+9%2C+Juhu+Nagar%2C+Vashi%2C+Navi+Mumbai+400703',
  reviews: 'https://www.google.com/maps/search/?api=1&query=Dr.+Ma+Dental+%26+Polyclinic%2C+Opp.+Motimala+Jewellery%2C+Sector+9%2C+Vashi%2C+Navi+Mumbai',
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
  { title: 'Preserve what\nyou can.', category: 'ROOT CANAL & RESTORATION', text: 'See how the outer restoration and inner structure fit together. Ask what can be preserved and which restorative choices suit your tooth.', treatment: 'restoration' },
  { title: 'Care that grows\nwith your family.', category: 'PEDIATRIC & SENIOR CARE', text: 'From a child’s first appointment to senior dental care. Tell the team what helps each family member feel comfortable at their visit.', treatment: 'family' },
  { title: 'Care, in\nconsidered layers.', category: 'SKIN & POLYCLINIC', text: 'Discuss your skin and aesthetic concerns with the clinic and ask which consultations are available at the Vashi practice.', treatment: 'skin' },
] as const;

// Each entry starts the chapter and ends the previous sculpture transition.
export const chapterStarts = [0.14, 0.32, 0.5, 0.68, 0.86] as const;

export const treatmentVisits = {
  implants: { steps: ['Assess the missing tooth and discuss suitability', 'Review the implant and crown plan', 'Discuss staging, recovery and follow-up'], comfort: 'Ask about anaesthesia, mobility needs, and who to contact after the visit.', duration: 'The clinic confirms the expected visit length and treatment schedule after assessment.', source: 'https://www.mouthhealthy.org/all-topics-a-z/implants/' },
  aligners: { steps: ['Discuss bite and alignment goals', 'Compare braces and clear aligners', 'Review follow-up and retention'], comfort: 'Tell the team about any sensitivities and ask what to expect at fitting.', duration: 'The consultation and full treatment timeline depend on your bite and the option selected.' },
  restoration: { steps: ['Examine the tooth and review imaging if needed', 'Discuss treatment of the inner tooth and restoration options', 'Plan follow-up and the final restoration'], comfort: 'Tell the dentist about pain or anxiety so you can discuss anaesthesia and breaks before treatment.', duration: 'The dentist confirms the number and length of visits after examining the tooth.', source: 'https://www.mouthhealthy.org/all-topics-a-z/root-canals/' },
  family: { steps: ['Share age, visit goals, and any access needs', 'Review concerns together', 'Agree on next steps and follow-up'], comfort: 'Ask about a slower pace, a support person, or a pause signal.', duration: 'Ask for a visit length appropriate to your child or older family member.' },
  skin: { steps: ['Explain what prompted the consultation', 'Discuss your routine and relevant history', 'Review available options and next steps'], comfort: 'Bring your questions and ask what any proposed evaluation or treatment involves.', duration: 'Confirm the appointment length and the availability of the relevant clinician with the clinic.' },
} as const;
