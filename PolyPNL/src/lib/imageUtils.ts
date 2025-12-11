// ============================================
// Image Utilities - Upload, Crop, Process
// ============================================

import type { CropArea, ImageConfig } from '../types';

/**
 * Handle file upload and convert to data URL
 * Returns data URL and image dimensions
 */
export function handleFileUpload(file: File): Promise<{ dataUrl: string; width: number; height: number }> {
  return new Promise((resolve, reject) => {
    // Validate file type
    if (!file.type.startsWith('image/')) {
      reject(new Error('Please upload a valid image file'));
      return;
    }

    const reader = new FileReader();
    
    reader.onload = () => {
      const dataUrl = reader.result as string;
      const img = new Image();
      
      img.onload = () => {
        resolve({
          dataUrl,
          width: img.naturalWidth,
          height: img.naturalHeight,
        });
      };
      
      img.onerror = () => {
        reject(new Error('Failed to load image'));
      };
      
      img.src = dataUrl;
    };
    
    reader.onerror = () => {
      reject(new Error('Failed to read file'));
    };
    
    reader.readAsDataURL(file);
  });
}

/**
 * Create cropped image from data URL and crop area
 */
export async function createCroppedImage(
  imageSrc: string,
  cropArea: CropArea,
  outputWidth?: number,
  outputHeight?: number
): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      if (!ctx) {
        reject(new Error('Failed to get canvas context'));
        return;
      }

      // Use output dimensions or crop area dimensions
      canvas.width = outputWidth || cropArea.width;
      canvas.height = outputHeight || cropArea.height;

      // Draw cropped image
      ctx.drawImage(
        img,
        cropArea.x,
        cropArea.y,
        cropArea.width,
        cropArea.height,
        0,
        0,
        canvas.width,
        canvas.height
      );

      resolve(canvas.toDataURL('image/png'));
    };
    
    img.onerror = () => {
      reject(new Error('Failed to load image for cropping'));
    };
    
    img.src = imageSrc;
  });
}

/**
 * Get crop area from react-easy-crop output
 */
export function getCroppedAreaPixels(
  mediaSize: { width: number; height: number },
  croppedAreaPercentage: { x: number; y: number; width: number; height: number }
): CropArea {
  return {
    x: Math.round((croppedAreaPercentage.x / 100) * mediaSize.width),
    y: Math.round((croppedAreaPercentage.y / 100) * mediaSize.height),
    width: Math.round((croppedAreaPercentage.width / 100) * mediaSize.width),
    height: Math.round((croppedAreaPercentage.height / 100) * mediaSize.height),
  };
}

/**
 * Resize image to maximum dimensions while maintaining aspect ratio
 */
export function resizeImage(
  dataUrl: string,
  maxWidth: number,
  maxHeight: number,
  quality: number = 0.92
): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    
    img.onload = () => {
      let { width, height } = img;
      
      // Calculate new dimensions
      if (width > maxWidth) {
        height = (height * maxWidth) / width;
        width = maxWidth;
      }
      
      if (height > maxHeight) {
        width = (width * maxHeight) / height;
        height = maxHeight;
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Failed to get canvas context'));
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    
    img.onerror = () => reject(new Error('Failed to load image'));
    img.src = dataUrl;
  });
}

/**
 * Convert external URL to data URL via fetch (for CORS-safe images)
 */
export async function urlToDataUrl(url: string): Promise<string> {
  try {
    const response = await fetch(url);
    const blob = await response.blob();
    
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  } catch (error) {
    throw new Error('Failed to convert URL to data URL. The image may not support CORS.');
  }
}

/**
 * Check if an image URL is a data URL
 */
export function isDataUrl(url: string): boolean {
  return url.startsWith('data:');
}

/**
 * Get image dimensions from a URL
 */
export function getImageDimensions(url: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
    img.onerror = reject;
    img.src = url;
  });
}

/**
 * Create image config from uploaded file
 */
export async function createImageConfig(file: File): Promise<ImageConfig> {
  const { dataUrl, width, height } = await handleFileUpload(file);
  
  return {
    dataUrl,
    naturalWidth: width,
    naturalHeight: height,
    zoom: 1,
  };
}

/**
 * Calculate aspect ratio
 */
export function calculateAspectRatio(width: number, height: number): number {
  return width / height;
}

/**
 * Get dimensions for a given aspect ratio
 */
export function getDimensionsForAspectRatio(
  aspectRatio: number,
  maxWidth: number,
  maxHeight: number
): { width: number; height: number } {
  let width = maxWidth;
  let height = width / aspectRatio;
  
  if (height > maxHeight) {
    height = maxHeight;
    width = height * aspectRatio;
  }
  
  return { width: Math.round(width), height: Math.round(height) };
}

