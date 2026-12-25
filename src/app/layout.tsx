import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import { PerformanceReporter } from '../components/PerformanceReporter';
import { QueryProvider } from '../components/QueryProvider';
import { ThemeProvider } from '../components/ThemeProvider';
import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Profiler — Workspace & Identity',
  description:
    'Modern workspace platform for user profiles, teams, tasks, and permissions.',
};

const THEME_INIT_SCRIPT = `(function(){try{var m=localStorage.getItem('profiler_theme')||'system';var d=m==='dark'||(m==='system'&&window.matchMedia('(prefers-color-scheme: dark)').matches);if(d)document.documentElement.classList.add('dark');}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <QueryProvider>
          <ThemeProvider>
            <PerformanceReporter />
            {children}
          </ThemeProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
