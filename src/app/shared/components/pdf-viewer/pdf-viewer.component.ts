import { Component, Input, OnInit, OnDestroy, ElementRef, ViewChild, AfterViewInit } from '@angular/core';
import { AsposePdfService } from '../../services/aspose-pdf/aspose-pdf.service';
import { PdfInfo } from '../../services/aspose-pdf/aspose-pdf.types';

@Component({
  selector: 'app-pdf-viewer',
  templateUrl: './pdf-viewer.component.html',
  styleUrls: ['./pdf-viewer.component.scss']
})
export class PdfViewerComponent implements OnInit, OnDestroy, AfterViewInit {
  @ViewChild('pdfContainer', { static: false }) pdfContainer!: ElementRef;
  
  @Input() pdfUrl: string = '';
  @Input() pdfData: Uint8Array | ArrayBuffer | null = null;
  @Input() height: string = '600px';
  @Input() width: string = '100%';
  @Input() showToolbar: boolean = true;
  
  pdfInfo: PdfInfo | null = null;
  isLoading: boolean = false;
  error: string | null = null;
  pageCount: number = 0;
  currentPage: number = 1;
  
  constructor(private asposePdfService: AsposePdfService) {}
  
  ngOnInit(): void {
    this.loadPdf();
  }
  
  ngAfterViewInit(): void {
    // Initialize after view is ready
  }
  
  ngOnDestroy(): void {
    // Clean up resources if needed
  }
  
  async loadPdf(): Promise<void> {
    if (!this.pdfUrl && !this.pdfData) {
      this.error = 'No PDF source provided';
      return;
    }
    
    this.isLoading = true;
    this.error = null;
    
    try {
      if (this.pdfUrl) {
        // Load from URL
        await this.asposePdfService.loadFromUrl(this.pdfUrl);
      } else if (this.pdfData) {
        // Load from data
        await this.asposePdfService.loadFromArrayBuffer(this.pdfData);
      }
      
      this.pdfInfo = this.asposePdfService.getPdfInfo();
      this.pageCount = this.pdfInfo?.pageCount || 0;
      
      // Render PDF in the container
      await this.renderPdf();
      
    } catch (error) {
      console.error('Error loading PDF:', error);
      this.error = 'Failed to load PDF. Please try again.';
    } finally {
      this.isLoading = false;
    }
  }
  
  async renderPdf(): Promise<void> {
    if (!this.pdfContainer || !this.pdfInfo) {
      return;
    }
    
    try {
      // Clear previous content
      this.pdfContainer.nativeElement.innerHTML = '';
      
      // Here you would use Aspose.PDF to render the PDF
      // This is a placeholder - actual implementation depends on Aspose.PDF API
      const container = this.pdfContainer.nativeElement;
      
      // Example placeholder rendering
      if (this.pdfInfo) {
        const infoDiv = document.createElement('div');
        infoDiv.className = 'pdf-info';
        infoDiv.innerHTML = `
          <h4>PDF Information</h4>
          <p>Pages: ${this.pdfInfo.pageCount}</p>
          <p>Author: ${this.pdfInfo.author || 'Unknown'}</p>
          <p>Title: ${this.pdfInfo.title || 'Untitled'}</p>
        `;
        container.appendChild(infoDiv);
        
        // For demo purposes, show a message about PDF rendering
        const demoDiv = document.createElement('div');
        demoDiv.className = 'pdf-demo';
        demoDiv.innerHTML = `
          <p><strong>PDF Viewer Component</strong></p>
          <p>PDF would be rendered here using Aspose.PDF</p>
          <p>Current Page: ${this.currentPage} of ${this.pageCount}</p>
        `;
        demoDiv.style.border = '1px dashed #ccc';
        demoDiv.style.padding = '20px';
        demoDiv.style.textAlign = 'center';
        container.appendChild(demoDiv);
      }
      
    } catch (error) {
      console.error('Error rendering PDF:', error);
      this.error = 'Failed to render PDF.';
    }
  }
  
  nextPage(): void {
    if (this.currentPage < this.pageCount) {
      this.currentPage++;
      this.renderPdf();
    }
  }
  
  prevPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.renderPdf();
    }
  }
  
  goToPage(page: number): void {
    if (page >= 1 && page <= this.pageCount) {
      this.currentPage = page;
      this.renderPdf();
    }
  }
  
  reload(): void {
    this.loadPdf();
  }
  
  @Input()
  set pdfSource(source: string | Uint8Array | ArrayBuffer) {
    if (typeof source === 'string') {
      this.pdfUrl = source;
      this.pdfData = null;
    } else {
      this.pdfData = source;
      this.pdfUrl = '';
    }
    this.loadPdf();
  }
}