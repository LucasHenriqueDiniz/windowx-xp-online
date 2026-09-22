import { DefaultWallpaper } from "../../public/assets/wallpapers";
import { defaultDesktopIcons } from "@/data/program-library";
import type { DesktopState } from "@/types";

export const createDefaultDesktopState = (): DesktopState => ({
  wallpaper: DefaultWallpaper.src,
  backgroundColor: "#245edb",
  wallpaperPosition: "stretch",
  iconSize: "medium",
  iconArrangement: "normal",
  icons: defaultDesktopIcons,
  programs: [],
  nextZIndex: 10,
  focusedProgramId: undefined,
});
