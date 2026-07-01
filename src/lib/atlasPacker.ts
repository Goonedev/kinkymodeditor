export interface AtlasSpriteInput {
  id: string;
  name: string;
  path: string;
  image: HTMLImageElement;
  width: number;
  height: number;
  trimmed: boolean;
  trimOffsetX: number;
  trimOffsetY: number;
  sourceWidth: number;
  sourceHeight: number;
}

export interface AtlasPackOptions {
  maxWidth: number;
  maxHeight: number;
  padding: number;
  sourceWidth: number;
  sourceHeight: number;
  trimTransparency: boolean;
  atlasName: string;
}

export interface PackedAtlas {
  name: string;
  width: number;
  height: number;
  canvas: HTMLCanvasElement;
  json: AtlasJson;
  pngBlob: Blob;
  jsonBlob: Blob;
}

export interface AtlasJson {
  frames: Record<string, AtlasFrame>;
  meta: {
    app: string;
    version: string;
    image: string;
    format: string;
    size: { w: number; h: number };
    scale: number;
  };
}

interface AtlasFrame {
  frame: { x: number; y: number; w: number; h: number };
  rotated: boolean;
  trimmed: boolean;
  spriteSourceSize: { x: number; y: number; w: number; h: number };
  sourceSize: { w: number; h: number };
  pivot: { x: number; y: number };
}

interface PackRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

const DEFAULT_OPTIONS: AtlasPackOptions = {
  maxWidth: 2048,
  maxHeight: 2048,
  padding: 2,
  sourceWidth: 641,
  sourceHeight: 664,
  trimTransparency: true,
  atlasName: 'texture-0',
};

export function loadImageFromFile(file: File): Promise<{ image: HTMLImageElement; dataUrl: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      const img = new Image();
      img.onload = () => resolve({ image: img, dataUrl });
      img.onerror = () => reject(new Error(`Image load failed: ${file.name}`));
      img.src = dataUrl;
    };
    reader.onerror = () => reject(new Error(`File read failed: ${file.name}`));
    reader.readAsDataURL(file);
  });
}

function detectTrimBounds(
  image: HTMLImageElement,
  sourceWidth: number,
  sourceHeight: number
): { trimmed: boolean; x: number; y: number; w: number; h: number } {
  const canvas = document.createElement('canvas');
  canvas.width = image.width;
  canvas.height = image.height;
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(image, 0, 0);
  const { data, width, height } = ctx.getImageData(0, 0, canvas.width, canvas.height);

  let minX = width;
  let minY = height;
  let maxX = 0;
  let maxY = 0;
  let hasAlpha = false;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const alpha = data[(y * width + x) * 4 + 3];
      if (alpha > 8) {
        hasAlpha = true;
        minX = Math.min(minX, x);
        minY = Math.min(minY, y);
        maxX = Math.max(maxX, x);
        maxY = Math.max(maxY, y);
      }
    }
  }

  if (!hasAlpha) {
    return { trimmed: false, x: 0, y: 0, w: image.width, h: image.height };
  }

  const w = maxX - minX + 1;
  const h = maxY - minY + 1;
  const trimmed = w < image.width || h < image.height || image.width < sourceWidth || image.height < sourceHeight;

  const offsetX = image.width === sourceWidth && image.height === sourceHeight
    ? minX
    : Math.round((sourceWidth - image.width) / 2 + minX);

  const offsetY = image.width === sourceWidth && image.height === sourceHeight
    ? minY
    : Math.round((sourceHeight - image.height) / 2 + minY);

  return { trimmed, x: offsetX, y: offsetY, w, h };
}

