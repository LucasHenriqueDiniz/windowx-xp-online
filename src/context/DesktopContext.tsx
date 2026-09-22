"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { get, off, onValue, ref, set } from "firebase/database";
import { config } from "@/config";
import { defaultDesktopIcons, getProgramDefinition, programLibrary } from "@/data/program-library";
import { useAuth } from "@/context/AuthContext";
import { createDefaultDesktopState } from "@/lib/desktop-state";
import { database } from "@/lib/firebase";
import { programComponentMap } from "@/lib/program-library";
import type {
  AppMode,
  ConnectionState,
  DesktopIconState,
  DesktopState,
  IconArrangement,
  IconSize,
  ProgramId,
  ProgramInstance,
  WallpaperPosition,
  WindowPosition,
  WindowSize,
} from "@/types";

type Action =
  | { type: "REPLACE_STATE"; payload: DesktopState }
  | { type: "OPEN_PROGRAM"; payload: { programId: ProgramId; props?: Record<string, unknown> } }
  | { type: "CLOSE_PROGRAM"; payload: { id: string } }
  | { type: "FOCUS_PROGRAM"; payload: { id: string } }
  | { type: "UNFOCUS_ALL" }
  | { type: "MINIMIZE_PROGRAM"; payload: { id: string } }
  | { type: "MAXIMIZE_PROGRAM"; payload: { id: string; isMaximized?: boolean } }
  | { type: "MOVE_PROGRAM"; payload: { id: string; position: WindowPosition } }
  | { type: "RESIZE_PROGRAM"; payload: { id: string; size: WindowSize } }
  | { type: "MOVE_ICON"; payload: { id: string; position: WindowPosition } }
  | { type: "SET_ICON_SIZE"; payload: { size: IconSize } }
  | { type: "SET_ICON_ARRANGEMENT"; payload: { arrangement: IconArrangement } }
  | { type: "SET_WALLPAPER"; payload: { wallpaper: string | null } }
  | { type: "SET_BACKGROUND_COLOR"; payload: { color: string } }
  | { type: "SET_WALLPAPER_POSITION"; payload: { position: WallpaperPosition } }
  | { type: "UPDATE_PROGRAM_PROPS"; payload: { id: string; props: Record<string, unknown> } }
  | { type: "MINIMIZE_ALL_PROGRAMS" };

const DESKTOP_STATE_KEY = "desktopState";
const DESKTOP_STATE_PATH = "desktop/state";

const createDefaultState = createDefaultDesktopState;

const getDesktopGridMetrics = (iconSize: IconSize) => {
  switch (iconSize) {
    case "small":
      return { startX: 18, startY: 18, colWidth: 84, rowHeight: 74 };
    case "large":
      return { startX: 18, startY: 18, colWidth: 96, rowHeight: 102 };
    case "medium":
    default:
      return { startX: 18, startY: 18, colWidth: 88, rowHeight: 86 };
  }
};

const getGridPositionForIndex = (index: number, iconSize: IconSize): WindowPosition => {
  const metrics = getDesktopGridMetrics(iconSize);
  return {
    x: metrics.startX,
    y: metrics.startY + index * metrics.rowHeight,
  };
};

const normalizeIconLayout = (icons: DesktopIconState[], iconSize: IconSize): DesktopIconState[] => {
  return icons.map((icon, index) => ({
    ...icon,
    position: getGridPositionForIndex(index, iconSize),
  }));
};

const snapIconToGrid = (position: WindowPosition, iconSize: IconSize): WindowPosition => {
  const metrics = getDesktopGridMetrics(iconSize);
  const snappedRow = Math.max(0, Math.round((position.y - metrics.startY) / metrics.rowHeight));
  const snappedColumn = Math.max(0, Math.round((position.x - metrics.startX) / metrics.colWidth));

  return {
    x: metrics.startX + snappedColumn * metrics.colWidth,
    y: metrics.startY + snappedRow * metrics.rowHeight,
  };
};

const serializeDesktopStateForDatabase = (state: DesktopState) => {
  return JSON.parse(
    JSON.stringify({
      ...state,
      focusedProgramId: state.focusedProgramId ?? null,
    }),
  );
};

