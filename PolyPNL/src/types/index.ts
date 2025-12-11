// ============================================
// Core Data Models for Prediction Markets
// ============================================

export interface MarketOption {
  id: string;
  label: string;
  code?: string;
  color?: string;
  iconUrl?: string;
}

export interface Market {
  id: string;
  question: string;
  options: MarketOption[];
  resolved?: boolean;
  resolvedOptionId?: string;
  createdAt: number;
  updatedAt: number;
}

export interface Trade {
  id: string;
  marketId: string;
  optionId: string;
  entryPrice: number;
  currentPrice?: number;
  exitPrice?: number;
  shares: number;
  direction?: 'long' | 'short';
  resolved?: boolean;
  resolvedValue?: number; // 0 or 1
}

export interface Position {
  trade: Trade;
  option: MarketOption;
  profit: number;
  roi: number;
  isResolved: boolean;
}

// ============================================
// Card Configuration Types
// ============================================

export interface BackgroundConfig {
  type: 'color' | 'image' | 'gradient';
  color?: string;
  imageUrl?: string;
  imageDataUrl?: string;
  gradient?: {
    from: string;
    to: string;
    direction: number;
  };
  opacity: number;
  blur: number;
  scale: number;
  position: { x: number; y: number };
}

export interface CropArea {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ImageConfig {
  dataUrl: string;
  naturalWidth: number;
  naturalHeight: number;
  cropArea?: CropArea;
  zoom: number;
}

export interface OverlayConfig {
  enabled: boolean;
  color: string;
  alpha: number;
  gradientEnabled: boolean;
  gradientDirection: 'top' | 'bottom' | 'left' | 'right';
}

export interface FontConfig {
  family: string;
  size: number;
  weight: number;
  color: string;
  letterSpacing: number;
}

export interface TextShadowConfig {
  enabled: boolean;
  color: string;
  blur: number;
  offsetX: number;
  offsetY: number;
}

export interface CardStyle {
  borderRadius: number;
  shadow: 'none' | 'soft' | 'medium' | 'strong';
  padding: number;
  border?: {
    width: number;
    color: string;
  };
}

export interface VisibilityConfig {
  username: boolean;
  badges: boolean;
  icons: boolean;
  marketQuestion: boolean;
  entryPrice: boolean;
  currentPrice: boolean;
  shares: boolean;
  profit: boolean;
  roi: boolean;
  probabilityBar: boolean;
  timestamp: boolean;
  customLabel: boolean;
}

export interface CardConfig {
  id: string;
  name: string;
  
  // Dimensions
  width: number;
  height: number;
  aspectRatio: string;
  lockAspectRatio: boolean;
  
  // Background
  background: BackgroundConfig;
  
  // Overlay
  overlay: OverlayConfig;
  
  // Typography
  titleFont: FontConfig;
  bodyFont: FontConfig;
  numberFont: FontConfig;
  textShadow: TextShadowConfig;
  
  // Style
  style: CardStyle;
  
  // Theme
  accentColor: string;
  secondaryColor: string;
  
  // Visibility
  visibility: VisibilityConfig;
  
  // Content
  username: string;
  customLabel: string;
  
  // Metadata
  createdAt: number;
  updatedAt: number;
}

// ============================================
// Export Types
// ============================================

export type ExportFormat = 'png' | 'jpg' | 'svg' | 'pdf';

export interface ExportOptions {
  format: ExportFormat;
  scale: number;
  quality: number; // 0-1 for JPG
  filename: string;
  compatibilityMode: boolean;
}

// ============================================
// Theme Types
// ============================================

export interface ThemePreset {
  id: string;
  name: string;
  accentColor: string;
  backgroundColor: string;
  textColor: string;
  secondaryTextColor: string;
  cardBackground: string;
  overlayColor: string;
}

// ============================================
// Font Types
// ============================================

export interface FontOption {
  family: string;
  label: string;
  category: 'sans-serif' | 'serif' | 'display' | 'monospace';
  googleFont?: boolean;
  weights: number[];
}

// ============================================
// Gallery Types
// ============================================

export interface GalleryItem {
  id: string;
  name: string;
  thumbnail: string;
  config: CardConfig;
  market: Market;
  trades: Trade[];
  createdAt: number;
}

// ============================================
// Aspect Ratio Presets
// ============================================

export interface AspectRatioPreset {
  id: string;
  label: string;
  ratio: string;
  width: number;
  height: number;
}

export const ASPECT_RATIO_PRESETS: AspectRatioPreset[] = [
  { id: '1:1', label: 'Square (1:1)', ratio: '1:1', width: 1080, height: 1080 },
  { id: '4:3', label: 'Standard (4:3)', ratio: '4:3', width: 1200, height: 900 },
  { id: '3:2', label: 'Photo (3:2)', ratio: '3:2', width: 1200, height: 800 },
  { id: '16:9', label: 'Widescreen (16:9)', ratio: '16:9', width: 1920, height: 1080 },
  { id: '9:16', label: 'Story (9:16)', ratio: '9:16', width: 1080, height: 1920 },
  { id: 'twitter', label: 'Twitter Header', ratio: '3:1', width: 1500, height: 500 },
  { id: 'custom', label: 'Custom', ratio: 'custom', width: 800, height: 600 },
];
