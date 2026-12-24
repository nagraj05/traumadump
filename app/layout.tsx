import { ClerkProvider } from "@clerk/nextjs";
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
      // The diary sets its theme here before React loads.
      suppressHydrationWarning
      className={`${familjen.variable} ${reenie.variable} antialiased`}
    >
      <body className="font-sans">
        <ClerkProvider
          appearance={{
            variables: {
              colorPrimary: "#2135b8",
              colorForeground: "#17237a",
              fontFamily: "var(--font-familjen)",
              borderRadius: "0.25rem",
            },
          }}
        >
          {children}
        </ClerkProvider>
      </body>
    </html>
  );
}
