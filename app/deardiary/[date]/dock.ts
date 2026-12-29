import { createSetting } from "../setting";

/** Where the writing tools sit on wide screens. On phones they are always at the bottom. */
export const DOCKS = ["top", "bottom", "left", "right"] as const;
export type Dock = (typeof DOCKS)[number];

export const { useSetting: useDock, choose: chooseDock } = createSetting("diary-tools", DOCKS);
