import { Inter } from "next/font/google";
import "./globals.css";
import "@/components/hifi/motion/motion.css";
import { Motion } from "@/components/hifi/motion/Motion";
import { MOTION_GATE } from "@/components/hifi/motion/gate";

export { metadata } from "./metadata";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  axes: ["opsz"],
  display: "swap",
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // suppressHydrationWarning: the motion gate adds its class to <html> before React hydrates.
    <html lang="en" className={`dark ${inter.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: MOTION_GATE }} />
      </head>
      <body className="antialiased overflow-x-hidden">
        {children}
        <Motion />
      </body>
    </html>
  );
}
