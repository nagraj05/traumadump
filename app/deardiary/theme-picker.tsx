"use client";

import { Picker } from "./picker";
import { Scene } from "./scenes";
import { chooseTheme, useTheme } from "./theme";
import { THEMES } from "./themes";

/** A brush that opens a small panel of live theme previews. */
export function ThemePicker() {
  return (
    <Picker
      title="Theme"
      value={useTheme()}
      onChoose={chooseTheme}
      options={THEMES.map(({ id, label }) => ({
        id,
        label,
        preview: (
          <span className="absolute top-0 left-0 block h-[25rem] w-[40rem] origin-top-left scale-20">
            <Scene theme={id} />
          </span>
        ),
      }))}
      icon={
        <svg aria-hidden viewBox="0 0 48 48" fill="none" className="size-8">
          <path
            d="M42 6C33 10 24 18 19 26L25 32C33 26 39 16 42 6Z M19 26C12 26 10 31 10 35C10 39 8 41 5 42C13 45 25 43 25 32"
            stroke="currentColor"
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      }
    />
  );
}
