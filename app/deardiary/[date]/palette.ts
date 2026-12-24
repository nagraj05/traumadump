// The values below are stored inside saved pages. Renaming a label is fine;
// changing a value leaves older pages on the old one.

export const FONTS = [
  { label: "Ballpoint", value: "var(--font-reenie)", sample: "2rem" },
  { label: "Marker", value: "var(--font-caveat)", sample: "1.6rem" },
  { label: "Typewriter", value: "var(--font-elite)", sample: "1.1rem" },
  { label: "Novel", value: "var(--font-newsreader)", sample: "1.25rem" },
  { label: "Plain", value: "var(--font-familjen)", sample: "1.15rem" },
];

export const SIZES = [
  // Defined in page-editor.css, per font.
  { label: "Small", value: "var(--size-small)" },
  { label: "Normal", value: null },
  { label: "Large", value: "var(--size-large)" },
];

export const INKS = [
  { label: "Blue", value: null, swatch: "#2135b8" },
  { label: "Black", value: "#1b1d2a", swatch: "#1b1d2a" },
  { label: "Red", value: "#c9252b", swatch: "#c9252b" },
  { label: "Green", value: "#1c7443", swatch: "#1c7443" },
  { label: "Purple", value: "#7a2fb0", swatch: "#7a2fb0" },
  { label: "Pink", value: "#c01f77", swatch: "#c01f77" },
  { label: "Brown", value: "#8a4b14", swatch: "#8a4b14" },
];

export const HIGHLIGHTS = [
  { label: "Yellow", value: "#ffe46b" },
  { label: "Pink", value: "#ffc2dc" },
  { label: "Green", value: "#b9f0c0" },
  { label: "Sky", value: "#b5dcff" },
  { label: "Orange", value: "#ffcf9e" },
];

export const EMOJIS: { group: string; items: [emoji: string, name: string][] }[] = [
  {
    group: "Moods",
    items: [
      ["😊", "happy"], ["😂", "laughing"], ["🥰", "loved"], ["😌", "calm"], ["🤩", "excited"],
      ["🥳", "celebrating"], ["😎", "cool"], ["🤔", "thinking"], ["🙃", "upside down"],
      ["😐", "neutral"], ["😴", "sleepy"], ["🥱", "bored"], ["😔", "sad"], ["😢", "crying"],
      ["😭", "sobbing"], ["😤", "frustrated"], ["😡", "angry"], ["😰", "anxious"],
      ["😳", "embarrassed"], ["🤯", "mind blown"], ["🫠", "melting"], ["🤒", "sick"],
      ["🥺", "pleading"], ["🫶", "heart hands"],
    ],
  },
  {
    group: "Hearts and signs",
    items: [
      ["❤️", "red heart"], ["💛", "yellow heart"], ["💙", "blue heart"], ["💔", "broken heart"],
      ["❤️‍🩹", "mending heart"], ["✨", "sparkles"], ["🔥", "fire"], ["⭐", "star"],
      ["💯", "hundred"], ["👍", "thumbs up"], ["👎", "thumbs down"], ["🙏", "folded hands"],
      ["💪", "strong"], ["✅", "done"], ["❌", "cross"], ["❓", "question"],
    ],
  },
  {
    group: "Days",
    items: [
      ["☀️", "sunny"], ["🌧️", "rainy"], ["⛈️", "stormy"], ["❄️", "snow"], ["🌙", "night"],
      ["🌈", "rainbow"], ["☕", "coffee"], ["🍕", "pizza"], ["🍊", "orange"], ["🎂", "cake"],
      ["🍻", "drinks"], ["🏠", "home"], ["💼", "work"], ["📚", "books"], ["🎧", "music"],
      ["🎬", "film"], ["🎮", "games"], ["🏃", "running"], ["✈️", "travel"], ["🚗", "driving"],
      ["🐶", "dog"], ["🐱", "cat"], ["🌱", "plant"], ["🎄", "Christmas tree"],
    ],
  },
];
