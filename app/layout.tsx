import type { Metadata } from "next";
import { DM_Sans, Newsreader, Space_Mono } from "next/font/google";
import { HapticSoundProvider } from "@/components/ui/HapticSoundProvider";
import "./globals.css";

const dmSans = DM_Sans({
  variable: "--font-dmsans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const newsreader = Newsreader({
  variable: "--font-editorial",
  subsets: ["latin"],
  style: ["normal", "italic"],
  weight: ["400", "500", "600"],
});

const spaceMono = Space_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "700"],
});

export const metadata: Metadata = {
  title: {
    default: "Coron — Turn your goal into an execution plan",
    template: "%s · Coron",
  },
  description:
    "Describe what you want to achieve. Coron builds a prioritized, realistic plan with clear next actions.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${dmSans.variable} ${newsreader.variable} ${spaceMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-[#0a0a0c] text-[#f4f3ee] selection:bg-[#d4a853]/30 selection:text-[#f4f3ee]">
        <HapticSoundProvider />
        {children}
      </body>
    </html>
  );
}
