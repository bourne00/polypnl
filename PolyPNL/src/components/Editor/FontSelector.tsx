// ============================================
// Font Selector Component
// ============================================

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, ChevronDown } from 'lucide-react';
import { clsx } from 'clsx';
import { FONT_OPTIONS } from '../../lib/fonts';
import { loadGoogleFont } from '../../lib/fontLoader';
import type { FontOption } from '../../types';

interface FontSelectorProps {
  label?: string;
  value: string;
  onChange: (family: string) => void;
  className?: string;
}

export function FontSelector({ label, value, onChange, className }: FontSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [loadedFonts, setLoadedFonts] = useState<Set<string>>(new Set());
  
  const selectedFont = FONT_OPTIONS.find(f => f.family === value) || FONT_OPTIONS[0];
  
  // Load font when hovering
  const handleFontHover = async (font: FontOption) => {
    if (!loadedFonts.has(font.family) && font.googleFont) {
      await loadGoogleFont(font.family);
      setLoadedFonts(prev => new Set(prev).add(font.family));
    }
  };
  
  // Load selected font on mount
  useEffect(() => {
    if (selectedFont.googleFont) {
      loadGoogleFont(selectedFont.family);
      setLoadedFonts(prev => new Set(prev).add(selectedFont.family));
    }
  }, [selectedFont]);
  
  const groupedFonts = FONT_OPTIONS.reduce((acc, font) => {
    const category = font.category;
    if (!acc[category]) acc[category] = [];
    acc[category].push(font);
    return acc;
  }, {} as Record<string, FontOption[]>);
  
  return (
    <div className={clsx('relative', className)}>
      {label && (
        <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1.5">
          {label}
        </label>
      )}
      
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-3 py-2 bg-white border 
                 border-gray-200 rounded-lg hover:border-gray-300 transition-colors
                 focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        <span 
          className="text-sm text-gray-900 truncate"
          style={{ fontFamily: selectedFont.family }}
        >
          {selectedFont.label}
        </span>
        <ChevronDown className={clsx(
          'w-4 h-4 text-gray-400 transition-transform',
          isOpen && 'rotate-180'
        )} />
      </button>
      
      <AnimatePresence>
        {isOpen && (
          <>
            <div 
              className="fixed inset-0 z-40" 
              onClick={() => setIsOpen(false)} 
            />
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.15 }}
              className="absolute z-50 mt-1 w-full bg-white rounded-xl shadow-xl 
                       border border-gray-200 py-2 max-h-64 overflow-y-auto"
            >
              {Object.entries(groupedFonts).map(([category, fonts]) => (
                <div key={category}>
                  <div className="px-3 py-1 text-xs font-medium text-gray-400 uppercase tracking-wider sticky top-0 bg-white">
                    {category}
                  </div>
                  {fonts.map((font) => (
                    <button
                      key={font.family}
                      type="button"
                      onClick={() => {
                        onChange(font.family);
                        setIsOpen(false);
                      }}
                      onMouseEnter={() => handleFontHover(font)}
                      className={clsx(
                        'w-full flex items-center justify-between px-3 py-2 text-left',
                        'hover:bg-gray-50 transition-colors',
                        value === font.family && 'bg-blue-50'
                      )}
                    >
                      <span 
                        className="text-sm text-gray-900"
                        style={{ fontFamily: font.family }}
                      >
                        {font.label}
                      </span>
                      {value === font.family && (
                        <Check className="w-4 h-4 text-blue-500" />
                      )}
                    </button>
                  ))}
                </div>
              ))}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

