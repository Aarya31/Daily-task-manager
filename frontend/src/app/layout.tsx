import type { Metadata } from 'next';
import { Outfit } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '../context/AuthContext';
import { Navigation } from '../components/Navigation';

const outfit = Outfit({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '800'],
  variable: '--font-outfit'
});

export const metadata: Metadata = {
  title: 'TaskMaster AI - Gamified Smart Productivity Dashboard',
  description: 'Level up your daily tasks, earn XP, maintain streaks, and complete epic missions with a gaming-inspired task tracking engine.',
  keywords: 'productivity tracker, gamified to-do, next.js, express, tasks, achievements, battle pass'
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${outfit.variable} dark`}>
      <head>
        <link rel="icon" href="/favicon.ico" />
      </head>
      <body className="font-sans antialiased text-slate-100 min-h-screen flex flex-col bg-background">
        <AuthProvider>
          <Navigation />
          <main className="flex-1 w-full flex flex-col">
            {children}
          </main>
        </AuthProvider>
      </body>
    </html>
  );
}
