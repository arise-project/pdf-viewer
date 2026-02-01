import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PdfViewerComponent } from './components/pdf-viewer/pdf-viewer.component';

@NgModule({
  declarations: [
    PdfViewerComponent
  ],
  imports: [
    CommonModule,
    FormsModule
  ],
  exports: [
    PdfViewerComponent
  ]
})
export class SharedModule { }