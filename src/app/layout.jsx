import './globals.css';
import { Inter, JetBrains_Mono } from 'next/font/google';
import { WorkspaceProvider } from '@/components/providers/WorkspaceProvider.jsx';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
});

const mono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
});

export const metadata = {
  title: 'PageProof · Verified Usage Accessibility Scanning',
  description:
    'Evidence-based Playwright & Axe accessibility audits with Stripe Verified Usage Billing.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${inter.variable} ${mono.variable}`}>
      <body suppressHydrationWarning className="font-sans">
        <WorkspaceProvider>{children}</WorkspaceProvider>
      </body>
    </html>
  );
}
