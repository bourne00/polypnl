// ============================================
// Font Configuration - 20+ Popular Fonts
// ============================================

import type { FontOption } from '../types';

export const FONT_OPTIONS: FontOption[] = [
  // Sans-serif fonts
  { family: 'Inter', label: 'Inter', category: 'sans-serif', googleFont: true, weights: [400, 500, 600, 700] },
  { family: 'Roboto', label: 'Roboto', category: 'sans-serif', googleFont: true, weights: [400, 500, 700] },
  { family: 'Poppins', label: 'Poppins', category: 'sans-serif', googleFont: true, weights: [400, 500, 600, 700] },
  { family: 'Montserrat', label: 'Montserrat', category: 'sans-serif', googleFont: true, weights: [400, 500, 600, 700] },
  { family: 'Lato', label: 'Lato', category: 'sans-serif', googleFont: true, weights: [400, 700] },
  { family: 'Open Sans', label: 'Open Sans', category: 'sans-serif', googleFont: true, weights: [400, 600, 700] },
  { family: 'Nunito', label: 'Nunito', category: 'sans-serif', googleFont: true, weights: [400, 600, 700] },
  { family: 'Raleway', label: 'Raleway', category: 'sans-serif', googleFont: true, weights: [400, 500, 600, 700] },
  { family: 'PT Sans', label: 'PT Sans', category: 'sans-serif', googleFont: true, weights: [400, 700] },
  { family: 'Fira Sans', label: 'Fira Sans', category: 'sans-serif', googleFont: true, weights: [400, 500, 600, 700] },
  { family: 'Source Sans Pro', label: 'Source Sans Pro', category: 'sans-serif', googleFont: true, weights: [400, 600, 700] },
  { family: 'IBM Plex Sans', label: 'IBM Plex Sans', category: 'sans-serif', googleFont: true, weights: [400, 500, 600, 700] },
  { family: 'Josefin Sans', label: 'Josefin Sans', category: 'sans-serif', googleFont: true, weights: [400, 500, 600, 700] },
  { family: 'Space Grotesk', label: 'Space Grotesk', category: 'sans-serif', googleFont: true, weights: [400, 500, 600, 700] },
  { family: 'DM Sans', label: 'DM Sans', category: 'sans-serif', googleFont: true, weights: [400, 500, 700] },
  { family: 'Outfit', label: 'Outfit', category: 'sans-serif', googleFont: true, weights: [400, 500, 600, 700] },
  
  // Display fonts
  { family: 'Comfortaa', label: 'Comfortaa', category: 'display', googleFont: true, weights: [400, 500, 600, 700] },
  { family: 'Righteous', label: 'Righteous', category: 'display', googleFont: true, weights: [400] },
  { family: 'Bebas Neue', label: 'Bebas Neue', category: 'display', googleFont: true, weights: [400] },
  
  // Serif fonts
  { family: 'Merriweather', label: 'Merriweather', category: 'serif', googleFont: true, weights: [400, 700] },
  { family: 'Playfair Display', label: 'Playfair Display', category: 'serif', googleFont: true, weights: [400, 500, 600, 700] },
  { family: 'Lora', label: 'Lora', category: 'serif', googleFont: true, weights: [400, 500, 600, 700] },
  
  // Monospace
  { family: 'JetBrains Mono', label: 'JetBrains Mono', category: 'monospace', googleFont: true, weights: [400, 500, 700] },
  { family: 'Fira Code', label: 'Fira Code', category: 'monospace', googleFont: true, weights: [400, 500, 700] },
  
  // System fonts (no Google Font loading needed)
  { family: '-apple-system, BlinkMacSystemFont, "SF Pro Display"', label: 'SF Pro / System', category: 'sans-serif', googleFont: false, weights: [400, 500, 600, 700] },
  { family: '"Helvetica Neue", Helvetica', label: 'Helvetica Neue', category: 'sans-serif', googleFont: false, weights: [400, 500, 700] },
  { family: 'Avenir Next, Avenir', label: 'Avenir Next', category: 'sans-serif', googleFont: false, weights: [400, 500, 600, 700] },
];

export const DEFAULT_FONT = FONT_OPTIONS[0]; // Inter

export function getFontByFamily(family: string): FontOption | undefined {
  return FONT_OPTIONS.find(f => f.family === family);
}

export function getGoogleFonts(): FontOption[] {
  return FONT_OPTIONS.filter(f => f.googleFont);
}

export function getFontCategories(): string[] {
  return Array.from(new Set(FONT_OPTIONS.map(f => f.category)));
}

