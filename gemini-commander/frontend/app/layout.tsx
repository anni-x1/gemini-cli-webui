/**
 * @file layout.tsx
 * @description Root layout for Gemini Commander Next.js app.
 * @module appLayout
 */

import './globals.css';
import { ReactNode } from 'react';

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
