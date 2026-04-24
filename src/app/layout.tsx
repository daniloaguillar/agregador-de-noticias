import type { Metadata } from "next";
import { Source_Serif_4, Inter } from "next/font/google";
import "./globals.css";

const sourceSerif4 = Source_Serif_4({
  variable: "--font-source-serif",
  subsets: ["latin"],
  weight: "variable",
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Prisma — agregador verificado",
  description:
    "Notícias verificadas de fontes confiáveis com fact-checking integrado e score de credibilidade.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <head>
        <style>{`
          :root {
            --serif: ${sourceSerif4.style.fontFamily}, 'Source Serif Pro', Georgia, serif;
            --sans: ${inter.style.fontFamily}, -apple-system, BlinkMacSystemFont, Arial, sans-serif;
          }
        `}</style>
      </head>
      <body className={`${sourceSerif4.variable} ${inter.variable}`}>
        {children}
      </body>
    </html>
  );
}