const getNextWindowPosition = (state: DesktopState): WindowPosition => {
  const visibleCount = state.programs.filter((program) => !program.isMinimized).length;

  return {
    x: 120 + (visibleCount % 6) * 26,
    y: 80 + (visibleCount % 6) * 22,
  };
};

const generateProgramInstanceId = (programId: ProgramId): string => {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${programId}-${crypto.randomUUID()}`;
  }

  return `${programId}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
};

const normalizeIcons = (icons: unknown): DesktopIconState[] => {
  if (!Array.isArray(icons)) {
    return defaultDesktopIcons;
  }

  const normalized = icons
    .filter((icon): icon is DesktopIconState => {
      return !!icon && typeof icon === "object" && typeof (icon as DesktopIconState).id === "string";
    })
    .map((icon, index) => ({
      id: icon.id,
      position: icon.position ?? defaultDesktopIcons[index]?.position ?? { x: 20, y: 20 + index * 86 },
    }));

  return normalized.length > 0 ? normalized : defaultDesktopIcons;
};

const normalizePrograms = (programs: unknown): ProgramInstance[] => {
  if (!Array.isArray(programs)) {
    return [];
  }

  return programs
    .filter((program): program is ProgramInstance => !!program && typeof program === "object" && typeof (program as ProgramInstance).id === "string")
    .map((program, index) => {
      const definition = getProgramDefinition(program.type ?? program.id);
      return {
        id: program.id,
        type: program.type ?? definition.id,
        title: program.title ?? definition.name,
        icon: program.icon ?? definition.taskbarIcon ?? definition.icon,
        position: program.position ?? getNextWindowPosition(createDefaultState()),
        size: program.size ?? definition.defaultSize ?? { width: 640, height: 480 },
        zIndex: typeof program.zIndex === "number" ? program.zIndex : 10 + index,
        isMinimized: Boolean(program.isMinimized),
        isMaximized: Boolean(program.isMaximized),
        props: typeof program.props === "object" && program.props ? program.props : definition.defaultProps ?? {},
      };
    });
};

const normalizeState = (rawState: unknown): DesktopState => {
  const defaultState = createDefaultState();

  if (!rawState || typeof rawState !== "object") {
    return defaultState;
  }

  const source = rawState as Record<string, unknown>;
  const legacyIconIds = Array.isArray(source.iconIds)
    ? (source.iconIds as string[]).map((id, index) => ({
        id,
        position: defaultDesktopIcons[index]?.position ?? { x: 20, y: 20 + index * 86 },
      }))
    : undefined;

  const programs = normalizePrograms(source.programs);
  const nextZIndex = Math.max(
    typeof source.nextZIndex === "number" ? source.nextZIndex : 10,
    ...programs.map((program) => program.zIndex + 1),
  );

  return {
    wallpaper: typeof source.wallpaper === "string" || source.wallpaper === null ? (source.wallpaper as string | null) : defaultState.wallpaper,
    backgroundColor: typeof source.backgroundColor === "string" ? source.backgroundColor : defaultState.backgroundColor,
    wallpaperPosition:
      source.wallpaperPosition === "center" || source.wallpaperPosition === "tile" || source.wallpaperPosition === "stretch"
        ? source.wallpaperPosition
        : defaultState.wallpaperPosition,
    iconSize: source.iconSize === "small" || source.iconSize === "medium" || source.iconSize === "large" ? source.iconSize : defaultState.iconSize,
    iconArrangement: source.iconArrangement === "auto" || source.iconArrangement === "normal" ? source.iconArrangement : defaultState.iconArrangement,
    icons: normalizeIcons(source.icons ?? legacyIconIds),
    programs,
    nextZIndex,
    focusedProgramId:
      typeof source.focusedProgramId === "string"
        ? source.focusedProgramId
        : typeof source.focused_program_id === "string"
          ? source.focused_program_id
          : undefined,
  };
};

