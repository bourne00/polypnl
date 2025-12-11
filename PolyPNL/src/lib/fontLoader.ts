// ============================================
// Font Loading Utility
// ============================================

import { FONT_OPTIONS } from './fonts';

const loadedFonts = new Set<string>();

/**
 * Build Google Fonts URL for a specific font
 */
function buildGoogleFontUrl(family: string, weights: number[]): string {
  const encodedFamily = family.replace(/ /g, '+');
  const weightsStr = weights.join(';');
  return `https://fonts.googleapis.com/css2?family=${encodedFamily}:wght@${weightsStr}&display=swap`;
}

/**
 * Load a Google Font dynamically
 */
export async function loadGoogleFont(family: string): Promise<void> {
  // Check if already loaded
  if (loadedFonts.has(family)) {
    return;
  }

  // Find font config
  const fontConfig = FONT_OPTIONS.find(f => f.family === family);
  if (!fontConfig || !fontConfig.googleFont) {
    // System font or not found, skip loading
    loadedFonts.add(family);
    return;
  }

  // Create link element
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = buildGoogleFontUrl(family, fontConfig.weights);
  
  // Wait for font to load
  return new Promise((resolve, reject) => {
    link.onload = () => {
      loadedFonts.add(family);
      resolve();
    };
    link.onerror = () => {
      console.warn(`Failed to load font: ${family}`);
      loadedFonts.add(family); // Mark as loaded to prevent retries
      resolve(); // Resolve anyway to not block
    };
    document.head.appendChild(link);
  });
}

/**
 * Load multiple fonts at once
 */
export async function loadFonts(families: string[]): Promise<void> {
  await Promise.all(families.map(loadGoogleFont));
}

/**
 * Preload common fonts
 */
export async function preloadCommonFonts(): Promise<void> {
  const commonFonts = ['Inter', 'Poppins', 'Roboto', 'Montserrat'];
  await loadFonts(commonFonts);
}

/**
 * Ensure all fonts are loaded before export
 */
export async function ensureFontsLoaded(): Promise<void> {
  try {
    await document.fonts.ready;
  } catch (e) {
    console.warn('Font loading check failed:', e);
  }
}

/**
 * Check if a font is loaded
 */
export function isFontLoaded(family: string): boolean {
  return loadedFonts.has(family) || document.fonts.check(`12px "${family}"`);
}

/**
 * Get list of loaded fonts
 */
export function getLoadedFonts(): string[] {
  return Array.from(loadedFonts);
}

