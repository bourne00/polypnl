// ============================================
// Export Functions - PNG / JPG / SVG / PDF
// ============================================

import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { ensureFontsLoaded } from './fontLoader';
import type { ExportOptions } from '../types';

/**
 * Wait for all images in an element to load
 */
async function waitForImages(element: HTMLElement): Promise<void> {
  const images = element.querySelectorAll('img');
  const promises = Array.from(images).map((img) => {
    if (img.complete) return Promise.resolve();
    return new Promise<void>((resolve) => {
      img.onload = () => resolve();
      img.onerror = () => resolve();
    });
  });
  await Promise.all(promises);
}

/**
 * Export element as PNG
 */
export async function exportAsPng(
  element: HTMLElement,
  filename: string = 'poly_pnl.png',
  scale: number = 2
): Promise<void> {
  await ensureFontsLoaded();
  await waitForImages(element);
  
  const canvas = await html2canvas(element, {
    useCORS: true,
    allowTaint: false,
    scale: Math.max(1, window.devicePixelRatio * scale),
    backgroundColor: null,
    logging: false,
  });
  
  const dataUrl = canvas.toDataURL('image/png');
  downloadFile(dataUrl, filename);
}

/**
 * Export element as JPG
 */
export async function exportAsJpg(
  element: HTMLElement,
  filename: string = 'poly_pnl.jpg',
  quality: number = 0.92,
  scale: number = 2
): Promise<void> {
  await ensureFontsLoaded();
  await waitForImages(element);
  
  const canvas = await html2canvas(element, {
    useCORS: true,
    allowTaint: false,
    scale: Math.max(1, window.devicePixelRatio * scale),
    backgroundColor: '#FFFFFF',
    logging: false,
  });
  
  const dataUrl = canvas.toDataURL('image/jpeg', quality);
  downloadFile(dataUrl, filename);
}

/**
 * Export element as PDF
 */
export async function exportAsPdf(
  element: HTMLElement,
  filename: string = 'poly_pnl.pdf',
  scale: number = 2
): Promise<void> {
  await ensureFontsLoaded();
  await waitForImages(element);
  
  const canvas = await html2canvas(element, {
    useCORS: true,
    allowTaint: false,
    scale: Math.max(1, window.devicePixelRatio * scale),
    backgroundColor: '#FFFFFF',
    logging: false,
  });
  
  const imgData = canvas.toDataURL('image/png');
  const imgWidth = canvas.width;
  const imgHeight = canvas.height;
  
  // Calculate PDF dimensions (A4 or fit to image)
  const pdfWidth = imgWidth * 0.264583; // Convert px to mm (assuming 96 DPI)
  const pdfHeight = imgHeight * 0.264583;
  
  const pdf = new jsPDF({
    orientation: pdfWidth > pdfHeight ? 'landscape' : 'portrait',
    unit: 'mm',
    format: [pdfWidth, pdfHeight],
  });
  
  pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
  pdf.save(filename);
}

/**
 * Generate SVG string from card config
 */
export function generateSvg(
  element: HTMLElement,
  width: number,
  height: number,
  backgroundDataUrl?: string
): string {
  // Get computed styles
  const styles = window.getComputedStyle(element);
  const backgroundColor = styles.backgroundColor;
  
  // Build SVG
  let svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" 
     width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <style>
      @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&amp;display=swap');
    </style>
  </defs>
  
  <!-- Background -->
  <rect width="100%" height="100%" fill="${backgroundColor}"/>
`;

  // Add background image if present
  if (backgroundDataUrl) {
    svg += `  <image href="${backgroundDataUrl}" width="100%" height="100%" preserveAspectRatio="xMidYMid slice"/>
`;
  }

  // Note: Full SVG generation would require parsing all child elements
  // For now, we provide a basic structure. Complex cards should use PNG export.
  
  svg += `</svg>`;
  
  return svg;
}

/**
 * Export as SVG file
 */
export async function exportAsSvg(
  element: HTMLElement,
  filename: string = 'poly_pnl.svg',
  width: number,
  height: number,
  backgroundDataUrl?: string
): Promise<void> {
  const svgString = generateSvg(element, width, height, backgroundDataUrl);
  const blob = new Blob([svgString], { type: 'image/svg+xml' });
  const url = URL.createObjectURL(blob);
  downloadFile(url, filename);
  URL.revokeObjectURL(url);
}

/**
 * Download a file from URL or data URL
 */
function downloadFile(url: string, filename: string): void {
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Export using options object
 */
export async function exportCard(
  element: HTMLElement,
  options: ExportOptions
): Promise<void> {
  const { format, scale, quality, filename, compatibilityMode } = options;
  
  // Apply compatibility mode styles if needed
  if (compatibilityMode) {
    element.style.backdropFilter = 'none';
    element.style.mixBlendMode = 'normal';
  }
  
  try {
    switch (format) {
      case 'png':
        await exportAsPng(element, filename, scale);
        break;
      case 'jpg':
        await exportAsJpg(element, filename, quality, scale);
        break;
      case 'pdf':
        await exportAsPdf(element, filename, scale);
        break;
      case 'svg':
        const rect = element.getBoundingClientRect();
        await exportAsSvg(element, filename, rect.width * scale, rect.height * scale);
        break;
    }
  } finally {
    // Restore styles if compatibility mode was used
    if (compatibilityMode) {
      element.style.backdropFilter = '';
      element.style.mixBlendMode = '';
    }
  }
}

/**
 * Native share (mobile)
 */
export async function shareCard(
  element: HTMLElement,
  title: string = 'My PNL Card'
): Promise<boolean> {
  if (!navigator.share || !navigator.canShare) {
    return false;
  }
  
  try {
    await ensureFontsLoaded();
    
    const canvas = await html2canvas(element, {
      useCORS: true,
      allowTaint: false,
      scale: 2,
      backgroundColor: null,
      logging: false,
    });
    
    const blob = await new Promise<Blob>((resolve) => {
      canvas.toBlob((blob) => resolve(blob!), 'image/png');
    });
    
    const file = new File([blob], 'poly_pnl.png', { type: 'image/png' });
    
    if (navigator.canShare({ files: [file] })) {
      await navigator.share({
        title,
        files: [file],
      });
      return true;
    }
  } catch (error) {
    console.error('Share failed:', error);
  }
  
  return false;
}

/**
 * Copy card to clipboard
 */
export async function copyCardToClipboard(element: HTMLElement): Promise<boolean> {
  try {
    await ensureFontsLoaded();
    
    const canvas = await html2canvas(element, {
      useCORS: true,
      allowTaint: false,
      scale: 2,
      backgroundColor: null,
      logging: false,
    });
    
    const blob = await new Promise<Blob>((resolve) => {
      canvas.toBlob((blob) => resolve(blob!), 'image/png');
    });
    
    await navigator.clipboard.write([
      new ClipboardItem({ 'image/png': blob }),
    ]);
    
    return true;
  } catch (error) {
    console.error('Copy to clipboard failed:', error);
    return false;
  }
}

