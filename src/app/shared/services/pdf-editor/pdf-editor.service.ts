import { Injectable, ChangeDetectorRef } from '@angular/core';
import { BehaviorSubject, Observable, Subject } from 'rxjs';
import { AsposePdfService } from '../aspose-pdf/aspose-pdf.service';
import { 
  Annotation, 
  AnnotationDrawProps, 
  AnnotationImgProps, 
  AnnotationTextProps,
  PageAnnotationsMap,
  ScaleChangeEvent,
  FocusedAnnotation
} from './pdf-editor.types';

@Injectable({
  providedIn: 'root'
})
export class PdfEditorService {
  // File storage
  private currentFile: File | null = null;
  private fileBuffer: ArrayBuffer | null = null;
  
  // State
  scale = 1;
  currPageIndex = 0;
  pageAnnotationsMap = new BehaviorSubject<PageAnnotationsMap>({});
  focusedAnnotation: FocusedAnnotation = null;
  
  // Subjects for events
  scaleChanged = new Subject<ScaleChangeEvent>();
  focusedAnnotationChanged = new Subject<any>();
  annotationRectDestroyed = new Subject<Annotation>();
  
  // Page info
  pageNums: number[] = [];
  pageImages: string[] = [];

  constructor(
    private asposeService: AsposePdfService,
    private cdr: ChangeDetectorRef
  ) {}

  /**
   * Load PDF file
   */
  async loadFile(file: File): Promise<void> {
    this.currentFile = file;
    
    try {
      // Read file to buffer
      this.fileBuffer = await file.arrayBuffer();
      
      // Get PDF info
      const info = await this.asposeService.getPdfInfo(this.fileBuffer, file.name);
      this.pageNums = Array.from({ length: info.pagecount }, (_, i) => i + 1);
      
      // Load first page image
      await this.loadPageImages();
      
      // Initialize annotations map
      this.initPageAnnotations();
      
      console.log(`PDF loaded: ${file.name}, ${info.pagecount} pages`);
    } catch (error) {
      console.error('Failed to load PDF:', error);
      throw error;
    }
  }

  /**
   * Load images for all pages
   */
  private async loadPageImages(): Promise<void> {
    if (!this.fileBuffer || !this.currentFile) {
      return;
    }

    this.pageImages = [];
    
    for (let pageNum of this.pageNums) {
      try {
        const image = await this.asposeService.pageToImage(
          this.fileBuffer,
          this.currentFile.name,
          pageNum,
          150,
          this.scale
        );
        this.pageImages.push(image);
      } catch (error) {
        console.error(`Failed to load page ${pageNum}:`, error);
        this.pageImages.push(''); // Push empty string as placeholder
      }
    }
  }

  /**
   * Get image for specific page
   */
  getPageImage(pageNumber: number): string {
    if (pageNumber < 1 || pageNumber > this.pageImages.length) {
      return '';
    }
    return this.pageImages[pageNumber - 1];
  }

  /**
   * Change scale and reload images
   */
  async changeScale(delta: number): Promise<void> {
    const prev = this.scale;
    const curr = prev + delta;
    
    if (curr < 0.25 || curr > 3) {
      return; // Limit scale range
    }
    
    this.scale = curr;
    this.scaleChanged.next({ prev, curr });
    
    // Reload images with new scale
    await this.loadPageImages();
    
    // Trigger change detection
    if (this.cdr) {
      this.cdr.detectChanges();
    }
  }

  /**
   * Initialize annotations map
   */
  private initPageAnnotations(): void {
    const map: PageAnnotationsMap = {};
    this.pageNums.forEach(num => map[num] = []);
    this.pageAnnotationsMap.next(map);
  }

