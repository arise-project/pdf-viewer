import { Injectable } from '@angular/core';
import { AsposeResult, PdfInfo } from './aspose-pdf.types';

@Injectable({
  providedIn: 'root'
})
export class AsposePdfService {
  private worker: Worker | null = null;
  private isInitialized = false;
  private initPromise: Promise<void> | null = null;

  constructor() {
    // Lazy initialization - we'll initialize on first use
  }

  /**
   * Initialize Aspose PDF
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) {
      return;
    }

    if (this.initPromise) {
      return this.initPromise;
    }

    this.initPromise = new Promise(async (resolve, reject) => {
      try {
        // 1. Load the main script
        await this.loadScript('assets/aspose-pdf/AsposePDFforJS.js');
        
        // 2. Create web worker
        this.worker = new Worker('assets/aspose-pdf/AsposePDFforJS.js');
        window.AsposePDFWebWorker = this.worker;
        
        // 3. Wait for worker to be ready
        await this.waitForWorkerReady();
        
        // 4. Load global functions (they should be available after script loads)
        this.loadGlobalFunctions();
        
        this.isInitialized = true;
        console.log('Aspose PDF initialized successfully');
        resolve();
      } catch (error) {
        console.error('Failed to initialize Aspose PDF:', error);
        reject(error);
      }
    });

    return this.initPromise;
  }

  /**
   * Load a script dynamically
   */
  private loadScript(src: string): Promise<void> {
    return new Promise((resolve, reject) => {
      // Check if already loaded
      if (document.querySelector(`script[src="${src}"]`)) {
        resolve();
        return;
      }

      const script = document.createElement('script');
      script.src = src;
      script.type = 'text/javascript';
      
      script.onload = () => {
        console.log(`Script loaded: ${src}`);
        resolve();
      };
      
      script.onerror = (error) => {
        console.error(`Failed to load script: ${src}`, error);
        reject(new Error(`Failed to load script: ${src}`));
      };
      
      document.head.appendChild(script);
    });
  }

  /**
   * Wait for worker to be ready
   */
  private waitForWorkerReady(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.worker) {
        reject(new Error('Worker not created'));
        return;
      }

      const timeout = setTimeout(() => {
        reject(new Error('Worker initialization timeout'));
      }, 10000);

      this.worker.onmessage = (event) => {
        if (event.data === 'ready') {
          clearTimeout(timeout);
          console.log('Aspose worker ready');
          resolve();
        }
      };

