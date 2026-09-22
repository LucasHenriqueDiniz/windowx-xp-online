import type { ProgramDefinition } from "@/types";

export type ProgramId = string;

export interface ProgramFolder {
  id: string;
  name: string;
  icon?: string;
  items: Array<string | ProgramFolder>;
}

export interface ProgramsMenuStructure {
  folders: ProgramFolder[];
  items: string[];
}

export interface UserProgramSettings {
  pinnedPrograms: string[];
  recentPrograms: string[];
}

export type { ProgramDefinition };
