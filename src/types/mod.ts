export interface ModManifest {
  modname: string;
  moddesc: string;
  author: string;
  modbuild: string | number;
  gamemajor: number;
  gameminor: number;
  gamepatch_min: number;
  gamepatch_max: number;
  priority: number;
  dependencies?: Record<string, unknown>;
  optional?: Record<string, unknown>;
  incompatibilities?: Record<string, unknown>;
  fileorder?: string[];
}

export interface RestraintDef {
  id: string;
  name: string;
  displayName: string;
  flavorText: string;
  functionText: string;
  group: string;
  model: string;
  asset: string;
  preview: string;
  power: number;
  weight: number;
  gag: number;
  strictness: number;
  maxwill: number;
  inventory: boolean;
  trappable: boolean;
  allFloors: boolean;
  minLevel: number;
  escapeStruggle: number;
  escapeCut: number;
  escapeRemove: number;
  escapePick: number;
  shrine: string[];
  enemyTags: string;
}

export interface ModelLayer {
  id: string;
  name: string;
  sprite: string;
  folder: string;
  layer: string;
  priority: number;
  offsetX: number;
  offsetY: number;
}

export interface ModelDef {
  id: string;
  name: string;
  folder: string;
  group: string;
  topLevel: boolean;
  restraint: boolean;
  categories: string[];
  addPose: string[];
  layers: ModelLayer[];
}

export interface TextKeyDef {
  id: string;
  key: string;
  text: string;
}

export type ModSettingType = 'boolean' | 'range' | 'list' | 'string' | 'button';

export interface ModSettingDef {
  id: string;
  type: ModSettingType;
  refvar: string;
  label: string;
  defaultValue: boolean | number | string;
  rangeLow?: number;
  rangeHigh?: number;
  stepCount?: number;
  options?: string[];
}

export interface AssetFile {
  id: string;
  path: string;
  name: string;
  type: 'image' | 'audio' | 'atlas' | 'translation' | 'other';
  dataUrl?: string;
  blob?: Blob;
}

export interface ModProject {
  id: string;
  createdAt: string;
  updatedAt: string;
  scriptFileName: string;
  manifest: ModManifest;
  restraints: RestraintDef[];
  models: ModelDef[];
  textKeys: TextKeyDef[];
  modSettings: ModSettingDef[];
  assets: AssetFile[];
  customScript: string;
}

export type EditorView =
  | 'home'
  | 'overview'
  | 'manifest'
  | 'restraints'
  | 'models'
  | 'textkeys'
  | 'settings'
  | 'assets'
  | 'atlaspacker'
  | 'preview'
  | 'export'
  | 'launcher';

export interface AppSettings {
  gamePath: string;
  modsPath: string;
  autoDeploy: boolean;
}

export const RESTRAINT_GROUPS = [
  'ItemMouth',
  'ItemArms',
  'ItemLegs',
  'ItemFeet',
  'ItemHands',
  'ItemHead',
  'ItemNeck',
  'ItemTorso',
  'ItemPelvis',
  'ItemBreasts',
  'ItemEars',
  'ItemNose',
  'ItemButt',
  'ItemVibe',
  'ItemAddon',
] as const;

export const MODEL_LAYERS = [
  'Gag', 'GagUnder', 'GagStraps', 'GagFlat', 'GagMuzzle',
  'Hair', 'Face', 'OverHead', 'Mask',
  'Arms', 'Legs', 'Feet', 'Hands', 'Torso',
] as const;

export const DEFAULT_MANIFEST: ModManifest = {
  modname: 'MyMod',
  moddesc: 'A custom Kinky Dungeon mod',
  author: '',
  modbuild: '1.0.0',
  gamemajor: 5,
  gameminor: 5,
  gamepatch_min: 0,
  gamepatch_max: -1,
  priority: 0,
  dependencies: {},
  optional: {},
  incompatibilities: {},
  fileorder: [],
};

export const DEFAULT_APP_SETTINGS: AppSettings = {
  gamePath: 'game/Kinky_Dungeon_v5.5.0-win_64',
  modsPath: 'game/Kinky_Dungeon_v5.5.0-win_64/Mods',
  autoDeploy: false,
};
