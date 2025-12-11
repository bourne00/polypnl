// ============================================
// Image Cropper with react-easy-crop
// ============================================

import { useState, useCallback } from 'react';
import Cropper from 'react-easy-crop';
import type { Area, Point } from 'react-easy-crop';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, X, Check, ZoomIn, ZoomOut, RotateCw, Image as ImageIcon } from 'lucide-react';
import { clsx } from 'clsx';
import { useStore } from '../../store';
import { handleFileUpload, createCroppedImage } from '../../lib/imageUtils';
import { Slider } from '../UI/Slider';

export function ImageCropper() {
  const { backgroundImage, setBackgroundImage, cardConfig, croppingMode, setCroppingMode } = useStore();
  const [crop, setCrop] = useState<Point>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const aspectRatio = cardConfig.width / cardConfig.height;
  
  const onCropComplete = useCallback((_: Area, croppedAreaPixels: Area) => {
    setCroppedAreaPixels(croppedAreaPixels);
  }, []);
  
  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    
    setIsUploading(true);
    setError(null);
    
    try {
      const { dataUrl, width, height } = await handleFileUpload(file);
      setBackgroundImage({
        dataUrl,
        naturalWidth: width,
        naturalHeight: height,
        zoom: 1,
      });
      setCroppingMode(true);
      setCrop({ x: 0, y: 0 });
      setZoom(1);
      setRotation(0);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload image');
    } finally {
      setIsUploading(false);
    }
  };
  
  const handleApplyCrop = async () => {
    if (!backgroundImage || !croppedAreaPixels) return;
    
    try {
      const croppedDataUrl = await createCroppedImage(
        backgroundImage.dataUrl,
        croppedAreaPixels,
        cardConfig.width,
        cardConfig.height
      );
      
      setBackgroundImage({
        ...backgroundImage,
        dataUrl: croppedDataUrl,
        cropArea: croppedAreaPixels,
        zoom,
      });
      setCroppingMode(false);
    } catch (err) {
      setError('Failed to crop image');
    }
  };
  
  const handleRemoveImage = () => {
    setBackgroundImage(null);
    setCroppingMode(false);
  };
  
  return (
    <div className="space-y-4">
      {/* Upload Button */}
      {!backgroundImage && (
        <label className="block">
          <div className={clsx(
            'relative border-2 border-dashed rounded-xl p-8 text-center cursor-pointer',
            'transition-colors hover:border-blue-400 hover:bg-blue-50/50',
            isUploading ? 'border-blue-400 bg-blue-50' : 'border-gray-200'
          )}>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
              className="hidden"
              disabled={isUploading}
            />
            
            {isUploading ? (
              <div className="flex flex-col items-center gap-2">
                <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                <span className="text-sm text-blue-600">Uploading...</span>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2">
                <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
                  <Upload className="w-6 h-6 text-gray-400" />
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-700">
                    Upload background image
                  </span>
                  <p className="text-xs text-gray-400 mt-1">
                    PNG, JPG up to 10MB
                  </p>
                </div>
              </div>
            )}
          </div>
        </label>
      )}
      
      {/* Error message */}
      {error && (
        <div className="px-3 py-2 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
          {error}
        </div>
      )}
      
      {/* Image Preview / Cropper */}
      {backgroundImage && (
        <div className="space-y-4">
          {/* Cropping Mode */}
          <AnimatePresence mode="wait">
            {croppingMode ? (
              <motion.div
                key="cropper"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-4"
              >
                <div 
                  className="relative bg-gray-900 rounded-xl overflow-hidden"
                  style={{ height: 300 }}
                >
                  <Cropper
                    image={backgroundImage.dataUrl}
                    crop={crop}
                    zoom={zoom}
                    rotation={rotation}
                    aspect={aspectRatio}
                    onCropChange={setCrop}
                    onZoomChange={setZoom}
                    onRotationChange={setRotation}
                    onCropComplete={onCropComplete}
                  />
                </div>
                
                {/* Zoom & Rotation Controls */}
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <ZoomOut className="w-4 h-4 text-gray-400" />
                    <Slider
                      value={zoom}
                      min={1}
                      max={3}
                      step={0.1}
                      onChange={(e) => setZoom(Number(e.target.value))}
                      showValue={false}
                      className="flex-1"
                    />
                    <ZoomIn className="w-4 h-4 text-gray-400" />
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <RotateCw className="w-4 h-4 text-gray-400" />
                    <Slider
                      value={rotation}
                      min={0}
                      max={360}
                      step={1}
                      onChange={(e) => setRotation(Number(e.target.value))}
                      showValue
                      valueFormatter={(v) => `${v}°`}
                      className="flex-1"
                    />
                  </div>
                </div>
                
                {/* Actions */}
                <div className="flex gap-2">
                  <button
                    onClick={() => setCroppingMode(false)}
                    className="flex-1 px-4 py-2 text-sm text-gray-600 bg-gray-100 
                             rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleApplyCrop}
                    className="flex-1 px-4 py-2 text-sm text-white bg-blue-500 
                             rounded-lg hover:bg-blue-600 transition-colors flex 
                             items-center justify-center gap-2"
                  >
                    <Check className="w-4 h-4" />
                    Apply Crop
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="preview"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-3"
              >
                {/* Preview */}
                <div className="relative rounded-xl overflow-hidden bg-gray-100">
                  <img
                    src={backgroundImage.dataUrl}
                    alt="Background"
                    className="w-full h-40 object-cover"
                  />
                  <div className="absolute top-2 right-2 flex gap-1">
                    <button
                      onClick={() => setCroppingMode(true)}
                      className="p-1.5 bg-white/90 rounded-lg hover:bg-white 
                               transition-colors shadow-sm"
                      title="Edit crop"
                    >
                      <ImageIcon className="w-4 h-4 text-gray-600" />
                    </button>
                    <button
                      onClick={handleRemoveImage}
                      className="p-1.5 bg-white/90 rounded-lg hover:bg-white 
                               transition-colors shadow-sm"
                      title="Remove image"
                    >
                      <X className="w-4 h-4 text-gray-600" />
                    </button>
                  </div>
                </div>
                
                {/* Image info */}
                <div className="text-xs text-gray-400 text-center">
                  {backgroundImage.naturalWidth} × {backgroundImage.naturalHeight} px
                </div>
                
                {/* Upload new */}
                <label className="block">
                  <div className="px-4 py-2 text-sm text-center text-blue-600 bg-blue-50 
                               rounded-lg cursor-pointer hover:bg-blue-100 transition-colors">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileSelect}
                      className="hidden"
                    />
                    Replace Image
                  </div>
                </label>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}