const createUnsupportedProgram = (state: DesktopState, programId: ProgramId): DesktopState => {
  const definition = getProgramDefinition(programId);
  const id = generateProgramInstanceId("error-dialog");

  const errorProgram: ProgramInstance = {
    id,
    type: "error-dialog",
    title: definition.name,
    icon: definition.taskbarIcon ?? definition.icon,
    position: getNextWindowPosition(state),
    size: { width: 360, height: 180 },
    zIndex: state.nextZIndex,
    isMinimized: false,
    isMaximized: false,
    props: {
      message: `${definition.name} is not implemented yet.`,
    },
  };

  return {
    ...state,
    programs: [...state.programs, errorProgram],
    focusedProgramId: id,
    nextZIndex: state.nextZIndex + 1,
  };
};

const desktopReducer = (state: DesktopState, action: Action): DesktopState => {
  switch (action.type) {
    case "REPLACE_STATE":
      return normalizeState(action.payload);
    case "OPEN_PROGRAM": {
      const definition = getProgramDefinition(action.payload.programId);
      const type = definition.programType ?? definition.program ?? definition.id;

      if (!programComponentMap[type]) {
        return createUnsupportedProgram(state, action.payload.programId);
      }

      const newProgram: ProgramInstance = {
        id: generateProgramInstanceId(action.payload.programId),
        type,
        title: definition.name,
        icon: definition.taskbarIcon ?? definition.icon,
        position: getNextWindowPosition(state),
        size: definition.defaultSize ?? { width: 640, height: 480 },
        zIndex: state.nextZIndex,
        isMinimized: false,
        isMaximized: false,
        props: {
          ...(definition.defaultProps ?? {}),
          ...(definition.launchProps ?? {}),
          ...(action.payload.props ?? {}),
        },
      };

      return {
        ...state,
        programs: [...state.programs, newProgram],
        focusedProgramId: newProgram.id,
        nextZIndex: state.nextZIndex + 1,
      };
    }
    case "CLOSE_PROGRAM": {
      const programs = state.programs.filter((program) => program.id !== action.payload.id);
      const lastVisibleProgram = programs
        .slice()
        .sort((left, right) => right.zIndex - left.zIndex)
        .find((program) => !program.isMinimized);

      return {
        ...state,
        programs,
        focusedProgramId: lastVisibleProgram?.id,
      };
    }
    case "FOCUS_PROGRAM":
      if (state.focusedProgramId === action.payload.id) {
        return state;
      }

      return {
        ...state,
        programs: state.programs.map((program) =>
          program.id === action.payload.id
            ? {
                ...program,
                isMinimized: false,
                zIndex: state.nextZIndex,
              }
            : program,
        ),
        focusedProgramId: action.payload.id,
        nextZIndex: state.nextZIndex + 1,
      };
    case "UNFOCUS_ALL":
      return {
        ...state,
        focusedProgramId: undefined,
      };
    case "MINIMIZE_PROGRAM":
      return {
        ...state,
        programs: state.programs.map((program) =>
          program.id === action.payload.id ? { ...program, isMinimized: true } : program,
        ),
        focusedProgramId: state.focusedProgramId === action.payload.id ? undefined : state.focusedProgramId,
      };
    case "MAXIMIZE_PROGRAM":
      return {
        ...state,
        programs: state.programs.map((program) =>
          program.id === action.payload.id
            ? {
                ...program,
                isMaximized: action.payload.isMaximized ?? !program.isMaximized,
                isMinimized: false,
                zIndex: state.nextZIndex,
              }
            : program,
        ),
        focusedProgramId: action.payload.id,
        nextZIndex: state.nextZIndex + 1,
      };
    case "MOVE_PROGRAM":
      return {
        ...state,
        programs: state.programs.map((program) =>
          program.id === action.payload.id ? { ...program, position: action.payload.position } : program,
        ),
      };
    case "RESIZE_PROGRAM":
      return {
        ...state,
        programs: state.programs.map((program) =>
          program.id === action.payload.id ? { ...program, size: action.payload.size } : program,
        ),
      };
    case "MOVE_ICON":
      return {
        ...state,
        icons: state.icons.map((icon) =>
          icon.id === action.payload.id
            ? {
                ...icon,
                position:
                  state.iconArrangement === "normal"
                    ? snapIconToGrid(action.payload.position, state.iconSize)
                    : icon.position,
              }
            : icon,
        ),
      };
    case "SET_ICON_SIZE":
      return {
        ...state,
        iconSize: action.payload.size,
        icons:
          state.iconArrangement === "auto"
            ? normalizeIconLayout(state.icons, action.payload.size)
            : state.icons.map((icon) => ({
                ...icon,
                position: snapIconToGrid(icon.position, action.payload.size),
              })),
      };
    case "SET_ICON_ARRANGEMENT":
      return {
        ...state,
        iconArrangement: action.payload.arrangement,
        icons:
          action.payload.arrangement === "auto"
            ? normalizeIconLayout(state.icons, state.iconSize)
            : state.icons.map((icon) => ({
                ...icon,
                position: snapIconToGrid(icon.position, state.iconSize),
              })),
      };
    case "SET_WALLPAPER":
      return {
        ...state,
        wallpaper: action.payload.wallpaper,
      };
    case "SET_BACKGROUND_COLOR":
      return {
        ...state,
        backgroundColor: action.payload.color,
      };
    case "SET_WALLPAPER_POSITION":
      return {
        ...state,
        wallpaperPosition: action.payload.position,
      };
    case "UPDATE_PROGRAM_PROPS":
      return {
        ...state,
        programs: state.programs.map((program) =>
          program.id === action.payload.id
            ? { ...program, props: { ...(program.props ?? {}), ...action.payload.props } }
            : program,
        ),
      };
    case "MINIMIZE_ALL_PROGRAMS":
      return {
        ...state,
        programs: state.programs.map((program) => ({ ...program, isMinimized: true })),
        focusedProgramId: undefined,
      };
    default:
      return state;
  }
};

