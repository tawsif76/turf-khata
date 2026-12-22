import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Turf Khata',
  description: 'Track who still owes for turf games',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}