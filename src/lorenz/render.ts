import type { RenderSettings } from './types';

// Prepare the canvas for high-DPI rendering with rounded joins/caps.
export function setupCanvas(
  canvas: HTMLCanvasElement,
  size?: { width: number; height: number }
): CanvasRenderingContext2D | null {
  const dpr = window.devicePixelRatio || 1;
  const rect = size ?? canvas.getBoundingClientRect();

  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  canvas.style.width = `${rect.width}px`;
  canvas.style.height = `${rect.height}px`;

  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.scale(dpr, dpr);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  return ctx;
}

function subsamplePoints(points2D: Float32Array, step: number): Float32Array {
  const stride = Math.max(1, Math.floor(step));
  if (stride <= 1) return points2D;

  const totalPoints = points2D.length / 2;
  const sampled: number[] = [];
  for (let i = 0; i < totalPoints; i += stride) {
    sampled.push(points2D[i * 2], points2D[i * 2 + 1]);
  }

  // Ensure the last point is always present
  if (sampled[sampled.length - 2] !== points2D[points2D.length - 2]) {
    sampled.push(points2D[points2D.length - 2], points2D[points2D.length - 1]);
  }

  return new Float32Array(sampled);
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : { r: 255, g: 255, b: 255 };
}

function interpolateColor(
  color1: { r: number; g: number; b: number },
  color2: { r: number; g: number; b: number },
  t: number
): string {
  const r = Math.round(color1.r + (color2.r - color1.r) * t);
  const g = Math.round(color1.g + (color2.g - color1.g) * t);
  const b = Math.round(color1.b + (color2.b - color1.b) * t);
  return `rgb(${r}, ${g}, ${b})`;
}

function drawSmoothPath(
  ctx: CanvasRenderingContext2D,
  points2D: Float32Array,
  startPoint: number,
  endPoint: number
): void {
  const start = startPoint * 2;
  const end = endPoint * 2;
  const segmentPointCount = endPoint - startPoint + 1;

  if (segmentPointCount < 2) return;

  ctx.beginPath();
  ctx.moveTo(points2D[start], points2D[start + 1]);

  if (segmentPointCount === 2) {
    ctx.lineTo(points2D[end], points2D[end + 1]);
    ctx.stroke();
    return;
  }

  for (let i = start + 2; i < end; i += 2) {
    const xc = points2D[i];
    const yc = points2D[i + 1];
    const x2 = points2D[i + 2];
    const y2 = points2D[i + 3];
    ctx.quadraticCurveTo(xc, yc, x2, y2);
  }
  ctx.stroke();
}

export function renderLorenzSmooth(
  ctx: CanvasRenderingContext2D,
  points2D: Float32Array,
  renderSettings: RenderSettings
): void {
  const {
    lineWidth,
    backgroundColor,
    baseColor,
    colorMode,
    gradientStartColor,
    gradientEndColor,
    smoothFactor = 1,
  } = renderSettings;

  const sampled = subsamplePoints(points2D, smoothFactor);
  const numPoints = sampled.length / 2;

  const dpr = window.devicePixelRatio || 1;
  const logicalWidth = ctx.canvas.width / dpr;
  const logicalHeight = ctx.canvas.height / dpr;

  ctx.clearRect(0, 0, logicalWidth, logicalHeight);
  ctx.fillStyle = backgroundColor;
  ctx.fillRect(0, 0, logicalWidth, logicalHeight);

  if (numPoints < 2) return;

  ctx.lineWidth = lineWidth;

  if (colorMode === 'fixed') {
    ctx.strokeStyle = baseColor;
    drawSmoothPath(ctx, sampled, 0, numPoints - 1);
  } else {
    const startColor = hexToRgb(gradientStartColor);
    const endColor = hexToRgb(gradientEndColor);

    const batchSize = Math.max(2, Math.floor(numPoints / 256));

    for (let i = 0; i < numPoints - 1; i += batchSize - 1) {
      const t = i / numPoints;
      ctx.strokeStyle = interpolateColor(startColor, endColor, t);

      const endIdx = Math.min(i + batchSize, numPoints - 1);
      drawSmoothPath(ctx, sampled, i, endIdx);
    }
  }
}

// Keep legacy name for compatibility; now uses smoothed rendering.
export const renderLorenz = renderLorenzSmooth;

export type SvgOptions = {
  stroke?: string;
  strokeWidth?: number;
  background?: string;
  sampleStep?: number;
};

export function pointsToSVGPath(
  points2D: Float32Array,
  width: number,
  height: number,
  options: SvgOptions = {}
): string {
  const {
    stroke = '#ffffff',
    strokeWidth = 1,
    background = '#000000',
    sampleStep = 1,
  } = options;

  const sampled = subsamplePoints(points2D, sampleStep);

  if (sampled.length < 4) {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"></svg>`;
  }

  let d = `M ${sampled[0]} ${sampled[1]}`;
  for (let i = 2; i < sampled.length; i += 2) {
    const x = sampled[i];
    const y = sampled[i + 1];
    d += ` L ${x} ${y}`;
  }

  const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <rect width="100%" height="100%" fill="${background}" />
  <path d="${d}" fill="none" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linejoin="round" stroke-linecap="round" />
</svg>`.trim();

  return svg;
}

export function downloadSVG(svgString: string, filename = 'lorenz.svg'): void {
  const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
