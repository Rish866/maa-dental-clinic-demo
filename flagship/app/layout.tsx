import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Dr. Ma Dental & Polyclinic | Vashi, Navi Mumbai',
  description: 'Explore dental implants, aligners, braces, family dentistry and skin consultations at Dr. Ma Dental & Polyclinic in Vashi.',
  robots: { index: false, follow: false },
  openGraph: {
    title: 'Dr. Ma Dental & Polyclinic',
    description: 'Precision dentistry, crafted for calm. Explore the Vashi clinic website preview.',
    type: 'website',
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" suppressHydrationWarning><body>{children}</body></html>;
}
