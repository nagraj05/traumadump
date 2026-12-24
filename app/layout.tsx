import type { Metadata } from "next";
import { Familjen_Grotesk, Reenie_Beanie } from "next/font/google";
import "./globals.css";

const familjen = Familjen_Grotesk({
  variable: "--font-familjen",
  subsets: ["latin"],
});

const reenie = Reenie_Beanie({
  variable: "--font-reenie",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  title: "traumadump",
  description: "A diary with one reader.",
  // Personal site: ask search engines to leave it alone.
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${familjen.variable} ${reenie.variable} antialiased`}
    >
      <body className="font-sans">{children}</body>
    </html>
  );
}