      this.worker.onerror = (error) => {
        clearTimeout(timeout);
        reject(error);
      };
    });
  }

  /**
   * Load global functions into window object
   */
  private loadGlobalFunctions(): void {
    // These functions should be available globally after script loads
    // We just need to check they exist
    const requiredFunctions = [
      'AsposePdfPrepare',
      'AsposePdfGetInfo',
      'AsposePdfPagesToJpg',
      'AsposePdfAddWatermark',
      'AsposePdfAddStamp',
      'AsposePdfExtractText'
    ];

    for (const funcName of requiredFunctions) {
      if (typeof (window as any)[funcName] === 'undefined') {
        console.warn(`Aspose function ${funcName} not found`);
      }
    }
  }

  /**
   * Get PDF information
   */
  async getPdfInfo(buffer: ArrayBuffer, filename: string): Promise<PdfInfo> {
    await this.initialize();
    
    if (!window.AsposePdfGetInfo) {
      throw new Error('AsposePdfGetInfo not available');
    }

    const result = window.AsposePdfGetInfo(buffer, filename);
    
    if (result.errorCode !== 0) {
      throw new Error(`Aspose error: ${result.errorText}`);
    }

    return result as PdfInfo;
  }

  /**
   * Convert PDF page to image
   */
  async pageToImage(
    buffer: ArrayBuffer,
    filename: string,
    pageNumber: number,
    dpi: number = 150,
    scale: number = 1
  ): Promise<string> {
    await this.initialize();
    
    if (!window.AsposePdfPagesToJpg) {
      throw new Error('AsposePdfPagesToJpg not available');
    }

    // Calculate actual DPI based on scale
    const actualDpi = Math.floor(dpi * scale);
    
    const result = window.AsposePdfPagesToJpg(
      buffer,
      filename,
      `page-${pageNumber}.jpg`,
      actualDpi,
      pageNumber,
      pageNumber
    );
    
    if (result.errorCode !== 0) {
      throw new Error(`Aspose error: ${result.errorText}`);
    }

    // Convert image data to base64
    // Note: This depends on how Aspose returns the data
    // You might need to adjust this based on actual format
    return this.convertToDataUrl(result.filesNameResult?.[0], 'image/jpeg');
  }

  /**
   * Convert all pages to images
   */
  async pdfToImages(
    buffer: ArrayBuffer,
    filename: string,
    dpi: number = 150,
    scale: number = 1
  ): Promise<string[]> {
    await this.initialize();
    
    // First get page count
    const info = await this.getPdfInfo(buffer, filename);
    const pageCount = info.pagecount;
    
    // Convert each page
    const images: string[] = [];
    for (let i = 1; i <= pageCount; i++) {
      const image = await this.pageToImage(buffer, filename, i, dpi, scale);
      images.push(image);
    }
    
    return images;
  }

  /**
   * Add text watermark
   */
  async addTextWatermark(
    buffer: ArrayBuffer,
    filename: string,
    text: string,
    options: {
      pageNumber: number;
      x: number;
      y: number;
      fontSize?: number;
      font?: string;
      color?: string;
      rotation?: number;
      opacity?: number;
    }
  ): Promise<ArrayBuffer> {
    await this.initialize();
    
    if (!window.AsposePdfAddWatermark) {
      throw new Error('AsposePdfAddWatermark not available');
    }

    const {
      pageNumber = 1,
      x = 100,
      y = 100,
      fontSize = 32,
      font = 'Arial',
      color = '#000000',
      rotation = 0,
      opacity = 0.5
    } = options;

    const result = window.AsposePdfAddWatermark(
      buffer,
      filename,
      text,
      font,
      fontSize,
      color,
      x,
      y,
      rotation,
      pageNumber,
      opacity,
      'watermarked.pdf'
    );
    
    if (result.errorCode !== 0) {
      throw new Error(`Aspose error: ${result.errorText}`);
    }

    // Return the modified buffer
    // Note: You'll need to read the result file
    // This is a placeholder - adjust based on actual implementation
    return buffer;
  }

  /**
   * Add image stamp
   */
  async addImageStamp(
    buffer: ArrayBuffer,
    filename: string,
    imageBuffer: ArrayBuffer,
    imageFilename: string,
    options: {
      pageIndex: number;  // 0-based!
      x: number;
      y: number;
      width: number;
      height: number;
      rotation?: number;
      opacity?: number;
    }
  ): Promise<ArrayBuffer> {
    await this.initialize();
    
    if (!window.AsposePdfPrepare || !window.AsposePdfAddStamp) {
      throw new Error('Aspose functions not available');
    }

    // Prepare image first
    window.AsposePdfPrepare(imageBuffer, imageFilename);
    
    const {
      pageIndex = 0,
      x = 50,
      y = 50,
      width = 100,
      height = 50,
      rotation = 0,
      opacity = 1
    } = options;

    // Get rotation constant
    const rotationConstant = this.getRotationConstant(rotation);
    
    const result = window.AsposePdfAddStamp(
      buffer,
      filename,
      imageFilename,
      pageIndex,
      x,
      y,
      width,
      height,
      rotationConstant,
      opacity,
      'stamped.pdf'
    );
    
    if (result.errorCode !== 0) {
      throw new Error(`Aspose error: ${result.errorText}`);
    }

    // Return modified buffer
    // Placeholder - adjust based on actual implementation
    return buffer;
  }

  /**
   * Extract text from PDF
   */
  async extractText(buffer: ArrayBuffer, filename: string): Promise<string> {
    await this.initialize();
    
    if (!window.AsposePdfExtractText) {
      throw new Error('AsposePdfExtractText not available');
    }

    const result = window.AsposePdfExtractText(buffer, filename);
    
    if (result.errorCode !== 0) {
      throw new Error(`Aspose error: ${result.errorText}`);
    }

    return (result as any).extractText || '';
  }

  /**
   * Helper: Get rotation constant
   */
  private getRotationConstant(degrees: number): number {
    if (!window.Module?.Rotation) {
      return 0;
    }

    const { Rotation } = window.Module;
    
    // Normalize to 0-360
    const normalized = ((degrees % 360) + 360) % 360;
    
    // Map to closest standard rotation
    if (normalized >= 315 || normalized < 45) return Rotation.on0;
    if (normalized >= 45 && normalized < 135) return Rotation.on90;
    if (normalized >= 135 && normalized < 225) return Rotation.on180;
    return Rotation.on270;
  }

  /**
   * Helper: Convert to data URL
   */
  private convertToDataUrl(data: any, mimeType: string): string {
    if (!data) {
      return '';
    }

    if (typeof data === 'string') {
      if (data.startsWith('data:')) {
        return data;
      }
      // Assume it's base64
      return `data:${mimeType};base64,${data}`;
    }

    if (data instanceof ArrayBuffer || ArrayBuffer.isView(data)) {
      const bytes = new Uint8Array(data);
      const binary = bytes.reduce((acc, byte) => acc + String.fromCharCode(byte), '');
      return `data:${mimeType};base64,${btoa(binary)}`;
    }

    console.warn('Unknown data type for conversion:', typeof data);
    return '';
  }

  /**
   * Clean up resources
   */
  destroy(): void {
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }
    this.isInitialized = false;
    this.initPromise = null;
  }
}