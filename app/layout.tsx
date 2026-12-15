import type { Metadata } from "next";
import localFont from "next/font/local";
import { HapticSoundProvider } from "@/components/ui/HapticSoundProvider";
import "./globals.css";

const dmSans = localFont({
  src: "./fonts/dm-sans-var.woff2",
  variable: "--font-dmsans",
  weight: "100 1000",
  display: "swap",
});

const newsreader = localFont({
  src: [
    { path: "./fonts/newsreader-var.woff2", weight: "200 800", style: "normal" },
    { path: "./fonts/newsreader-italic-var.woff2", weight: "200 800", style: "italic" },
  ],
  variable: "--font-editorial",
  display: "swap",
});

const spaceMono = localFont({
  src: [
    { path: "./fonts/space-mono-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/space-mono-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Coron — Turn your goal into an execution plan",
    template: "%s · Coron",
  },
  description:
    "Describe what you want to achieve. Coron builds a prioritized, realistic plan with clear next actions.",
};

const themeInitScript = `
(function() {
  try {
    var saved = localStorage.getItem("coron-theme");
    var theme = saved === "light" ? "light" : "dark";
    document.documentElement.dataset.theme = theme;
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${dmSans.variable} ${newsreader.variable} ${spaceMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="flex min-h-full flex-col text-foreground selection:bg-accent/30 selection:text-foreground">
        <HapticSoundProvider />
        {children}
      </body>
    </html>
  );
}
