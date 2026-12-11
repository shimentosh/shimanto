import { Anek_Bangla, Hind_Siliguri } from 'next/font/google';
import type { ReactNode } from 'react';

// The Bangla ClientOS page's type: Anek Bangla for headlines, Hind Siliguri to read. Self-hosted by
// next/font. `.cos-bn` in globals.css sets them, with normal tracking and room for Bangla's
// stacked vowel signs.
const anek = Anek_Bangla({
  subsets: ['bengali', 'latin'],
  axes: ['wdth'],
  variable: '--font-anek-bangla',
  display: 'swap',
});
const hind = Hind_Siliguri({
  weight: ['400', '500', '600'],
  subsets: ['bengali', 'latin'],
  variable: '--font-hind-siliguri',
  display: 'swap',
});

export default function ClientOsBanglaLayout({ children }: { children: ReactNode }) {
  return <div className={`cos-bn ${anek.variable} ${hind.variable}`}>{children}</div>;
}
