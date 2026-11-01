import html2canvas from 'html2canvas';

export interface Options {
  filter?: (domNode: HTMLElement) => boolean;
  backgroundColor?: string;
  width?: number;
  height?: number;
  style?: any;
  quality?: number;
  cacheBust?: boolean;
  imagePlaceholder?: string;
  pixelRatio?: number;
  skipFonts?: boolean;
  fontEmbedCSS?: string;
  canvasWidth?: number;
  canvasHeight?: number;
}

/**
 * Universal fallback shim for html-to-image backed by html2canvas.
 * Guarantees zero Rollup resolution errors in production builds (Cloudflare, Vercel, Netlify, Render).
 */
export const toPng = async (node: HTMLElement, options?: Options): Promise<string> => {
  const canvas = await html2canvas(node, {
    scale: options?.pixelRatio || 3,
    useCORS: true,
    allowTaint: true,
    backgroundColor: options?.backgroundColor || '#FFFFFF',
    width: options?.width || (node.offsetWidth || 480),
    height: options?.height || (node.offsetHeight || 301),
    windowWidth: options?.width || (node.offsetWidth || 480),
    windowHeight: options?.height || (node.offsetHeight || 301),
    logging: false,
  });
  return canvas.toDataURL('image/png', options?.quality ?? 1.0);
};

export const toJpeg = async (node: HTMLElement, options?: Options): Promise<string> => {
  const canvas = await html2canvas(node, {
    scale: options?.pixelRatio || 3,
    useCORS: true,
    allowTaint: true,
    backgroundColor: options?.backgroundColor || '#FFFFFF',
    width: options?.width || (node.offsetWidth || 480),
    height: options?.height || (node.offsetHeight || 301),
    logging: false,
  });
  return canvas.toDataURL('image/jpeg', options?.quality ?? 0.95);
};

export const toBlob = async (node: HTMLElement, options?: Options): Promise<Blob | null> => {
  const canvas = await html2canvas(node, {
    scale: options?.pixelRatio || 3,
    useCORS: true,
    allowTaint: true,
    backgroundColor: options?.backgroundColor || '#FFFFFF',
    width: options?.width || (node.offsetWidth || 480),
    height: options?.height || (node.offsetHeight || 301),
    logging: false,
  });
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/png', options?.quality ?? 1.0);
  });
};

export const toSvg = async (node: HTMLElement, options?: Options): Promise<string> => {
  return toPng(node, options);
};

export const toPixelData = async (node: HTMLElement, options?: Options): Promise<Uint8ClampedArray> => {
  const canvas = await html2canvas(node, {
    scale: options?.pixelRatio || 1,
    useCORS: true,
    allowTaint: true,
    backgroundColor: options?.backgroundColor || '#FFFFFF',
    logging: false,
  });
  const ctx = canvas.getContext('2d');
  if (!ctx) return new Uint8ClampedArray();
  return ctx.getImageData(0, 0, canvas.width, canvas.height).data;
};

export default {
  toPng,
  toJpeg,
  toBlob,
  toSvg,
  toPixelData,
};
