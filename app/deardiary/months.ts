export type Month = {
  name: string;
  cover: string;
  text: string;
  /** Spine thickness, relative to the book's own height. */
  thickness: number;
};

export const MONTHS: Month[] = [
  { name: "January", cover: "#eef1fb", text: "#2135b8", thickness: 0.21 },
  { name: "February", cover: "#e5484d", text: "#fff6f0", thickness: 0.17 },
  { name: "March", cover: "#45b27a", text: "#0b3d2b", thickness: 0.22 },
  { name: "April", cover: "#0f1a5c", text: "#e4e9ff", thickness: 0.19 },
  { name: "May", cover: "#ffd05c", text: "#0f1a5c", thickness: 0.24 },
  { name: "June", cover: "#ff8a3d", text: "#0f1a5c", thickness: 0.18 },
  { name: "July", cover: "#ffb3c7", text: "#0f1a5c", thickness: 0.23 },
  { name: "August", cover: "#93a8ff", text: "#0f1a5c", thickness: 0.18 },
  { name: "September", cover: "#6b1a35", text: "#ffd9c2", thickness: 0.21 },
  { name: "October", cover: "#45309e", text: "#f0ebff", thickness: 0.22 },
  { name: "November", cover: "#14595b", text: "#e6f6f4", thickness: 0.19 },
  { name: "December", cover: "#d63a40", text: "#fff6f0", thickness: 0.24 },
];
