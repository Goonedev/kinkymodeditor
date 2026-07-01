/// <reference types="vite/client" />

interface KinkyAPI {
  getPaths?: () => Promise<{ projectRoot: string; platform: string; isPackaged?: boolean; version?: string }>;
  getWindowState?: () => Promise<{ maximized: boolean }>;
  onWindowStateChange?: (callback: (state: { maximized: boolean }) => void) => (() => void) | void;
  windowMinimize?: () => void;
  windowMaximize?: () => void;
  windowClose?: () => void;
  saveFile?: (data: { defaultPath: string; buffer: ArrayBuffer; filters?: { name: string; extensions: string[] }[] }) => Promise<{ success: boolean; path?: string }>;
  launchGame: (path: string) => Promise<{ success: boolean; path?: string; error?: string }>;
  deployMod: (data: { modsPath: string; filename: string; buffer: ArrayBuffer }) => Promise<{ success: boolean; path?: string }>;
  openFolder: (path: string) => Promise<{ success: boolean }>;
  pickFolder: () => Promise<string | null>;
  isElectron: boolean;
}

interface Window {
  kinkyAPI?: KinkyAPI;
}