export const defaultIcons = defaultDesktopIcons.map((icon) => icon.id);

interface DesktopContextType {
  desktopState: DesktopState;
  iconIds: string[];
  iconSize: IconSize;
  iconArrangement: IconArrangement;
  wallpaper: string | null;
  backgroundColor: string;
  wallpaperPosition: WallpaperPosition;
  isReady: boolean;
  connectionState: ConnectionState;
  syncError: string | null;
  replaceDesktopState: (nextState: DesktopState) => void;
  setDesktopState: (nextState: DesktopState) => void;
  openProgram: (programId: ProgramId, props?: Record<string, unknown>) => void;
  closeProgram: (id: string) => void;
  focusProgram: (id: string) => void;
  unFocus: () => void;
  minimizeProgram: (id: string) => void;
  minimizeAllPrograms: () => void;
  maximizeProgram: (id: string, isMaximized?: boolean) => void;
  moveProgram: (id: string, position: WindowPosition) => void;
  resizeProgram: (id: string, size: WindowSize) => void;
  moveIcon: (id: string, position: WindowPosition) => void;
  setIconSize: (size: IconSize) => void;
  setIconArrangement: (arrangement: IconArrangement) => void;
  setWallpaper: (wallpaper: string | null) => void;
  setBackgroundColor: (color: string) => void;
  setWallpaperPosition: (position: WallpaperPosition) => void;
  updateProgramProps: (id: string, props: Record<string, unknown>) => void;
}

const DesktopContext = createContext<DesktopContextType | undefined>(undefined);

interface DesktopProviderProps {
  children: ReactNode;
  mode?: AppMode;
}

