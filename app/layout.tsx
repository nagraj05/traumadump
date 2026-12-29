import { ClerkProvider } from "@clerk/nextjs";
import type { Metadata } from "next";
import { Familjen_Grotesk, Reenie_Beanie } from "next/font/google";
import { VisitCounter } from "./analytics";
import "./globals.css";
import "./clerk.css";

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
  description: "A private online diary. One page a day, encrypted before it is stored.",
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
          // The rest of their look is in clerk.css.
          appearance={{
            theme: "simple",
            variables: {
              colorPrimary: "#2135b8",
              colorPrimaryForeground: "#f4f6f9",
              colorForeground: "#17237a",
              colorBackground: "#f4f6f9",
              colorDanger: "#c9252b",
              fontFamily: "var(--font-familjen)",
              borderRadius: "0.6rem",
            },
            options: {
              privacyPageUrl: "/privacy",
              termsPageUrl: "/terms",
              // Only hides the "Development mode" label. With test keys Clerk's limits still apply.
              unsafe_disableDevelopmentModeWarnings: true,
            },
          }}
          localization={{
            signIn: {
              start: { title: "Open your diary", subtitle: "Good to have you back." },
            },
            signUp: {
              start: { title: "Start a diary", subtitle: "It takes a minute. Then the first page is yours." },
            },
          }}
        >
          {children}
        </ClerkProvider>
        <VisitCounter />
      </body>
    </html>
  );
}
