// Global Aspose declarations

declare global {
  interface Window {
    AsposePDFWebWorker?: Worker;
    AsposePdfPrepare?: (buffer: ArrayBuffer, filename: string) => void;
    AsposePdfGetInfo?: (buffer: ArrayBuffer, filename: string) => AsposeResult;
    AsposePdfPagesToJpg?: (
      buffer: ArrayBuffer,
      filename: string,
      outputTemplate: string,
      dpi: number,
      startPage: number,
      endPage: number
    ) => AsposeResult;
    AsposePdfAddWatermark?: (
      buffer: ArrayBuffer,
      filename: string,
      text: string,
      font: string,
      fontSize: number,
      color: string,
      x: number,
      y: number,
      rotation: number,
      pageNumber: number,
      opacity: number,
      outputFilename: string
    ) => AsposeResult;
    AsposePdfAddStamp?: (
      buffer: ArrayBuffer,
      filename: string,
      imageFilename: string,
      pageIndex: number,
      x: number,
      y: number,
      width: number,
      height: number,
      rotation: number,
      opacity: number,
      outputFilename: string
    ) => AsposeResult;
    AsposePdfExtractText?: (
      buffer: ArrayBuffer,
      filename: string
    ) => AsposeTextResult;
    Module?: {
      Rotation: {
        on0: number;
        on90: number;
        on180: number;
        on270: number;
      };
      PdfPageSize: any;
    };
  }
}

export interface AsposeResult {
  errorCode: number;
  errorText?: string;
  fileNameResult?: string;
  filesCount?: number;
  filesNameResult?: string[];
  [key: string]: any;
}

export interface AsposeTextResult extends AsposeResult {
  extractText: string;
}

export interface PdfInfo {
  pagecount: number;
  title: string;
  author: string;
  subject: string;
  keywords: string;
  format: string;
  version: string;
  ispdfa: boolean;
  ispdfua: boolean;
  size: string;
  pagecount: number;
  annotationcount: number;
  imagecount: number;
}