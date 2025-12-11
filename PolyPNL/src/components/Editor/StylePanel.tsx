// ============================================
// Style Panel - Card Customization Controls
// ============================================

import { motion } from 'framer-motion';
import { 
  Palette, Type, Layout, Eye, EyeOff, 
  Square, Circle, Maximize2, Sun, Moon
} from 'lucide-react';
import { clsx } from 'clsx';
import { useStore } from '../../store';
import { Slider } from '../UI/Slider';
import { ColorPicker } from '../UI/ColorPicker';
import { FontSelector } from './FontSelector';
import { THEME_PRESETS } from '../../lib/themes';
import { ASPECT_RATIO_PRESETS } from '../../types';

export function StylePanel() {
  const { 
    cardConfig, 
    updateCardConfig, 
    currentTheme, 
    setTheme,
    setAspectRatio,
    toggleVisibility 
  } = useStore();
  
  return (
    <div className="space-y-6">
      {/* Theme Presets */}
      <Section title="Theme" icon={<Palette className="w-4 h-4" />}>
        <div className="grid grid-cols-4 gap-2">
          {THEME_PRESETS.map((theme) => (
            <motion.button
              key={theme.id}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setTheme(theme)}
              className={clsx(
                'relative h-12 rounded-lg overflow-hidden border-2 transition-all',
                currentTheme.id === theme.id 
                  ? 'border-blue-500 ring-2 ring-blue-200' 
                  : 'border-gray-200 hover:border-gray-300'
              )}
              title={theme.name}
            >
              <div 
                className="absolute inset-0"
                style={{ backgroundColor: theme.backgroundColor }}
              />
              <div 
                className="absolute bottom-0 left-0 right-0 h-1/3"
                style={{ backgroundColor: theme.accentColor }}
              />
            </motion.button>
          ))}
        </div>
        
        <div className="mt-3">
          <ColorPicker
            label="Accent Color"
            color={cardConfig.accentColor}
            onChange={(color) => updateCardConfig({ accentColor: color })}
          />
        </div>
      </Section>
      
      {/* Dimensions */}
      <Section title="Dimensions" icon={<Maximize2 className="w-4 h-4" />}>
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-2">
              Aspect Ratio
            </label>
            <div className="grid grid-cols-4 gap-1.5">
              {ASPECT_RATIO_PRESETS.slice(0, -1).map((preset) => (
                <button
                  key={preset.id}
                  onClick={() => setAspectRatio(preset.ratio, preset.width, preset.height)}
                  className={clsx(
                    'px-2 py-1.5 text-xs rounded-md transition-colors',
                    cardConfig.aspectRatio === preset.ratio
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  )}
                >
                  {preset.id}
                </button>
              ))}
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">
                Width
              </label>
              <input
                type="number"
                value={cardConfig.width}
                onChange={(e) => updateCardConfig({ width: Number(e.target.value) })}
                className="w-full px-3 py-1.5 text-sm border border-gray-200 rounded-lg
                         focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">
                Height
              </label>
              <input
                type="number"
                value={cardConfig.height}
                onChange={(e) => updateCardConfig({ height: Number(e.target.value) })}
                className="w-full px-3 py-1.5 text-sm border border-gray-200 rounded-lg
                         focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>
      </Section>
      
      {/* Typography */}
      <Section title="Typography" icon={<Type className="w-4 h-4" />}>
        <div className="space-y-4">
          <FontSelector
            label="Title Font"
            value={cardConfig.titleFont.family}
            onChange={(family) => updateCardConfig({
              titleFont: { ...cardConfig.titleFont, family }
            })}
          />
          
          <Slider
            label="Title Size"
            value={cardConfig.titleFont.size}
            min={12}
            max={48}
            onChange={(e) => updateCardConfig({
              titleFont: { ...cardConfig.titleFont, size: Number(e.target.value) }
            })}
            valueFormatter={(v) => `${v}px`}
          />
          
          <FontSelector
            label="Number Font"
            value={cardConfig.numberFont.family}
            onChange={(family) => updateCardConfig({
              numberFont: { ...cardConfig.numberFont, family }
            })}
          />
          
          <Slider
            label="Number Size"
            value={cardConfig.numberFont.size}
            min={18}
            max={72}
            onChange={(e) => updateCardConfig({
              numberFont: { ...cardConfig.numberFont, size: Number(e.target.value) }
            })}
            valueFormatter={(v) => `${v}px`}
          />
          
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="textShadow"
              checked={cardConfig.textShadow.enabled}
              onChange={(e) => updateCardConfig({
                textShadow: { ...cardConfig.textShadow, enabled: e.target.checked }
              })}
              className="rounded border-gray-300 text-blue-500 focus:ring-blue-500"
            />
            <label htmlFor="textShadow" className="text-sm text-gray-600">
              Enable text shadow
            </label>
          </div>
        </div>
      </Section>
      
      {/* Card Style */}
      <Section title="Card Style" icon={<Layout className="w-4 h-4" />}>
        <div className="space-y-4">
          <Slider
            label="Border Radius"
            value={cardConfig.style.borderRadius}
            min={0}
            max={32}
            onChange={(e) => updateCardConfig({
              style: { ...cardConfig.style, borderRadius: Number(e.target.value) }
            })}
            valueFormatter={(v) => `${v}px`}
          />
          
          <Slider
            label="Padding"
            value={cardConfig.style.padding}
            min={16}
            max={64}
            onChange={(e) => updateCardConfig({
              style: { ...cardConfig.style, padding: Number(e.target.value) }
            })}
            valueFormatter={(v) => `${v}px`}
          />
          
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-2">
              Shadow
            </label>
            <div className="grid grid-cols-4 gap-1.5">
              {(['none', 'soft', 'medium', 'strong'] as const).map((shadow) => (
                <button
                  key={shadow}
                  onClick={() => updateCardConfig({
                    style: { ...cardConfig.style, shadow }
                  })}
                  className={clsx(
                    'px-2 py-1.5 text-xs rounded-md capitalize transition-colors',
                    cardConfig.style.shadow === shadow
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  )}
                >
                  {shadow}
                </button>
              ))}
            </div>
          </div>
          
          <Slider
            label="Overlay Opacity"
            value={cardConfig.overlay.alpha * 100}
            min={0}
            max={100}
            onChange={(e) => updateCardConfig({
              overlay: { 
                ...cardConfig.overlay, 
                enabled: Number(e.target.value) > 0,
                alpha: Number(e.target.value) / 100 
              }
            })}
            valueFormatter={(v) => `${v}%`}
          />
        </div>
      </Section>
      
      {/* Visibility */}
      <Section title="Show/Hide Elements" icon={<Eye className="w-4 h-4" />}>
        <div className="space-y-2">
          {Object.entries(cardConfig.visibility).map(([key, value]) => (
            <label 
              key={key}
              className="flex items-center justify-between py-1.5 cursor-pointer group"
            >
              <span className="text-sm text-gray-600 capitalize">
                {key.replace(/([A-Z])/g, ' $1').trim()}
              </span>
              <button
                onClick={() => toggleVisibility(key as keyof typeof cardConfig.visibility)}
                className={clsx(
                  'p-1.5 rounded-lg transition-colors',
                  value 
                    ? 'bg-blue-100 text-blue-600' 
                    : 'bg-gray-100 text-gray-400'
                )}
              >
                {value ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
              </button>
            </label>
          ))}
        </div>
      </Section>
      
      {/* Username */}
      <Section title="Username" icon={<Type className="w-4 h-4" />}>
        <input
          type="text"
          value={cardConfig.username}
          onChange={(e) => updateCardConfig({ username: e.target.value })}
          placeholder="@username"
          className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg
                   focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </Section>
    </div>
  );
}

// Section wrapper component
function Section({ 
  title, 
  icon, 
  children 
}: { 
  title: string; 
  icon?: React.ReactNode; 
  children: React.ReactNode;
}) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
      <div className="px-4 py-3 border-b border-gray-50 flex items-center gap-2">
        {icon && <span className="text-gray-400">{icon}</span>}
        <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wider">
          {title}
        </h3>
      </div>
      <div className="p-4">
        {children}
      </div>
    </div>
  );
}