export function DesktopProvider({ children, mode = "online" }: DesktopProviderProps) {
  const { currentUser, authReady, authError } = useAuth();
  const [desktopState, dispatch] = useReducer(desktopReducer, undefined, createDefaultState);
  const [isReady, setIsReady] = useState(false);
  const [connectionState, setConnectionState] = useState<ConnectionState>("idle");
  const [syncError, setSyncError] = useState<string | null>(null);
  const saveTimeoutRef = useRef<number | null>(null);
  const isHydratingRef = useRef(true);
  const lastSyncedStateRef = useRef("");

  const replaceDesktopState = useCallback((nextState: DesktopState) => {
    dispatch({ type: "REPLACE_STATE", payload: nextState });
  }, []);

  const persistState = useCallback(
    (nextState: DesktopState) => {
      const databaseState = serializeDesktopStateForDatabase(nextState);
      const serializedState = JSON.stringify(databaseState);

      if (typeof window !== "undefined") {
        window.localStorage.setItem(DESKTOP_STATE_KEY, serializedState);
      }

      if (serializedState === lastSyncedStateRef.current) {
        return;
      }

      if (mode !== "online" || !authReady || !currentUser || !database) {
        return;
      }

      if (saveTimeoutRef.current !== null) {
        window.clearTimeout(saveTimeoutRef.current);
      }

      saveTimeoutRef.current = window.setTimeout(() => {
        set(ref(database, DESKTOP_STATE_PATH), databaseState)
          .then(() => {
            lastSyncedStateRef.current = serializedState;
            setSyncError(null);
          })
          .catch((error) => {
            console.error("Failed to persist desktop state:", error);
            setSyncError(error instanceof Error ? error.message : "Failed to save shared desktop state.");
            setConnectionState("error");
          });
      }, 120);
    },
    [authReady, currentUser, mode],
  );

  useEffect(() => {
    if (isHydratingRef.current) {
      return;
    }

    persistState(desktopState);
  }, [desktopState, persistState]);

  useEffect(() => {
    let unsubscribe: (() => void) | undefined;
    let isMounted = true;

    const hydrateLocalState = () => {
      const fallback = createDefaultState();

      if (typeof window === "undefined") {
        replaceDesktopState(fallback);
        if (isMounted) {
          isHydratingRef.current = false;
          setIsReady(true);
          setSyncError(null);
          setConnectionState("offline");
        }
        return;
      }

      try {
        const cached = window.localStorage.getItem(DESKTOP_STATE_KEY);
        replaceDesktopState(cached ? normalizeState(JSON.parse(cached)) : fallback);
      } catch (error) {
        console.error("Failed to hydrate desktop from localStorage:", error);
        replaceDesktopState(fallback);
      }

      if (isMounted) {
        isHydratingRef.current = false;
        setIsReady(true);
        setSyncError(null);
        setConnectionState("offline");
      }
    };

    const hydrateRemoteState = async () => {
      if (!database) {
        setIsReady(true);
        setSyncError("Firebase Realtime Database is unavailable.");
        setConnectionState("error");
        return;
      }

      if (!authReady) {
        setSyncError(null);
        setConnectionState("connecting");
        return;
      }

      if (!currentUser) {
        if (mode === "online") {
          setIsReady(true);
          setSyncError(authError ?? "Online sign-in failed.");
          setConnectionState("error");
          return;
        }

        hydrateLocalState();
        return;
      }

      setConnectionState("connecting");

      const stateRef = ref(database, DESKTOP_STATE_PATH);
      const legacyRef = ref(database, "desktop");

      const snapshot = await get(stateRef);
      if (!snapshot.exists()) {
        const legacySnapshot = await get(legacyRef);
        const initialState = legacySnapshot.exists() ? normalizeState(legacySnapshot.val()) : createDefaultState();
        await set(stateRef, serializeDesktopStateForDatabase(initialState));
      }

      onValue(stateRef, (nextSnapshot) => {
        if (!isMounted) {
          return;
        }

        const nextState = normalizeState(nextSnapshot.val());
        lastSyncedStateRef.current = JSON.stringify(nextState);
        replaceDesktopState(nextState);
        isHydratingRef.current = false;
        setIsReady(true);
        setSyncError(null);
        setConnectionState("online");
      });

      unsubscribe = () => off(stateRef);
    };

    if (mode === "online" && config.APP_MODE !== "local") {
      void hydrateRemoteState().catch((error) => {
        console.error("Failed to hydrate desktop from Realtime Database:", error);
        if (isMounted) {
          setIsReady(true);
          setSyncError(error instanceof Error ? error.message : "Realtime synchronization failed.");
          setConnectionState("error");
        }
      });
    } else {
      hydrateLocalState();
    }

    return () => {
      isMounted = false;
      if (saveTimeoutRef.current !== null && typeof window !== "undefined") {
        window.clearTimeout(saveTimeoutRef.current);
      }
      unsubscribe?.();
    };
  }, [authError, authReady, currentUser, mode, replaceDesktopState]);

  const openProgram = useCallback((programId: ProgramId, props: Record<string, unknown> = {}) => {
    dispatch({ type: "OPEN_PROGRAM", payload: { programId, props } });
  }, []);

  const closeProgram = useCallback((id: string) => {
    dispatch({ type: "CLOSE_PROGRAM", payload: { id } });
  }, []);

  const focusProgram = useCallback((id: string) => {
    dispatch({ type: "FOCUS_PROGRAM", payload: { id } });
  }, []);

  const unFocus = useCallback(() => {
    dispatch({ type: "UNFOCUS_ALL" });
  }, []);

  const minimizeProgram = useCallback((id: string) => {
    dispatch({ type: "MINIMIZE_PROGRAM", payload: { id } });
  }, []);

  const minimizeAllPrograms = useCallback(() => {
    dispatch({ type: "MINIMIZE_ALL_PROGRAMS" });
  }, []);

  const maximizeProgram = useCallback((id: string, isMaximized?: boolean) => {
    dispatch({ type: "MAXIMIZE_PROGRAM", payload: { id, isMaximized } });
  }, []);

  const moveProgram = useCallback((id: string, position: WindowPosition) => {
    dispatch({ type: "MOVE_PROGRAM", payload: { id, position } });
  }, []);

  const resizeProgram = useCallback((id: string, size: WindowSize) => {
    dispatch({ type: "RESIZE_PROGRAM", payload: { id, size } });
  }, []);

  const moveIcon = useCallback((id: string, position: WindowPosition) => {
    dispatch({ type: "MOVE_ICON", payload: { id, position } });
  }, []);

  const setIconSize = useCallback((size: IconSize) => {
    dispatch({ type: "SET_ICON_SIZE", payload: { size } });
  }, []);

  const setIconArrangement = useCallback((arrangement: IconArrangement) => {
    dispatch({ type: "SET_ICON_ARRANGEMENT", payload: { arrangement } });
  }, []);

  const setWallpaper = useCallback((wallpaper: string | null) => {
    dispatch({ type: "SET_WALLPAPER", payload: { wallpaper } });
  }, []);

  const setBackgroundColor = useCallback((color: string) => {
    dispatch({ type: "SET_BACKGROUND_COLOR", payload: { color } });
  }, []);

  const setWallpaperPosition = useCallback((position: WallpaperPosition) => {
    dispatch({ type: "SET_WALLPAPER_POSITION", payload: { position } });
  }, []);

  const updateProgramProps = useCallback((id: string, props: Record<string, unknown>) => {
    dispatch({ type: "UPDATE_PROGRAM_PROPS", payload: { id, props } });
  }, []);

  const value = useMemo<DesktopContextType>(
    () => ({
      desktopState,
      iconIds: desktopState.icons.map((icon) => icon.id),
      iconSize: desktopState.iconSize,
      iconArrangement: desktopState.iconArrangement,
      wallpaper: desktopState.wallpaper,
      backgroundColor: desktopState.backgroundColor,
      wallpaperPosition: desktopState.wallpaperPosition,
      isReady,
      connectionState,
      syncError,
      replaceDesktopState,
      setDesktopState: replaceDesktopState,
      openProgram,
      closeProgram,
      focusProgram,
      unFocus,
      minimizeProgram,
      minimizeAllPrograms,
      maximizeProgram,
      moveProgram,
      resizeProgram,
      moveIcon,
      setIconSize,
      setIconArrangement,
      setWallpaper,
      setBackgroundColor,
      setWallpaperPosition,
      updateProgramProps,
    }),
    [
      closeProgram,
      connectionState,
      desktopState,
      focusProgram,
      isReady,
      maximizeProgram,
      minimizeAllPrograms,
      minimizeProgram,
      moveIcon,
      moveProgram,
      openProgram,
      replaceDesktopState,
      resizeProgram,
      setBackgroundColor,
      setIconArrangement,
      setIconSize,
      setWallpaper,
      setWallpaperPosition,
      syncError,
      unFocus,
      updateProgramProps,
    ],
  );

  return <DesktopContext.Provider value={value}>{children}</DesktopContext.Provider>;
}

export const useDesktop = (): DesktopContextType => {
  const context = useContext(DesktopContext);

  if (!context) {
    throw new Error("useDesktop must be used within a DesktopProvider");
  }

  return context;
};

export const desktopPrograms = programLibrary;
