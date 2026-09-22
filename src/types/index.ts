import type { ComponentType, LazyExoticComponent } from "react";

export type IconSize = "small" | "medium" | "large";
export type IconArrangement = "auto" | "normal";
export type WallpaperPosition = "center" | "tile" | "stretch";
export type ConnectionState = "idle" | "connecting" | "online" | "offline" | "error";
export type AppMode = "local" | "online";
export type ProgramId = string;

export interface WindowPosition {
  x: number;
  y: number;
}

export interface WindowSize {
  width: number;
  height: number;
}

export interface ProgramInstance {
  id: string;
  type: ProgramId;
  title: string;
  icon: string;
  position: WindowPosition;
  size: WindowSize;
  zIndex: number;
  isMinimized: boolean;
  isMaximized: boolean;
  props?: Record<string, unknown>;
}

export interface DesktopIconState {
  id: ProgramId;
  position: WindowPosition;
}

export interface DesktopState {
  wallpaper: string | null;
  backgroundColor: string;
  wallpaperPosition: WallpaperPosition;
  iconSize: IconSize;
  iconArrangement: IconArrangement;
  icons: DesktopIconState[];
  programs: ProgramInstance[];
  nextZIndex: number;
  focusedProgramId?: string;
}

export interface ProgramDefinition {
  id: ProgramId;
  name: string;
  description: string;
  category: string;
  isSystem: boolean;
  icon: string;
  icon16?: string;
  icon32?: string;
  icon48?: string;
  desktopIcon?: string;
  taskbarIcon?: string;
  defaultSize?: WindowSize;
  defaultProps?: Record<string, unknown>;
  launchProps?: Record<string, unknown>;
  desktopVisible?: boolean;
  startMenuVisible?: boolean;
  pinnedDefault?: boolean;
  fileSize?: string;
  program?: ProgramId;
  programType?: ProgramId;
}

export interface ProgramComponentDefinition {
  id: ProgramId;
  Component: LazyExoticComponent<ComponentType<unknown>>;
}

export interface Program {
  id: string;
  name: string;
  icon: string;
  Component: LazyExoticComponent<ComponentType<unknown>> | ComponentType<unknown>;
}

export type LegacyProgramShortcut = Program;
