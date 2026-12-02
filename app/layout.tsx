import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Animals & Plant’s Function and Its Importance to Humans | 3D School Stage Zigzag Chart',
  description:
    'Interactive 3D Zigzag Accordion Chart displayed on a school auditorium stage covering Plants Function, Caring for Plants, Animals Function, and Caring for Animals.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col font-sans bg-slate-950 text-slate-100">
        {children}
      </body>
    </html>
  );
}
