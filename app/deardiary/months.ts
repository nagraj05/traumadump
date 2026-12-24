export type Month = {
  name: string;
  cover: string;
  text: string;
  /** Spine thickness, relative to the book's own height. */
  thickness: number;
};

const RED = { cover: "#e5484d", text: "#fff6f0" };
const WHITE = { cover: "#eef1fb", text: "#2135b8" };
const NAVY = { cover: "#0f1a5c", text: "#e4e9ff" };
const SKY = { cover: "#93a8ff", text: "#0f1a5c" };
const YELLOW = { cover: "#ffd05c", text: "#0f1a5c" };

export const MONTHS: Month[] = [
  { name: "January", ...WHITE, thickness: 0.21 },
  { name: "February", ...RED, thickness: 0.17 },
  { name: "March", ...SKY, thickness: 0.22 },
  { name: "April", ...NAVY, thickness: 0.19 },
  { name: "May", ...YELLOW, thickness: 0.24 },
  { name: "June", ...WHITE, thickness: 0.18 },
  { name: "July", ...RED, thickness: 0.23 },
  { name: "August", ...NAVY, thickness: 0.18 },
  { name: "September", ...YELLOW, thickness: 0.21 },
  { name: "October", ...SKY, thickness: 0.22 },
  { name: "November", ...WHITE, thickness: 0.19 },
  { name: "December", ...RED, thickness: 0.24 },
];