  /**
   * Add annotation
   */
  addAnnotation(annotation: Annotation): void {
    const map = this.pageAnnotationsMap.getValue();
    map[annotation.pageNum].push({
      ...annotation,
      id: `annotation-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    });
    this.pageAnnotationsMap.next(map);
  }

  /**
   * Export PDF with annotations
   */
  async export(): Promise<ArrayBuffer> {
    if (!this.fileBuffer || !this.currentFile) {
      throw new Error('No file loaded');
    }

    const map = this.pageAnnotationsMap.getValue();
    let exportBuffer = this.fileBuffer;

    // Apply annotations
    for (const pageNum of this.pageNums) {
      const annotations = map[pageNum];
      if (!annotations.length) continue;

      for (const annotation of annotations) {
        exportBuffer = await this.applyAnnotation(exportBuffer, annotation);
      }
    }

    return exportBuffer;
  }

  /**
   * Apply single annotation to PDF
   */
  private async applyAnnotation(
    buffer: ArrayBuffer,
    annotation: Annotation
  ): Promise<ArrayBuffer> {
    if (!this.currentFile) {
      return buffer;
    }

    switch (annotation.type) {
      case 'text':
        return this.applyTextAnnotation(buffer, annotation);
      case 'img':
        return this.applyImageAnnotation(buffer, annotation);
      default:
        console.warn(`Annotation type ${annotation.type} not implemented`);
        return buffer;
    }
  }

  /**
   * Apply text annotation
   */
  private async applyTextAnnotation(
    buffer: ArrayBuffer,
    annotation: Annotation
  ): Promise<ArrayBuffer> {
    const props = annotation.props as AnnotationTextProps;
    
    return this.asposeService.addTextWatermark(
      buffer,
      this.currentFile!.name,
      props.text || 'Annotation',
      {
        pageNumber: annotation.pageNum,
        x: annotation.x || 100,
        y: annotation.y || 100,
        fontSize: props.fontSize || 12,
        font: props.font || 'Arial',
        color: props.color || '#000000',
        rotation: props.rotate || 0,
        opacity: props.opacity || 1
      }
    );
  }

  /**
   * Apply image annotation
   */
  private async applyImageAnnotation(
    buffer: ArrayBuffer,
    annotation: Annotation
  ): Promise<ArrayBuffer> {
    const props = annotation.props as AnnotationImgProps;
    
    // Convert base64 image to ArrayBuffer
    const imageBuffer = this.base64ToArrayBuffer(props.src);
    
    return this.asposeService.addImageStamp(
      buffer,
      this.currentFile!.name,
      imageBuffer,
      `annotation-${annotation.id}.png`,
      {
        pageIndex: annotation.pageNum - 1, // Convert to 0-based
        x: annotation.x || 50,
        y: annotation.y || 50,
        width: annotation.width || 100,
        height: annotation.height || 100,
        rotation: props.rotate || 0,
        opacity: props.opacity || 1
      }
    );
  }

  /**
   * Convert base64 to ArrayBuffer
   */
  private base64ToArrayBuffer(base64: string): ArrayBuffer {
    const binaryString = atob(base64.split(',')[1]);
    const bytes = new Uint8Array(binaryString.length);
    
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    
    return bytes.buffer;
  }

  // Getters
  get pageAnnotationsMap$(): Observable<PageAnnotationsMap> {
    return this.pageAnnotationsMap.asObservable();
  }

  get currentPageNum(): number {
    return this.currPageIndex + 1;
  }

  get totalPages(): number {
    return this.pageNums.length;
  }

  // Simple methods for now - expand as needed
  setCurrentPage(index: number): void {
    this.currPageIndex = index;
  }

  destroyAnnotation(annotation: Annotation): void {
    const map = this.pageAnnotationsMap.getValue();
    const pageAnnotations = map[annotation.pageNum];
    const index = pageAnnotations.findIndex(a => a.id === annotation.id);
    
    if (index !== -1) {
      pageAnnotations.splice(index, 1);
      this.pageAnnotationsMap.next(map);
      this.annotationRectDestroyed.next(annotation);
    }
  }

  clearAllAnnotations(): void {
    const map = this.pageAnnotationsMap.getValue();
    Object.keys(map).forEach(pageNum => {
      map[parseInt(pageNum)] = [];
    });
    this.pageAnnotationsMap.next(map);
  }
}