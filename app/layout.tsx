import type { Metadata } from 'next';
import { Geist_Mono } from 'next/font/google';
import Link from 'next/link';
import './globals.css';

const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono' });

export const metadata: Metadata = {
  title: 'Bigsnore',
  description: 'AI Infrastructure Investor Dashboard',
};

const navItems = [
  { href: '/', label: 'Dashboard' },
  { href: '/news', label: 'News Feed' },
  { href: '/thesis', label: 'Thesis Health' },
  { href: '/allocation', label: 'Monthly Allocation' },
  { href: '/pnl', label: 'P&L' },
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className={`${geistMono.variable} font-mono bg-zinc-950 text-zinc-100 min-h-screen`}>
        <div className="flex min-h-screen">
          <aside className="w-52 shrink-0 border-r border-zinc-800 p-4 flex flex-col gap-1">
            <div className="mb-6">
              <span className="text-xs uppercase tracking-widest text-zinc-500">Bigsnore</span>
            </div>
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="block px-3 py-2 rounded text-sm text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </aside>
          <main className="flex-1 p-8 overflow-auto">{children}</main>
        </div>
      </body>
    </html>
  );
}
