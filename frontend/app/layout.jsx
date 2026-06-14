import './globals.css';
import { Playfair_Display, Cormorant_Garamond, Montserrat, Great_Vibes } from 'next/font/google';
import { AuthProvider } from '../context/AuthContext';

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
});

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  variable: '--font-cormorant',
  display: 'swap',
  weight: ['300', '400', '500', '600'],
  style: ['normal', 'italic'],
});

const montserrat = Montserrat({
  subsets: ['latin'],
  variable: '--font-montserrat',
  display: 'swap',
  weight: ['300', '400', '500', '600', '700'],
});

/* Script font — the signature Casa Angelina-style hotel name in the hero */
const greatVibes = Great_Vibes({
  subsets: ['latin'],
  variable: '--font-script',
  display: 'swap',
  weight: ['400'],
});

export const metadata = {
  title: 'Hotel Firdous — Luxury Redefined',
  description: 'Experience unparalleled luxury at Hotel Firdous, Leh, Ladakh. Premium rooms, world-class amenities, and impeccable service since 1985.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${playfair.variable} ${cormorant.variable} ${montserrat.variable} ${greatVibes.variable}`}>
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
