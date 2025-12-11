// ============================================
// Export Modal - PNG/JPG/SVG/PDF Export
// ============================================

import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, Download, Share2, Copy, Check, 
  Image, FileText, FileCode, Loader2
} from 'lucide-react';
import { clsx } from 'clsx';
import { useStore } from '../../store';
import { exportAsPng, exportAsJpg, exportAsPdf, exportAsSvg, shareCard, copyCardToClipboard } from '../../lib/exporters';
import { Slider } from '../UI/Slider';
import type { ExportFormat } from '../../types';

interface ExportModalProps {
  cardRef: React.RefObject<HTMLDivElement>;
}

export function ExportModal({ cardRef }: ExportModalProps) {
  const { isExportModalOpen, setExportModalOpen, cardConfig } = useStore();
  
  const [format, setFormat] = useState<ExportFormat>('png');
  const [scale, setScale] = useState(2);
  const [quality, setQuality] = useState(0.92);
  const [compatibilityMode, setCompatibilityMode] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const canShare = typeof navigator !== 'undefined' && !!navigator.share;
  
  const handleExport = async () => {
    if (!cardRef.current) return;
    
    setIsExporting(true);
    setError(null);
    
    try {
      const filename = `polypnl_${Date.now()}`;
      
      switch (format) {
        case 'png':
          await exportAsPng(cardRef.current, `${filename}.png`, scale);
          break;
        case 'jpg':
          await exportAsJpg(cardRef.current, `${filename}.jpg`, quality, scale);
          break;
        case 'pdf':
          await exportAsPdf(cardRef.current, `${filename}.pdf`, scale);
          break;
        case 'svg':
          await exportAsSvg(
            cardRef.current, 
            `${filename}.svg`,
            cardConfig.width * scale,
            cardConfig.height * scale
          );
          break;
      }
      
      // Auto close after successful export
      setTimeout(() => setExportModalOpen(false), 500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Export failed');
    } finally {
      setIsExporting(false);
    }
  };
  
  const handleShare = async () => {
    if (!cardRef.current) return;
    
    setIsExporting(true);
    try {
      const success = await shareCard(cardRef.current, 'My PNL Card');
      if (!success) {
        setError('Sharing not supported on this device');
      }
    } catch (err) {
      setError('Failed to share');
    } finally {
      setIsExporting(false);
    }
  };
  
  const handleCopy = async () => {
    if (!cardRef.current) return;
    
    setIsExporting(true);
    try {
      const success = await copyCardToClipboard(cardRef.current);
      if (success) {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } else {
        setError('Failed to copy to clipboard');
      }
    } catch (err) {
      setError('Failed to copy');
    } finally {
      setIsExporting(false);
    }
  };
  
  const formats: { id: ExportFormat; label: string; icon: React.ReactNode; desc: string }[] = [
    { id: 'png', label: 'PNG', icon: <Image className="w-5 h-5" />, desc: 'Best quality, transparent' },
    { id: 'jpg', label: 'JPG', icon: <Image className="w-5 h-5" />, desc: 'Smaller file size' },
    { id: 'pdf', label: 'PDF', icon: <FileText className="w-5 h-5" />, desc: 'Print-ready document' },
    { id: 'svg', label: 'SVG', icon: <FileCode className="w-5 h-5" />, desc: 'Vector format' },
  ];
  
  return (
    <AnimatePresence>
      {isExportModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setExportModalOpen(false)}
          />
          
          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.2 }}
            className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h2 className="text-lg font-semibold text-gray-900">Export Card</h2>
              <button
                onClick={() => setExportModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors text-gray-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            {/* Content */}
            <div className="p-6 space-y-6">
              {/* Format Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Format
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {formats.map((f) => (
                    <button
                      key={f.id}
                      onClick={() => setFormat(f.id)}
                      className={clsx(
                        'flex items-center gap-3 p-3 rounded-xl border-2 transition-all text-left',
                        format === f.id
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      )}
                    >
                      <div className={clsx(
                        'p-2 rounded-lg',
                        format === f.id ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-500'
                      )}>
                        {f.icon}
                      </div>
                      <div>
                        <div className="text-sm font-medium text-gray-900">{f.label}</div>
                        <div className="text-xs text-gray-500">{f.desc}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
              
              {/* Scale Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Resolution
                </label>
                <div className="flex gap-2">
                  {[1, 2, 4].map((s) => (
                    <button
                      key={s}
                      onClick={() => setScale(s)}
                      className={clsx(
                        'flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors',
                        scale === s
                          ? 'bg-blue-500 text-white'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      )}
                    >
                      {s}x
                    </button>
                  ))}
                </div>
                <p className="text-xs text-gray-400 mt-2">
                  Output: {cardConfig.width * scale} × {cardConfig.height * scale} px
                </p>
              </div>
              
              {/* JPG Quality */}
              {format === 'jpg' && (
                <Slider
                  label="Quality"
                  value={quality * 100}
                  min={50}
                  max={100}
                  onChange={(e) => setQuality(Number(e.target.value) / 100)}
                  valueFormatter={(v) => `${v}%`}
                />
              )}
              
              {/* Compatibility Mode */}
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={compatibilityMode}
                  onChange={(e) => setCompatibilityMode(e.target.checked)}
                  className="w-4 h-4 rounded border-gray-300 text-blue-500 focus:ring-blue-500"
                />
                <div>
                  <span className="text-sm text-gray-700">Compatibility mode</span>
                  <p className="text-xs text-gray-400">
                    Disable effects that may cause export issues
                  </p>
                </div>
              </label>
              
              {/* Error */}
              {error && (
                <div className="px-3 py-2 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
                  {error}
                </div>
              )}
            </div>
            
            {/* Footer */}
            <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex gap-2">
              {/* Copy button */}
              <button
                onClick={handleCopy}
                disabled={isExporting}
                className="p-2.5 rounded-lg bg-white border border-gray-200 
                         hover:bg-gray-50 transition-colors disabled:opacity-50"
                title="Copy to clipboard"
              >
                {copied ? (
                  <Check className="w-5 h-5 text-green-500" />
                ) : (
                  <Copy className="w-5 h-5 text-gray-500" />
                )}
              </button>
              
              {/* Share button (mobile) */}
              {canShare && (
                <button
                  onClick={handleShare}
                  disabled={isExporting}
                  className="p-2.5 rounded-lg bg-white border border-gray-200 
                           hover:bg-gray-50 transition-colors disabled:opacity-50"
                  title="Share"
                >
                  <Share2 className="w-5 h-5 text-gray-500" />
                </button>
              )}
              
              {/* Export button */}
              <button
                onClick={handleExport}
                disabled={isExporting}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 
                         bg-blue-500 text-white rounded-lg font-medium
                         hover:bg-blue-600 transition-colors disabled:opacity-50"
              >
                {isExporting ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Download className="w-5 h-5" />
                )}
                {isExporting ? 'Exporting...' : `Export ${format.toUpperCase()}`}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