export async function prepareSprites(
  files: File[],
  options: Partial<AtlasPackOptions> = {}
): Promise<AtlasSpriteInput[]> {
  const opts = { ...DEFAULT_OPTIONS, ...options };
  const sprites: AtlasSpriteInput[] = [];

  for (const file of files) {
    if (!file.type.startsWith('image/') && !file.name.toLowerCase().endsWith('.png')) continue;

    const { image } = await loadImageFromFile(file);
    const path = suggestSpritePath(file.name);
    const bounds = opts.trimTransparency
      ? detectTrimBounds(image, opts.sourceWidth, opts.sourceHeight)
      : { trimmed: false, x: 0, y: 0, w: image.width, h: image.height };

    sprites.push({
      id: crypto.randomUUID(),
      name: file.name,
      path,
      image,
      width: bounds.w,
      height: bounds.h,
      trimmed: bounds.trimmed,
      trimOffsetX: bounds.x,
      trimOffsetY: bounds.y,
      sourceWidth: opts.sourceWidth,
      sourceHeight: opts.sourceHeight,
    });
  }

  return sprites;
}

function suggestSpritePath(fileName: string): string {
  const base = fileName.replace(/\.png$/i, '');
  if (fileName.includes('/')) return fileName;
  return `Models/${base}/${fileName}`;
}

function shelfPack(
  sprites: AtlasSpriteInput[],
  maxWidth: number,
  maxHeight: number,
  padding: number
): { placements: (AtlasSpriteInput & PackRect)[]; atlasWidth: number; atlasHeight: number } | null {
  const sorted = [...sprites].sort((a, b) => b.height - a.height || b.width - a.width);
  const placements: (AtlasSpriteInput & PackRect)[] = [];

  let x = padding;
  let y = padding;
  let rowHeight = 0;
  let atlasWidth = padding;
  let atlasHeight = padding;

  for (const sprite of sorted) {
    const w = sprite.width + padding;
    const h = sprite.height + padding;

    if (x + w + padding > maxWidth) {
      x = padding;
      y += rowHeight;
      rowHeight = 0;
    }

    if (y + h + padding > maxHeight) {
      return null;
    }

    placements.push({ ...sprite, x, y, w: sprite.width, h: sprite.height });
    x += w;
    rowHeight = Math.max(rowHeight, h);
    atlasWidth = Math.max(atlasWidth, x);
    atlasHeight = Math.max(atlasHeight, y + h);
  }

  atlasWidth = nextPowerOfTwo(Math.min(atlasWidth + padding, maxWidth));
  atlasHeight = nextPowerOfTwo(Math.min(atlasHeight + padding, maxHeight));

  return { placements, atlasWidth, atlasHeight };
}

function nextPowerOfTwo(n: number): number {
  let p = 1;
  while (p < n) p <<= 1;
  return Math.max(p, 64);
}

function buildAtlasJson(
  placements: (AtlasSpriteInput & PackRect)[],
  atlasWidth: number,
  atlasHeight: number,
  imageName: string
): AtlasJson {
  const frames: Record<string, AtlasFrame> = {};

  for (const p of placements) {
    frames[p.path] = {
      frame: { x: p.x, y: p.y, w: p.w, h: p.h },
      rotated: false,
      trimmed: p.trimmed,
      spriteSourceSize: {
        x: p.trimOffsetX,
        y: p.trimOffsetY,
        w: p.w,
        h: p.h,
      },
      sourceSize: { w: p.sourceWidth, h: p.sourceHeight },
      pivot: { x: 0.5, y: 0.5 },
    };
  }

  return {
    frames,
    meta: {
      app: 'KinkyEditor Atlas Packer',
      version: '1.0',
      image: imageName,
      format: 'RGBA8888',
      size: { w: atlasWidth, h: atlasHeight },
      scale: 1,
    },
  };
}

function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Atlas PNG creation failed'));
    }, 'image/png');
  });
}

