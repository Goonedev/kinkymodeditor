/**
 * Parser for .ks (KiriScript) mod files
 * Extracts AddModel() and addTextKey() calls from the script
 */

import type { TextKeyDef } from '@/types/mod';

interface ParsedModel {
  name: string;
  folder?: string;
  topLevel?: boolean;
  parent?: string;
  protected?: boolean;
  categories?: string[];
  addPose?: string[];
  layers: Array<{
    name: string;
    sprite?: string;
    layer: string;
    priority?: number;
    offsetX?: number;
    offsetY?: number;
    poses?: Record<string, boolean>;
    tieToLayer?: string;
    inheritColor?: string;
    noOverride?: boolean;
    globalDefaultOverride?: Record<string, boolean>;
    swapLayerPose?: Record<string, string>;
  }>;
}

interface ParsedTextKey {
  key: string;
  text: string;
}

/**
 * Extract AddModel() calls from KS script
 */
export function parseModels(ksContent: string): ParsedModel[] {
  const models: ParsedModel[] = [];
  
  // Match AddModel({ ... }) blocks
  const modelRegex = /AddModel\s*\(\s*\{([^}]+(?:\{[^}]*\}[^}]*)*)\}\s*\)/gs;
  
  let match;
  while ((match = modelRegex.exec(ksContent)) !== null) {
    try {
      const block = match[1];
      const model = parseModelBlock(block);
      if (model) {
        models.push(model);
      }
    } catch (e) {
      console.warn('Failed to parse model block:', e);
    }
  }
  
  return models;
}

/**
 * Parse a single AddModel block
 */
function parseModelBlock(block: string): ParsedModel | null {
  const model: Partial<ParsedModel> = {
    layers: []
  };
  
  // Extract Name
  const nameMatch = block.match(/Name\s*:\s*["']([^"']+)["']/);
  if (!nameMatch) return null;
  model.name = nameMatch[1];
  
  // Extract Folder
  const folderMatch = block.match(/Folder\s*:\s*["']([^"']+)["']/);
  if (folderMatch) model.folder = folderMatch[1];
  
  // Extract TopLevel
  const topLevelMatch = block.match(/TopLevel\s*:\s*(true|false)/i);
  if (topLevelMatch) model.topLevel = topLevelMatch[1].toLowerCase() === 'true';
  
  // Extract Parent
  const parentMatch = block.match(/Parent\s*:\s*["']([^"']+)["']/);
  if (parentMatch) model.parent = parentMatch[1];
  
  // Extract Protected
  const protectedMatch = block.match(/Protected\s*:\s*(true|false)/i);
  if (protectedMatch) model.protected = protectedMatch[1].toLowerCase() === 'true';
  
  // Extract Categories
  const categoriesMatch = block.match(/Categories\s*:\s*\[([^\]]+)\]/);
  if (categoriesMatch) {
    model.categories = categoriesMatch[1]
      .split(',')
      .map(c => c.trim().replace(/["']/g, ''))
      .filter(Boolean);
  }
  
  // Extract Layers from ToLayerMap([...])
  const layersMatch = block.match(/Layers\s*:\s*ToLayerMap\s*\(\s*\[([^\]]+(?:\{[^}]*\}[^\]]*)*)\]\s*\)/s);
  if (layersMatch) {
    model.layers = parseLayersBlock(layersMatch[1]);
  }
  
  return model as ParsedModel;
}

/**
 * Parse layers array from ToLayerMap([...])
 */
function parseLayersBlock(layersStr: string): ParsedModel['layers'] {
  const layers: ParsedModel['layers'] = [];
  
  // Split by layer objects (look for opening braces)
  const layerBlocks = [];
  let currentBlock = '';
  let braceCount = 0;
  
  for (let i = 0; i < layersStr.length; i++) {
    const char = layersStr[i];
    if (char === '{') {
      if (braceCount === 0) currentBlock = '';
      braceCount++;
    }
    if (braceCount > 0) {
      currentBlock += char;
    }
    if (char === '}') {
      braceCount--;
      if (braceCount === 0) {
        layerBlocks.push(currentBlock);
      }
    }
  }
  
  for (const layerBlock of layerBlocks) {
    const layer = parseLayerObject(layerBlock);
    if (layer) {
      layers.push(layer);
    }
  }
  
  return layers;
}

