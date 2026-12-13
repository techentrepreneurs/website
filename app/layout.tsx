import type { Metadata } from "next";
import { Geist_Mono, Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  axes: ["opsz"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://techstartups.gg"),
  openGraph: {
    type: "website",
    siteName: "Tech Startups",
    images: [{ url: "/banner.png", width: 2298, height: 633 }],
  },
  twitter: { card: "summary_large_image", images: ["/banner.png"] },
  title: "Tech Startups - techstartups.gg",
  description:
    "A community for tech founders, builders, and startups to connect, share progress, and grow together.",
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`dark ${inter.variable} ${geistMono.variable}`}>
      <body
        className="antialiased overflow-x-hidden"
      >
        {children}
      </body>
    </html>
  );
}
