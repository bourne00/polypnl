// ============================================
// Slider Component
// ============================================

import { clsx } from 'clsx';
import type { InputHTMLAttributes } from 'react';

interface SliderProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string;
  value: number;
  min?: number;
  max?: number;
  step?: number;
  showValue?: boolean;
  valueFormatter?: (value: number) => string;
}

export function Slider({
  label,
  value,
  min = 0,
  max = 100,
  step = 1,
  showValue = true,
  valueFormatter = (v) => String(v),
  className,
  onChange,
  ...props
}: SliderProps) {
  const percentage = ((value - min) / (max - min)) * 100;
  
  return (
    <div className={clsx('w-full', className)}>
      {(label || showValue) && (
        <div className="flex items-center justify-between mb-2">
          {label && (
            <label className="text-sm font-medium text-gray-700">
              {label}
            </label>
          )}
          {showValue && (
            <span className="text-sm text-gray-500 font-medium">
              {valueFormatter(value)}
            </span>
          )}
        </div>
      )}
      <div className="relative">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={onChange}
          className="w-full h-2 bg-gray-200 rounded-full appearance-none cursor-pointer
                     [&::-webkit-slider-thumb]:appearance-none
                     [&::-webkit-slider-thumb]:w-4
                     [&::-webkit-slider-thumb]:h-4
                     [&::-webkit-slider-thumb]:bg-blue-500
                     [&::-webkit-slider-thumb]:rounded-full
                     [&::-webkit-slider-thumb]:cursor-pointer
                     [&::-webkit-slider-thumb]:shadow-md
                     [&::-webkit-slider-thumb]:transition-transform
                     [&::-webkit-slider-thumb]:hover:scale-110
                     [&::-moz-range-thumb]:w-4
                     [&::-moz-range-thumb]:h-4
                     [&::-moz-range-thumb]:bg-blue-500
                     [&::-moz-range-thumb]:rounded-full
                     [&::-moz-range-thumb]:cursor-pointer
                     [&::-moz-range-thumb]:border-0"
          style={{
            background: `linear-gradient(to right, #3B82F6 0%, #3B82F6 ${percentage}%, #E5E7EB ${percentage}%, #E5E7EB 100%)`,
          }}
          {...props}
        />
      </div>
    </div>
  );
}

// Dual Slider for range selection
interface DualSliderProps {
  label?: string;
  minValue: number;
  maxValue: number;
  min?: number;
  max?: number;
  step?: number;
  onMinChange: (value: number) => void;
  onMaxChange: (value: number) => void;
  valueFormatter?: (value: number) => string;
}

export function DualSlider({
  label,
  minValue,
  maxValue,
  min = 0,
  max = 100,
  step = 1,
  onMinChange,
  onMaxChange,
  valueFormatter = (v) => String(v),
}: DualSliderProps) {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {label}
        </label>
      )}
      <div className="flex items-center gap-4">
        <div className="flex-1">
          <Slider
            value={minValue}
            min={min}
            max={maxValue - step}
            step={step}
            showValue={false}
            onChange={(e) => onMinChange(Number(e.target.value))}
          />
        </div>
        <span className="text-sm text-gray-500 w-24 text-center">
          {valueFormatter(minValue)} - {valueFormatter(maxValue)}
        </span>
        <div className="flex-1">
          <Slider
            value={maxValue}
            min={minValue + step}
            max={max}
            step={step}
            showValue={false}
            onChange={(e) => onMaxChange(Number(e.target.value))}
          />
        </div>
      </div>
    </div>
  );
}