/**
 * Parse a single layer object
 */
function parseLayerObject(layerStr: string): ParsedModel['layers'][number] | null {
  const layer: Partial<ParsedModel['layers'][number]> = {};
  
  // Extract Name
  const nameMatch = layerStr.match(/Name\s*:\s*["']([^"']+)["']/);
  if (!nameMatch) return null;
  layer.name = nameMatch[1];
  
  // Extract Sprite (optional, defaults to Name)
  const spriteMatch = layerStr.match(/Sprite\s*:\s*["']([^"']+)["']/);
  layer.sprite = spriteMatch ? spriteMatch[1] : layer.name;
  
  // Extract Layer
  const layerNameMatch = layerStr.match(/Layer\s*:\s*["']([^"']+)["']/);
  if (!layerNameMatch) return null;
  layer.layer = layerNameMatch[1];
  
  // Extract Pri (priority)
  const priMatch = layerStr.match(/Pri\s*:\s*([\d.]+)/);
  if (priMatch) layer.priority = parseFloat(priMatch[1]);
  
  // Extract NoOverride
  const noOverrideMatch = layerStr.match(/NoOverride\s*:\s*(true|false)/i);
  if (noOverrideMatch) layer.noOverride = noOverrideMatch[1].toLowerCase() === 'true';
  
  // Extract TieToLayer
  const tieToLayerMatch = layerStr.match(/TieToLayer\s*:\s*["']([^"']+)["']/);
  if (tieToLayerMatch) layer.tieToLayer = tieToLayerMatch[1];
  
  // Extract InheritColor
  const inheritColorMatch = layerStr.match(/InheritColor\s*:\s*["']([^"']+)["']/);
  if (inheritColorMatch) layer.inheritColor = inheritColorMatch[1];
  
  return layer as ParsedModel['layers'][number];
}

/**
 * Extract addTextKey() or TextKey definitions
 */
export function parseTextKeys(ksContent: string): ParsedTextKey[] {
  const textKeys: ParsedTextKey[] = [];
  
  // Method 1: addTextKey(key, text) function calls
  const functionRegex = /addTextKey\s*\(\s*["']([^"']+)["']\s*,\s*["']([^"']+)["']\s*\)/g;
  let match;
  while ((match = functionRegex.exec(ksContent)) !== null) {
    textKeys.push({
      key: match[1],
      text: match[2]
    });
  }
  
  // Method 2: const textKeys = { ... } object
  const objectRegex = /(?:const|var|let)\s+textKeys\s*=\s*\{([^}]+)\}/s;
  const objectMatch = ksContent.match(objectRegex);
  if (objectMatch) {
    const content = objectMatch[1];
    const pairRegex = /["']([^"']+)["']\s*:\s*["']([^"']+)["']/g;
    let pairMatch;
    while ((pairMatch = pairRegex.exec(content)) !== null) {
      textKeys.push({
        key: pairMatch[1],
        text: pairMatch[2]
      });
    }
  }
  
  return textKeys;
}

/**
 * Convert parsed model to editor ModelDef (without IDs)
 */
export function convertToModelDef(parsed: ParsedModel): { 
  name: string;
  folder: string;
  group: string;
  topLevel: boolean;
  restraint: boolean;
  categories: string[];
  addPose: string[];
  layers: Array<{
    name: string;
    sprite: string;
    folder: string;
    layer: string;
    priority: number;
    offsetX: number;
    offsetY: number;
  }>;
} {
  return {
    name: parsed.name,
    folder: parsed.folder || parsed.name,
    group: parsed.parent || 'Accessories', // Default group
    topLevel: parsed.topLevel ?? false,
    restraint: false,
    categories: parsed.categories || ['Accessories'],
    addPose: parsed.addPose || [],
    layers: parsed.layers.map(layer => ({
      name: layer.name,
      sprite: layer.sprite || layer.name,
      folder: parsed.folder || parsed.name,
      layer: layer.layer,
      priority: layer.priority ?? 1,
      offsetX: layer.offsetX ?? 0,
      offsetY: layer.offsetY ?? 0,
    }))
  };
}

/**
 * Convert parsed text key to editor TextKeyDef
 */
export function convertToTextKeyDef(parsed: ParsedTextKey): Omit<TextKeyDef, 'id'> {
  return {
    key: parsed.key,
    text: parsed.text
  };
}
