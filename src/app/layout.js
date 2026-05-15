import './globals.css';
import Providers from '@/components/Providers';

export const metadata = {
  title: 'ውዳሴ ማርያም — Wudase Maryam V4',
  description: 'Memorize the holy hymn of praise — one stanza at a time.',
  icons: { icon: '/favicon.ico' },
};

export default function RootLayout({ children }) {
  return (
    <html lang="am" suppressHydrationWarning>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
