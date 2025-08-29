// Converts cm to inches; 1 inch = 2.54 cm.
export const cmToIn = (cm: number): number => cm / 2.54;

// Converts inches to cm.
export const inToCm = (inches: number): number => inches * 2.54;

// Converts cm to pixels for screen or print (dpi configurable).
export const cmToPx = (cm: number, dpi = 96): number => (cm / 2.54) * dpi;

// Converts pixels to cm.
export const pxToCm = (px: number, dpi = 96): number => (px / dpi) * 2.54;
