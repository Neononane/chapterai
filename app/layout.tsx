import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'ChapterAI — YouTube Chapter Generator',
  description:
    'Auto-generate YouTube chapter timestamps in seconds with AI. Paste a URL, get ready-to-copy chapters. $9/month, unlimited videos.',
  keywords: 'youtube chapters, youtube timestamps, youtube chapter generator, auto chapters',
  openGraph: {
    title: 'ChapterAI — YouTube Chapter Generator',
    description: 'Stop writing chapters by hand. Paste a URL, get chapters in 15 seconds.',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="antialiased">{children}</body>
    </html>
  );
}
