// ============================================
// Color Picker Component
// ============================================

import { useState, useRef, useEffect } from 'react';
import { HexColorPicker, HexColorInput } from 'react-colorful';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx } from 'clsx';

interface ColorPickerProps {
  label?: string;
  color: string;
  onChange: (color: string) => void;
  presets?: string[];
  className?: string;
}

const DEFAULT_PRESETS = [
  '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6',
  '#EC4899', '#06B6D4', '#84CC16', '#F97316', '#6366F1',
  '#000000', '#FFFFFF', '#1F2937', '#6B7280', '#E5E7EB',
];

export function ColorPicker({
  label,
  color,
  onChange,
  presets = DEFAULT_PRESETS,
  className,
}: ColorPickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Close on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
  
  return (
    <div className={clsx('relative', className)} ref={containerRef}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-1.5">
          {label}
        </label>
      )}
      
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 w-full px-3 py-2 bg-white border border-gray-200 
                   rounded-lg hover:border-gray-300 transition-colors focus:outline-none 
                   focus:ring-2 focus:ring-blue-500"
      >
        <div
          className="w-6 h-6 rounded-md border border-gray-200 shadow-inner"
          style={{ backgroundColor: color }}
        />
        <span className="text-sm text-gray-600 uppercase font-mono">
          {color}
        </span>
      </button>
      
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute z-50 mt-2 p-4 bg-white rounded-xl shadow-xl border border-gray-200"
          >
            <HexColorPicker color={color} onChange={onChange} />
            
            <div className="mt-3 flex items-center gap-2">
              <span className="text-xs text-gray-500">#</span>
              <HexColorInput
                color={color}
                onChange={onChange}
                className="flex-1 px-2 py-1.5 text-sm font-mono uppercase bg-gray-50 
                         border border-gray-200 rounded-md focus:outline-none 
                         focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            {presets.length > 0 && (
              <div className="mt-3">
                <div className="text-xs text-gray-500 mb-2">Presets</div>
                <div className="grid grid-cols-5 gap-1.5">
                  {presets.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => onChange(preset)}
                      className={clsx(
                        'w-7 h-7 rounded-md border-2 transition-transform hover:scale-110',
                        color === preset ? 'border-blue-500' : 'border-gray-200'
                      )}
                      style={{ backgroundColor: preset }}
                    />
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Simple color swatch for display
interface ColorSwatchProps {
  color: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function ColorSwatch({ color, size = 'md', className }: ColorSwatchProps) {
  const sizeStyles = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8',
  };
  
  return (
    <div
      className={clsx(
        'rounded-md border border-gray-200 shadow-inner',
        sizeStyles[size],
        className
      )}
      style={{ backgroundColor: color }}
    />
  );
}

