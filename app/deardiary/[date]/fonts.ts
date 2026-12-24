import { Caveat, Newsreader, Special_Elite } from "next/font/google";

const caveat = Caveat({ variable: "--font-caveat", subsets: ["latin"], preload: false });
const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  preload: false,
});
const elite = Special_Elite({
  variable: "--font-elite",
  subsets: ["latin"],
  weight: "400",
  preload: false,
});

export const pageFonts = `${caveat.variable} ${newsreader.variable} ${elite.variable}`;
