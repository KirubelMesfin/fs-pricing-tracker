import './globals.css';
import type { ReactNode } from 'react';

export const metadata = {
  title: 'FS Pricing Tracker',
  description: 'Internal dashboard for FS.com SKU pricing and details'
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen p-6">{children}</body>
    </html>
  );
}
