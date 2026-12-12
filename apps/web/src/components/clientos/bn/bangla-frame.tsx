import { Anek_Bangla, Galada, Hind_Siliguri } from 'next/font/google';
import type { ReactNode } from 'react';

// The Bangla ClientOS page's type, the same as the Bangla Content OS pages: Anek Bangla for
// headlines, Galada for the gradient line under a section headline, Hind Siliguri to read.
// Self-hosted by next/font. See `.cos-bn` in globals.css. A wrapper rather than a layout, since
// the Bangla page is `/clientos/bd` itself and the English page sits under it at `/en`.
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
const galada = Galada({
  weight: '400',
  subsets: ['bengali', 'latin'],
  variable: '--font-galada',
  display: 'swap',
});

export function BanglaFrame({ children }: { children: ReactNode }) {
  return (
    <div className={`cos-bn ${anek.variable} ${hind.variable} ${galada.variable}`}>{children}</div>
  );
}
