// ============================================
// Zustand Store with localStorage Persistence
// ============================================

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';
import type {
  Market,
  MarketOption,
  Trade,
  CardConfig,
  GalleryItem,
  ThemePreset,
  ImageConfig,
} from '../types';
import { DEFAULT_THEME, THEME_PRESETS } from '../lib/themes';
import { DEFAULT_FONT } from '../lib/fonts';

// ============================================
// Default Card Configuration
// ============================================

const createDefaultCardConfig = (): CardConfig => ({
  id: uuidv4(),
  name: 'Untitled Card',
  
  // Dimensions
  width: 800,
  height: 600,
  aspectRatio: '4:3',
  lockAspectRatio: true,
  
  // Background
  background: {
    type: 'color',
    color: '#FFFFFF',
    opacity: 1,
    blur: 0,
    scale: 1,
    position: { x: 50, y: 50 },
  },
  
  // Overlay
  overlay: {
    enabled: false,
    color: '#000000',
    alpha: 0.3,
    gradientEnabled: false,
    gradientDirection: 'bottom',
  },
  
  // Typography
  titleFont: {
    family: DEFAULT_FONT.family,
    size: 24,
    weight: 600,
    color: '#1F2937',
    letterSpacing: -0.5,
  },
  bodyFont: {
    family: DEFAULT_FONT.family,
    size: 16,
    weight: 400,
    color: '#4B5563',
    letterSpacing: 0,
  },
  numberFont: {
    family: DEFAULT_FONT.family,
    size: 36,
    weight: 700,
    color: '#1F2937',
    letterSpacing: -1,
  },
  textShadow: {
    enabled: false,
    color: 'rgba(0,0,0,0.5)',
    blur: 4,
    offsetX: 0,
    offsetY: 2,
  },
  
  // Style
  style: {
    borderRadius: 16,
    shadow: 'medium',
    padding: 32,
  },
  
  // Theme
  accentColor: '#3B82F6',
  secondaryColor: '#60A5FA',
  
  // Visibility
  visibility: {
    username: true,
    badges: true,
    icons: true,
    marketQuestion: true,
    entryPrice: true,
    currentPrice: true,
    shares: true,
    profit: true,
    roi: true,
    probabilityBar: true,
    timestamp: false,
    customLabel: false,
  },
  
  // Content
  username: '@trader',
  customLabel: '',
  
  // Metadata
  createdAt: Date.now(),
  updatedAt: Date.now(),
});

// ============================================
// Default Market with YES/NO Options
// ============================================

const createDefaultMarket = (): Market => ({
  id: uuidv4(),
  question: 'Will Bitcoin reach $100K by end of 2024?',
  options: [
    { id: uuidv4(), label: 'Yes', code: 'YES', color: '#10B981' },
    { id: uuidv4(), label: 'No', code: 'NO', color: '#EF4444' },
  ],
  createdAt: Date.now(),
  updatedAt: Date.now(),
});

// ============================================
// Store State Interface
// ============================================

interface StoreState {
  // Market & Trades
  market: Market;
  trades: Trade[];
  
  // Card Configuration
  cardConfig: CardConfig;
  
  // Image
  backgroundImage: ImageConfig | null;
  croppingMode: boolean;
  
  // Theme
  currentTheme: ThemePreset;
  
  // Gallery
  gallery: GalleryItem[];
  
  // UI State
  activePanel: 'options' | 'trades' | 'style' | 'export' | null;
  isExportModalOpen: boolean;
  
  // Actions - Market
  setMarket: (market: Market) => void;
  updateMarketQuestion: (question: string) => void;
  addOption: (option: Omit<MarketOption, 'id'>) => void;
  updateOption: (id: string, updates: Partial<MarketOption>) => void;
  removeOption: (id: string) => void;
  reorderOptions: (startIndex: number, endIndex: number) => void;
  
  // Actions - Trades
  addTrade: (trade: Omit<Trade, 'id'>) => void;
  updateTrade: (id: string, updates: Partial<Trade>) => void;
  removeTrade: (id: string) => void;
  clearTrades: () => void;
  
