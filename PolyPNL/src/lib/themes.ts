// ============================================
// Theme Presets - 12 Beautiful Themes
// ============================================

import type { ThemePreset } from '../types';

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: 'sky-light',
    name: 'Sky Light',
    accentColor: '#3B82F6',
    backgroundColor: '#FFFFFF',
    textColor: '#1F2937',
    secondaryTextColor: '#6B7280',
    cardBackground: '#FFFFFF',
    overlayColor: '#FFFFFF',
  },
  {
    id: 'midnight',
    name: 'Midnight',
    accentColor: '#8B5CF6',
    backgroundColor: '#0F172A',
    textColor: '#F8FAFC',
    secondaryTextColor: '#94A3B8',
    cardBackground: '#1E293B',
    overlayColor: '#0F172A',
  },
  {
    id: 'emerald-fresh',
    name: 'Emerald Fresh',
    accentColor: '#10B981',
    backgroundColor: '#ECFDF5',
    textColor: '#064E3B',
    secondaryTextColor: '#047857',
    cardBackground: '#FFFFFF',
    overlayColor: '#ECFDF5',
  },
  {
    id: 'sunset-warm',
    name: 'Sunset Warm',
    accentColor: '#F97316',
    backgroundColor: '#FFFBEB',
    textColor: '#78350F',
    secondaryTextColor: '#B45309',
    cardBackground: '#FFFFFF',
    overlayColor: '#FFFBEB',
  },
  {
    id: 'rose-soft',
    name: 'Rose Soft',
    accentColor: '#EC4899',
    backgroundColor: '#FDF2F8',
    textColor: '#831843',
    secondaryTextColor: '#BE185D',
    cardBackground: '#FFFFFF',
    overlayColor: '#FDF2F8',
  },
  {
    id: 'carbon-dark',
    name: 'Carbon Dark',
    accentColor: '#22D3EE',
    backgroundColor: '#18181B',
    textColor: '#FAFAFA',
    secondaryTextColor: '#A1A1AA',
    cardBackground: '#27272A',
    overlayColor: '#18181B',
  },
  {
    id: 'ocean-deep',
    name: 'Ocean Deep',
    accentColor: '#06B6D4',
    backgroundColor: '#0C4A6E',
    textColor: '#F0F9FF',
    secondaryTextColor: '#BAE6FD',
    cardBackground: '#075985',
    overlayColor: '#0C4A6E',
  },
  {
    id: 'forest-calm',
    name: 'Forest Calm',
    accentColor: '#84CC16',
    backgroundColor: '#1A2E05',
    textColor: '#F7FEE7',
    secondaryTextColor: '#BEF264',
    cardBackground: '#365314',
    overlayColor: '#1A2E05',
  },
  {
    id: 'lavender-dream',
    name: 'Lavender Dream',
    accentColor: '#A78BFA',
    backgroundColor: '#F5F3FF',
    textColor: '#4C1D95',
    secondaryTextColor: '#7C3AED',
    cardBackground: '#FFFFFF',
    overlayColor: '#F5F3FF',
  },
  {
    id: 'slate-pro',
    name: 'Slate Pro',
    accentColor: '#64748B',
    backgroundColor: '#F8FAFC',
    textColor: '#0F172A',
    secondaryTextColor: '#475569',
    cardBackground: '#FFFFFF',
    overlayColor: '#F8FAFC',
  },
  {
    id: 'neon-nights',
    name: 'Neon Nights',
    accentColor: '#F43F5E',
    backgroundColor: '#0A0A0A',
    textColor: '#FFFFFF',
    secondaryTextColor: '#FB7185',
    cardBackground: '#171717',
    overlayColor: '#0A0A0A',
  },
  {
    id: 'polymarket',
    name: 'Polymarket',
    accentColor: '#5B21B6',
    backgroundColor: '#FAFAF9',
    textColor: '#1C1917',
    secondaryTextColor: '#57534E',
    cardBackground: '#FFFFFF',
    overlayColor: '#FAFAF9',
  },
];

export const DEFAULT_THEME = THEME_PRESETS[0]; // Sky Light

export function getThemeById(id: string): ThemePreset | undefined {
  return THEME_PRESETS.find(t => t.id === id);
}

export function isDarkTheme(theme: ThemePreset): boolean {
  // Simple heuristic: check if background is dark
  const hex = theme.backgroundColor.replace('#', '');
  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance < 0.5;
}

