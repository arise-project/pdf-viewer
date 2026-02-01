import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {
  title = 'Aspose PDF Demo';
  
  // Example PDF URL - you can change this to your own PDF
  pdfUrl: string = 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf';
  
  // Example: Load PDF from local asset
  // pdfUrl: string = 'assets/sample.pdf';
  
  // Or use binary data
  pdfData: ArrayBuffer | null = null;
  
  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file && file.type === 'application/pdf') {
      const reader = new FileReader();
      reader.onload = (e) => {
        this.pdfData = e.target?.result as ArrayBuffer;
        this.pdfUrl = ''; // Clear URL when using data
      };
      reader.readAsArrayBuffer(file);
    }
  }
}