export async function packAtlas(
  sprites: AtlasSpriteInput[],
  options: Partial<AtlasPackOptions> = {}
): Promise<PackedAtlas[]> {
  const opts = { ...DEFAULT_OPTIONS, ...options };
  if (sprites.length === 0) throw new Error('At least one sprite required');

  const atlases: PackedAtlas[] = [];
  let remaining = [...sprites];
  let pageIndex = 0;

  while (remaining.length > 0) {
    const baseName = opts.atlasName.replace(/\d+$/, '') || 'texture';
    const pageName = pageIndex === 0 && remaining.length === sprites.length
      ? opts.atlasName
      : `${baseName}-${pageIndex}`;

    const packed = shelfPack(remaining, opts.maxWidth, opts.maxHeight, opts.padding);
    if (!packed) {
      if (remaining.length === sprites.length) {
        throw new Error('Sprites don\'t fit in atlas size — increase max size or reduce sprite count');
      }
      const batch = remaining.slice(0, Math.ceil(remaining.length / 2));
      const retry = shelfPack(batch, opts.maxWidth, opts.maxHeight, opts.padding);
      if (!retry) throw new Error('Atlas packing failed');
      remaining = remaining.filter((s) => !batch.includes(s));
      const imageName = `${pageName}.png`;
      const json = buildAtlasJson(retry.placements, retry.atlasWidth, retry.atlasHeight, imageName);
      const canvas = document.createElement('canvas');
      canvas.width = retry.atlasWidth;
      canvas.height = retry.atlasHeight;
      const ctx = canvas.getContext('2d')!;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const p of retry.placements) {
        if (p.trimmed) {
          const sx = p.trimOffsetX - (p.image.width === p.sourceWidth ? p.trimOffsetX : 0);
          const sy = p.trimOffsetY - (p.image.height === p.sourceHeight ? p.trimOffsetY : 0);
          ctx.drawImage(p.image, sx, sy, p.width, p.height, p.x, p.y, p.width, p.height);
        } else {
          ctx.drawImage(p.image, p.x, p.y, p.width, p.height);
        }
      }
      const pngBlob = await canvasToBlob(canvas);
      const jsonBlob = new Blob([JSON.stringify(json, null, 2)], { type: 'application/json' });
      atlases.push({ name: pageName, width: retry.atlasWidth, height: retry.atlasHeight, canvas, json, pngBlob, jsonBlob });
      pageIndex++;
      continue;
    }

    const placedIds = new Set(packed.placements.map((p) => p.id));
    remaining = remaining.filter((s) => !placedIds.has(s.id));

    const imageName = `${pageName}.png`;
    const json = buildAtlasJson(packed.placements, packed.atlasWidth, packed.atlasHeight, imageName);
    const canvas = document.createElement('canvas');
    canvas.width = packed.atlasWidth;
    canvas.height = packed.atlasHeight;
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (const p of packed.placements) {
      const trimCanvas = document.createElement('canvas');
      trimCanvas.width = p.width;
      trimCanvas.height = p.height;
      const trimCtx = trimCanvas.getContext('2d')!;

      if (p.trimmed && p.image.width === p.sourceWidth && p.image.height === p.sourceHeight) {
        trimCtx.drawImage(
          p.image,
          p.trimOffsetX, p.trimOffsetY, p.width, p.height,
          0, 0, p.width, p.height
        );
      } else {
        trimCtx.drawImage(p.image, 0, 0, p.width, p.height);
      }
      ctx.drawImage(trimCanvas, p.x, p.y);
    }

    const pngBlob = await canvasToBlob(canvas);
    const jsonBlob = new Blob([JSON.stringify(json, null, 2)], { type: 'application/json' });
    atlases.push({
      name: pageName,
      width: packed.atlasWidth,
      height: packed.atlasHeight,
      canvas,
      json,
      pngBlob,
      jsonBlob,
    });
    pageIndex++;
  }

  return atlases;
}

export function downloadAtlasFiles(atlas: PackedAtlas) {
  const pngUrl = URL.createObjectURL(atlas.pngBlob);
  const jsonUrl = URL.createObjectURL(atlas.jsonBlob);

  const pngLink = document.createElement('a');
  pngLink.href = pngUrl;
  pngLink.download = `${atlas.name}.png`;
  pngLink.click();

  setTimeout(() => {
    const jsonLink = document.createElement('a');
    jsonLink.href = jsonUrl;
    jsonLink.download = `${atlas.name}.json`;
    jsonLink.click();
    URL.revokeObjectURL(pngUrl);
    URL.revokeObjectURL(jsonUrl);
  }, 200);
}
