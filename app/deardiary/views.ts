import type { RefObject } from "react";
import { createSetting } from "./setting";

export const VIEWS = [
  { id: "books", label: "Books" },
  { id: "pile", label: "Pile" },
  { id: "line", label: "Line" },
  { id: "stars", label: "Stars" },
] as const;
export type View = (typeof VIEWS)[number]["id"];

const setting = createSetting<View>("diary-view", ["books", "pile", "line", "stars"]);
export const useView = setting.useSetting;
export const chooseView = setting.choose;

/** Where each written day was on screen in the view before this one. */
export type Origins = RefObject<((day: string) => { x: number; y: number } | undefined) | null>;

export type MonthInfo = {
  /** Its written days, as YYYY-MM-DD, in order. */
  days: string[];
  /** It hasn't come yet. */
  ahead: boolean;
  current: boolean;
  status: string;
};

export type ViewProps = {
  year: number | undefined;
  today: Date | null;
  months: MonthInfo[];
  /** The month that is open in front of the view. */
  opened: number | undefined;
  origins: Origins;
  onOpen: (index: number, from: DOMRect) => void;
};
