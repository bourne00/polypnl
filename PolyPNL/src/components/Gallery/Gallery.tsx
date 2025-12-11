// ============================================
// Gallery Component - Saved Cards
// ============================================

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Trash2, Download, Upload, FolderOpen, 
  Plus, MoreVertical, Check, X 
} from 'lucide-react';
import { clsx } from 'clsx';
import { useStore } from '../../store';
import { exportToJson, importFromJson } from '../../hooks/useLocalStorage';
import type { GalleryItem } from '../../types';

export function Gallery() {
  const { gallery, saveToGallery, loadFromGallery, removeFromGallery, clearGallery } = useStore();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showConfirmClear, setShowConfirmClear] = useState(false);
  
  const handleExportConfig = () => {
    exportToJson(gallery, `polypnl_gallery_${Date.now()}.json`);
  };
  
  const handleImportConfig = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    
    try {
      const data = await importFromJson<GalleryItem[]>(file);
      // Merge imported items with existing gallery
      data.forEach((item) => {
        // This would need proper implementation to merge
        console.log('Import item:', item);
      });
    } catch (err) {
      console.error('Import failed:', err);
    }
  };
  
  return (
    <div className="space-y-4">
      {/* Header Actions */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-gray-700">
          Saved Cards ({gallery.length})
        </h3>
        <div className="flex items-center gap-2">
          {/* Import */}
          <label className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 
                         rounded-lg cursor-pointer transition-colors" title="Import">
            <input
              type="file"
              accept=".json"
              onChange={handleImportConfig}
              className="hidden"
            />
            <Upload className="w-4 h-4" />
          </label>
          
          {/* Export */}
          <button
            onClick={handleExportConfig}
            disabled={gallery.length === 0}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 
                     rounded-lg transition-colors disabled:opacity-50"
            title="Export all"
          >
            <Download className="w-4 h-4" />
          </button>
          
          {/* Save Current */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={saveToGallery}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium 
                     text-white bg-blue-500 rounded-lg hover:bg-blue-600 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            Save Current
          </motion.button>
        </div>
      </div>
      
      {/* Gallery Grid */}
      {gallery.length > 0 ? (
        <div className="grid grid-cols-2 gap-3">
          <AnimatePresence>
            {gallery.map((item) => (
              <GalleryCard
                key={item.id}
                item={item}
                isSelected={selectedId === item.id}
                onSelect={() => setSelectedId(item.id)}
                onLoad={() => loadFromGallery(item.id)}
                onDelete={() => removeFromGallery(item.id)}
              />
            ))}
          </AnimatePresence>
        </div>
      ) : (
        <div className="py-12 text-center">
          <FolderOpen className="w-10 h-10 mx-auto text-gray-300 mb-3" />
          <p className="text-sm text-gray-400">No saved cards yet</p>
          <p className="text-xs text-gray-300 mt-1">
            Click "Save Current" to add your first card
          </p>
        </div>
      )}
      
      {/* Clear All */}
      {gallery.length > 0 && (
        <div className="pt-4 border-t border-gray-100">
          {showConfirmClear ? (
            <div className="flex items-center justify-between px-3 py-2 bg-red-50 rounded-lg">
              <span className="text-sm text-red-600">Clear all saved cards?</span>
              <div className="flex gap-2">
                <button
                  onClick={() => setShowConfirmClear(false)}
                  className="p-1 text-gray-500 hover:bg-gray-200 rounded"
                >
                  <X className="w-4 h-4" />
                </button>
                <button
                  onClick={() => {
                    clearGallery();
                    setShowConfirmClear(false);
                  }}
                  className="p-1 text-red-500 hover:bg-red-100 rounded"
                >
                  <Check className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setShowConfirmClear(true)}
              className="text-xs text-gray-400 hover:text-red-500 transition-colors"
            >
              Clear all saved cards
            </button>
          )}
        </div>
      )}
    </div>
  );
}

// Individual Gallery Card
interface GalleryCardProps {
  item: GalleryItem;
  isSelected: boolean;
  onSelect: () => void;
  onLoad: () => void;
  onDelete: () => void;
}

function GalleryCard({ item, isSelected, onSelect, onLoad, onDelete }: GalleryCardProps) {
  const [showMenu, setShowMenu] = useState(false);
  
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className={clsx(
        'relative bg-white rounded-xl border overflow-hidden group cursor-pointer',
        isSelected ? 'border-blue-500 ring-2 ring-blue-200' : 'border-gray-200 hover:border-gray-300'
      )}
      onClick={onSelect}
    >
      {/* Thumbnail Preview */}
      <div 
        className="h-24 bg-gradient-to-br from-gray-100 to-gray-200"
        style={{ backgroundColor: item.config.background.color }}
      >
        {/* Would render mini preview here */}
        <div className="h-full flex items-center justify-center">
          <span className="text-2xl font-bold" style={{ color: item.config.accentColor }}>
            {item.config.username.charAt(0)}
          </span>
        </div>
      </div>
      
      {/* Info */}
      <div className="p-3">
        <div className="text-sm font-medium text-gray-900 truncate">
          {item.name}
        </div>
        <div className="text-xs text-gray-400 mt-0.5">
          {new Date(item.createdAt).toLocaleDateString()}
        </div>
      </div>
      
      {/* Actions */}
      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <div className="relative">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowMenu(!showMenu);
            }}
            className="p-1.5 bg-white/90 rounded-lg hover:bg-white shadow-sm"
          >
            <MoreVertical className="w-4 h-4 text-gray-600" />
          </button>
          
          <AnimatePresence>
            {showMenu && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="absolute top-full right-0 mt-1 py-1 bg-white rounded-lg shadow-xl 
                         border border-gray-200 z-10 min-w-[120px]"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  onClick={() => {
                    onLoad();
                    setShowMenu(false);
                  }}
                  className="w-full px-3 py-1.5 text-left text-sm text-gray-700 
                           hover:bg-gray-50 transition-colors"
                >
                  Load
                </button>
                <button
                  onClick={() => {
                    onDelete();
                    setShowMenu(false);
                  }}
                  className="w-full px-3 py-1.5 text-left text-sm text-red-600 
                           hover:bg-red-50 transition-colors"
                >
                  Delete
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}

