import './globals.css';

export const metadata = {
  title: 'Master RSI — Langage du Web',
  description: 'Projet Web Master RSI 2025-2026 — Université Hassan 1er',
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
