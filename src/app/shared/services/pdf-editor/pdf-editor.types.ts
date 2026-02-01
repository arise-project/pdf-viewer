export interface AnnotationTextProps {
  fontSize: number;
  color: string;
  background: string;
  opacity: number;
  font?: string;      // Added for Aspose
  rotate?: number;    // Added for Aspose
  text?: string;      // Added for Aspose
}

export interface AnnotationImgProps {
  src: string;
  type: string;
  opacity: number;
  rotate?: number;    // Added for Aspose
}

export interface AnnotationDrawProps {
  opacity: number;
  rotate?: number;    // Added for Aspose
  stroke?: string;
  strokeWidth?: number;
}

export interface Annotation {
  id: string;
  pageNum: number;
  type: 'text' | 'img' | 'draw' | 'rect' | 'ellipse';
  props: AnnotationTextProps | AnnotationImgProps | AnnotationDrawProps;
  zIndex: number;
  x?: number;        // Added for Aspose positioning
  y?: number;        // Added for Aspose positioning
  width?: number;    // Added for Aspose
  height?: number;   // Added for Aspose
}