  // Actions - Card Config
  updateCardConfig: (updates: Partial<CardConfig>) => void;
  setCardDimensions: (width: number, height: number) => void;
  setAspectRatio: (ratio: string, width: number, height: number) => void;
  
  // Actions - Background
  setBackgroundImage: (image: ImageConfig | null) => void;
  updateBackgroundPosition: (x: number, y: number) => void;
  updateBackgroundScale: (scale: number) => void;
  setCroppingMode: (mode: boolean) => void;
  
  // Actions - Theme
  setTheme: (theme: ThemePreset) => void;
  setAccentColor: (color: string) => void;
  
  // Actions - Visibility
  toggleVisibility: (key: keyof CardConfig['visibility']) => void;
  
  // Actions - Gallery
  saveToGallery: () => void;
  loadFromGallery: (id: string) => void;
  removeFromGallery: (id: string) => void;
  clearGallery: () => void;
  
  // Actions - UI
  setActivePanel: (panel: StoreState['activePanel']) => void;
  setExportModalOpen: (open: boolean) => void;
  
  // Actions - Reset
  resetToDefaults: () => void;
}

// ============================================
// Create Store
// ============================================

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      // Initial State
      market: createDefaultMarket(),
      trades: [],
      cardConfig: createDefaultCardConfig(),
      backgroundImage: null,
      croppingMode: false,
      currentTheme: DEFAULT_THEME,
      gallery: [],
      activePanel: 'trades',
      isExportModalOpen: false,
      
      // Market Actions
      setMarket: (market) => set({ market }),
      
      updateMarketQuestion: (question) =>
        set((state) => ({
          market: { ...state.market, question, updatedAt: Date.now() },
        })),
      
      addOption: (option) =>
        set((state) => ({
          market: {
            ...state.market,
            options: [...state.market.options, { ...option, id: uuidv4() }],
            updatedAt: Date.now(),
          },
        })),
      
      updateOption: (id, updates) =>
        set((state) => ({
          market: {
            ...state.market,
            options: state.market.options.map((opt) =>
              opt.id === id ? { ...opt, ...updates } : opt
            ),
            updatedAt: Date.now(),
          },
        })),
      
      removeOption: (id) =>
        set((state) => ({
          market: {
            ...state.market,
            options: state.market.options.filter((opt) => opt.id !== id),
            updatedAt: Date.now(),
          },
          // Also remove trades for this option
          trades: state.trades.filter((t) => t.optionId !== id),
        })),
      
      reorderOptions: (startIndex, endIndex) =>
        set((state) => {
          const options = [...state.market.options];
          const [removed] = options.splice(startIndex, 1);
          options.splice(endIndex, 0, removed);
          return {
            market: { ...state.market, options, updatedAt: Date.now() },
          };
        }),
      
      // Trade Actions
      addTrade: (trade) =>
        set((state) => ({
          trades: [...state.trades, { ...trade, id: uuidv4() }],
        })),
      
      updateTrade: (id, updates) =>
        set((state) => ({
          trades: state.trades.map((t) =>
            t.id === id ? { ...t, ...updates } : t
          ),
        })),
      
      removeTrade: (id) =>
        set((state) => ({
          trades: state.trades.filter((t) => t.id !== id),
        })),
      
      clearTrades: () => set({ trades: [] }),
      
      // Card Config Actions
      updateCardConfig: (updates) =>
        set((state) => ({
          cardConfig: {
            ...state.cardConfig,
            ...updates,
            updatedAt: Date.now(),
          },
        })),
      
      setCardDimensions: (width, height) =>
        set((state) => ({
          cardConfig: {
            ...state.cardConfig,
            width,
            height,
            updatedAt: Date.now(),
          },
        })),
      
      setAspectRatio: (ratio, width, height) =>
        set((state) => ({
          cardConfig: {
            ...state.cardConfig,
            aspectRatio: ratio,
            width,
            height,
            updatedAt: Date.now(),
          },
        })),
      
      // Background Actions
      setBackgroundImage: (image) =>
        set((state) => ({
          backgroundImage: image,
          cardConfig: {
            ...state.cardConfig,
            background: {
              ...state.cardConfig.background,
              type: image ? 'image' : 'color',
              imageDataUrl: image?.dataUrl,
            },
          },
        })),
      
      updateBackgroundPosition: (x, y) =>
        set((state) => ({
          cardConfig: {
            ...state.cardConfig,
            background: {
              ...state.cardConfig.background,
              position: { x, y },
            },
          },
        })),
      
      updateBackgroundScale: (scale) =>
        set((state) => ({
          cardConfig: {
            ...state.cardConfig,
            background: {
              ...state.cardConfig.background,
              scale,
            },
          },
        })),
      
      setCroppingMode: (mode) => set({ croppingMode: mode }),
      
      // Theme Actions
      setTheme: (theme) =>
        set((state) => ({
          currentTheme: theme,
          cardConfig: {
            ...state.cardConfig,
            accentColor: theme.accentColor,
            background: {
              ...state.cardConfig.background,
              color: theme.cardBackground,
            },
            titleFont: {
              ...state.cardConfig.titleFont,
              color: theme.textColor,
            },
            bodyFont: {
              ...state.cardConfig.bodyFont,
              color: theme.secondaryTextColor,
            },
            numberFont: {
              ...state.cardConfig.numberFont,
              color: theme.textColor,
            },
          },
        })),
      
      setAccentColor: (color) =>
        set((state) => ({
          cardConfig: {
            ...state.cardConfig,
            accentColor: color,
          },
        })),
      
      // Visibility Actions
      toggleVisibility: (key) =>
        set((state) => ({
          cardConfig: {
            ...state.cardConfig,
            visibility: {
              ...state.cardConfig.visibility,
              [key]: !state.cardConfig.visibility[key],
            },
          },
        })),
      
      // Gallery Actions
      saveToGallery: () => {
        const state = get();
        const thumbnail = ''; // Would be generated from canvas
        const item: GalleryItem = {
          id: uuidv4(),
          name: state.cardConfig.name,
          thumbnail,
          config: { ...state.cardConfig },
          market: { ...state.market },
          trades: [...state.trades],
          createdAt: Date.now(),
        };
        set({ gallery: [...state.gallery, item] });
      },
      
      loadFromGallery: (id) => {
        const state = get();
        const item = state.gallery.find((g) => g.id === id);
        if (item) {
          set({
            cardConfig: { ...item.config },
            market: { ...item.market },
            trades: [...item.trades],
          });
        }
      },
      
      removeFromGallery: (id) =>
        set((state) => ({
          gallery: state.gallery.filter((g) => g.id !== id),
        })),
      
      clearGallery: () => set({ gallery: [] }),
      
      // UI Actions
      setActivePanel: (panel) => set({ activePanel: panel }),
      setExportModalOpen: (open) => set({ isExportModalOpen: open }),
      
      // Reset
      resetToDefaults: () =>
        set({
          market: createDefaultMarket(),
          trades: [],
          cardConfig: createDefaultCardConfig(),
          backgroundImage: null,
          currentTheme: DEFAULT_THEME,
        }),
    }),
    {
      name: 'polypnl-storage',
      partialize: (state) => ({
        market: state.market,
        trades: state.trades,
        cardConfig: state.cardConfig,
        gallery: state.gallery,
        currentTheme: state.currentTheme,
      }),
    }
  )
);

// ============================================
// Selectors
// ============================================

export const selectMarket = (state: StoreState) => state.market;
export const selectTrades = (state: StoreState) => state.trades;
export const selectCardConfig = (state: StoreState) => state.cardConfig;
export const selectGallery = (state: StoreState) => state.gallery;
export const selectCurrentTheme = (state: StoreState) => state.currentTheme;

