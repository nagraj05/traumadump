import { createSetting } from "./setting";

/** Whether pages from past days open with their words scattered. Off unless switched on. */
export const { useSetting: useScramble, choose: chooseScramble } = createSetting(
  "diary-scramble",
  ["off", "on"],
);
