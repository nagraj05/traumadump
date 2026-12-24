export type Month = {
  name: string;
  cover: string;
  text: string;
  /** Height on the shelf, relative to the tallest book. */
  height: number;
  /** Spine thickness, relative to the book's own height. */
  thickness: number;
};

const RED = { cover: "#e5484d", text: "#fff6f0" };
const WHITE = { cover: "#eef1fb", text: "#2135b8" };
const NAVY = { cover: "#0f1a5c", text: "#e4e9ff" };
const SKY = { cover: "#93a8ff", text: "#0f1a5c" };
const YELLOW = { cover: "#ffd05c", text: "#0f1a5c" };

export const MONTHS: Month[] = [
  { name: "January", ...WHITE, height: 0.94, thickness: 0.21 },
  { name: "February", ...RED, height: 0.86, thickness: 0.17 },
  { name: "March", ...SKY, height: 1, thickness: 0.22 },
  { name: "April", ...NAVY, height: 0.9, thickness: 0.19 },
  { name: "May", ...YELLOW, height: 0.82, thickness: 0.24 },
  { name: "June", ...WHITE, height: 0.97, thickness: 0.18 },
  { name: "July", ...RED, height: 0.92, thickness: 0.23 },
  { name: "August", ...NAVY, height: 1, thickness: 0.18 },
  { name: "September", ...YELLOW, height: 0.95, thickness: 0.21 },
  { name: "October", ...SKY, height: 0.85, thickness: 0.22 },
  { name: "November", ...WHITE, height: 0.98, thickness: 0.19 },
  { name: "December", ...RED, height: 0.93, thickness: 0.24 },
];
