import { inToCm } from './conversions';

// Dimensions in inches
export const PAPER_SIZES_IN = {
  letter: { width: 8.5, height: 11, name: 'Letter' },
  tabloid: { width: 11, height: 17, name: 'Tabloid' },
  a4: { width: 8.27, height: 11.69, name: 'A4' },
  a3: { width: 11.69, height: 16.54, name: 'A3' },
};

export const PAPER_SIZES_CM = Object.fromEntries(
  Object.entries(PAPER_SIZES_IN).map(([key, { width, height, name }]) => [
    key,
    { width: inToCm(width), height: inToCm(height), name },
  ])
) as Record<keyof typeof PAPER_SIZES_IN, { width: number; height: number; name: string }>;

export function calculateCopies(
  lienzoCm: { width: number; height: number },
  paperKey: keyof typeof PAPER_SIZES_CM,
  orientation: 'portrait' | 'landscape'
) {
  if (!lienzoCm.width || !lienzoCm.height) {
    return { cols: 0, rows: 0, total: 0 };
  }
  const paperCm = PAPER_SIZES_CM[paperKey];
  const paperWidth = orientation === 'portrait' ? paperCm.width : paperCm.height;
  const paperHeight = orientation === 'portrait' ? paperCm.height : paperCm.width;

  const cols = Math.floor(paperWidth / lienzoCm.width);
  const rows = Math.floor(paperHeight / lienzoCm.height);

  return { cols, rows, total: cols * rows };
}
