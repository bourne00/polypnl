// ============================================
// PolyPNL - Main Application
// ============================================

import { useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Settings, Layers, TrendingUp, Image, 
  Download, FolderOpen, ChevronLeft, ChevronRight,
  Sparkles
} from 'lucide-react';
import { clsx } from 'clsx';
import { useStore } from './store';
import { OptionsManager, TradeForm, StylePanel, ImageCropper, ExportModal } from './components/Editor';
import { PnlCard } from './components/Preview';
import { Gallery } from './components/Gallery';
import { preloadCommonFonts } from './lib/fontLoader';

type PanelType = 'options' | 'trades' | 'style' | 'image' | 'gallery';

export default function App() {
  const cardRef = useRef<HTMLDivElement>(null);
  const { cardConfig, setExportModalOpen } = useStore();
  
  const [activePanel, setActivePanel] = useState<PanelType>('trades');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  
  // Preload fonts on mount
  useEffect(() => {
    preloadCommonFonts();
  }, []);
  
  // Calculate preview scale to fit container
  const [previewScale, setPreviewScale] = useState(1);
  const previewContainerRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    const updateScale = () => {
      if (!previewContainerRef.current) return;
      
      const container = previewContainerRef.current;
      const padding = 64;
      const maxWidth = container.clientWidth - padding;
      const maxHeight = container.clientHeight - padding;
      
      const scaleX = maxWidth / cardConfig.width;
      const scaleY = maxHeight / cardConfig.height;
      
      setPreviewScale(Math.min(scaleX, scaleY, 1));
    };
    
    updateScale();
    window.addEventListener('resize', updateScale);
    return () => window.removeEventListener('resize', updateScale);
  }, [cardConfig.width, cardConfig.height]);
  
  const panels: { id: PanelType; label: string; icon: React.ReactNode }[] = [
    { id: 'trades', label: 'Trades', icon: <TrendingUp className="w-5 h-5" /> },
    { id: 'options', label: 'Options', icon: <Layers className="w-5 h-5" /> },
    { id: 'image', label: 'Image', icon: <Image className="w-5 h-5" /> },
    { id: 'style', label: 'Style', icon: <Settings className="w-5 h-5" /> },
    { id: 'gallery', label: 'Gallery', icon: <FolderOpen className="w-5 h-5" /> },
  ];
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-100">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-gray-200/50">
        <div className="max-w-[1800px] mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <motion.div 
              className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 
                       flex items-center justify-center shadow-lg shadow-blue-500/25"
              whileHover={{ scale: 1.05, rotate: 5 }}
              transition={{ type: 'spring', stiffness: 400 }}
            >
              <Sparkles className="w-5 h-5 text-white" />
            </motion.div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">PolyPNL</h1>
              <p className="text-xs text-gray-500">Prediction Market PNL Cards</p>
            </div>
          </div>
          
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setExportModalOpen(true)}
            className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-500 
                     to-blue-600 text-white rounded-xl font-medium shadow-lg 
                     shadow-blue-500/25 hover:shadow-xl hover:shadow-blue-500/30 
                     transition-shadow"
          >
            <Download className="w-4 h-4" />
            Export
          </motion.button>
        </div>
      </header>
      
      {/* Main Layout */}
      <div className="max-w-[1800px] mx-auto flex">
        {/* Sidebar Navigation */}
        <aside className="sticky top-[73px] h-[calc(100vh-73px)] w-16 bg-white border-r border-gray-200/50 flex flex-col py-4">
          {panels.map((panel) => (
            <motion.button
              key={panel.id}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setActivePanel(panel.id)}
              className={clsx(
                'w-full py-3 flex flex-col items-center gap-1 transition-colors',
                activePanel === panel.id
                  ? 'text-blue-600 bg-blue-50'
                  : 'text-gray-400 hover:text-gray-600 hover:bg-gray-50'
              )}
              title={panel.label}
            >
              {panel.icon}
              <span className="text-[10px] font-medium">{panel.label}</span>
            </motion.button>
          ))}
        </aside>
        
        {/* Editor Panel */}
        <AnimatePresence mode="wait">
          {!sidebarCollapsed && (
            <motion.aside
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 380, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="sticky top-[73px] h-[calc(100vh-73px)] bg-gray-50/50 border-r 
                       border-gray-200/50 overflow-hidden"
            >
              <div className="w-[380px] h-full overflow-y-auto p-6">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activePanel}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ duration: 0.2 }}
                  >
                    {activePanel === 'trades' && <TradeForm />}
                    {activePanel === 'options' && <OptionsManager />}
                    {activePanel === 'image' && <ImageCropper />}
                    {activePanel === 'style' && <StylePanel />}
                    {activePanel === 'gallery' && <Gallery />}
                  </motion.div>
                </AnimatePresence>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>
        
        {/* Collapse Toggle */}
        <button
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          className="absolute left-[460px] top-1/2 -translate-y-1/2 z-30 p-1.5 
                   bg-white border border-gray-200 rounded-full shadow-sm 
                   hover:bg-gray-50 transition-colors"
          style={{ left: sidebarCollapsed ? 80 : 460 }}
        >
          {sidebarCollapsed ? (
            <ChevronRight className="w-4 h-4 text-gray-400" />
          ) : (
            <ChevronLeft className="w-4 h-4 text-gray-400" />
          )}
        </button>
        
        {/* Preview Area */}
        <main 
          ref={previewContainerRef}
          className="flex-1 min-h-[calc(100vh-73px)] flex items-center justify-center p-8"
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative"
            style={{
              width: cardConfig.width * previewScale,
              height: cardConfig.height * previewScale,
            }}
          >
            {/* Checkerboard background for transparency */}
            <div 
              className="absolute inset-0 rounded-2xl opacity-20"
              style={{
                backgroundImage: `
                  linear-gradient(45deg, #ccc 25%, transparent 25%), 
                  linear-gradient(-45deg, #ccc 25%, transparent 25%), 
                  linear-gradient(45deg, transparent 75%, #ccc 75%), 
                  linear-gradient(-45deg, transparent 75%, #ccc 75%)
                `,
                backgroundSize: '20px 20px',
                backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px',
              }}
            />
            
            {/* Card Preview */}
            <PnlCard
              ref={cardRef}
              previewScale={previewScale}
              className="shadow-2xl"
            />
            
            {/* Dimensions indicator */}
            <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-xs text-gray-400">
              {cardConfig.width} × {cardConfig.height} px
            </div>
          </motion.div>
        </main>
      </div>
      
      {/* Export Modal */}
      <ExportModal cardRef={cardRef} />
    </div>
  );
}

