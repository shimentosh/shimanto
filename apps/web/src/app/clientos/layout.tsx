import type { ReactNode } from 'react';

// The ClientOS pages: the same standalone, always-dark frame and type as the English Content OS
// pages (Instrument Sans headlines, fonts loaded in app/layout.tsx). See `.cos-en` in globals.css.
export default function ClientOsLayout({ children }: { children: ReactNode }) {
  return <div className="cos-en">{children}</div>;
}
