import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <div class="app-container">
      <h1>ðŸ“„ PDF Editor with Aspose</h1>
      
      <div class="file-section">
        <input 
          type="file" 
          accept=".pdf" 
          (change)="onFileSelected($event)"
          #fileInput
          style="display: none"
        >
        
        <button (click)="fileInput.click()" class="btn-primary">
          ðŸ“‚ Select PDF
        </button>
        
        <span *ngIf="selectedFile" class="file-name">
          {{ selectedFile.name }} ({{ (selectedFile.size / 1024 / 1024).toFixed(2) }} MB)
        </span>
      </div>
      
      <div *ngIf="selectedFile" class="editor-section">
        <app-pdf-viewer [pdfFile]="selectedFile"></app-pdf-viewer>
      </div>
      
      <div *ngIf="!selectedFile" class="placeholder">
        <p>Select a PDF file to start editing</p>
        <p class="hint">Supports: Text annotations, Image stamps, Watermarks</p>
      </div>
    </div>
  `,
  styles: [`
    .app-container {
      padding: 20px;
      max-width: 1200px;
      margin: 0 auto;
    }
    
    h1 {
      color: #333;
      margin-bottom: 24px;
    }
    
    .file-section {
      display: flex;
      align-items: center;
      gap: 16px;
      margin-bottom: 24px;
      padding: 16px;
      background: #f8f9fa;
      border-radius: 8px;
    }
    
    .btn-primary {
      padding: 10px 20px;
      background: #007bff;
      color: white;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-size: 16px;
    }
    
    .file-name {
      color: #666;
      font-size: 14px;
    }
    
    .editor-section {
      border: 1px solid #ddd;
      border-radius: 8px;
      overflow: hidden;
      height: 600px;
    }
    
    .placeholder {
      text-align: center;
      padding: 60px 20px;
      color: #666;
      border: 2px dashed #ddd;
      border-radius: 8px;
      margin-top: 20px;
    }
    
    .hint {
      font-size: 14px;
      color: #999;
      margin-top: 8px;
    }
  `]
})
export class AppComponent {
  selectedFile: File | null = null;

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file && file.type === 'application/pdf') {
      this.selectedFile = file;
    } else {
      alert('Please select a valid PDF file');
    }
  }
}