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
  designCm: { width: number; height: number },
  paperKey: keyof typeof PAPER_SIZES_CM,
  orientation: 'portrait' | 'landscape'
) {
  if (!designCm.width || !designCm.height) {
    return { cols: 0, rows: 0, total: 0 };
  }
  const paperCm = PAPER_SIZES_CM[paperKey];
  const paperWidth = orientation === 'portrait' ? paperCm.width : paperCm.height;
  const paperHeight = orientation === 'portrait' ? paperCm.height : paperCm.width;

  console.log('--- Inside calculateCopies ---');
  console.log(`Input Design (cm): ${designCm.width.toFixed(2)} x ${designCm.height.toFixed(2)}`);
  console.log(`Input Paper (cm): ${paperWidth.toFixed(2)} x ${paperHeight.toFixed(2)}`);


  // Calculation for portrait orientation of the design
  const colsPortrait = Math.floor(paperWidth / designCm.width);
  const rowsPortrait = Math.floor(paperHeight / designCm.height);
  const totalPortrait = colsPortrait * rowsPortrait;

  // Calculation for landscape orientation of the design
  const colsLandscape = Math.floor(paperWidth / designCm.height);
  const rowsLandscape = Math.floor(paperHeight / designCm.width);
  const totalLandscape = colsLandscape * rowsLandscape;

  console.log(`Portrait fit: ${colsPortrait} cols x ${rowsPortrait} rows = ${totalPortrait} copies`);
  console.log(`Landscape fit: ${colsLandscape} cols x ${rowsLandscape} rows = ${totalLandscape} copies`);

  // Use the orientation that yields more copies
  if (totalPortrait > totalLandscape) {
    return { cols: colsPortrait, rows: rowsPortrait, total: totalPortrait };
  } else {
    return { cols: colsLandscape, rows: rowsLandscape, total: totalLandscape };
  }
}
