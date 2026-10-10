import type { Point, RGBAColor } from '../types';

export function hexToRgba(hex: string, alpha = 255): RGBAColor {
  let cleanHex = hex.replace('#', '');
  if (cleanHex.length === 3) {
    cleanHex = cleanHex.split('').map((c) => c + c).join('');
  }
  const num = parseInt(cleanHex, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
    a: alpha,
  };
}

export function bresenhamLine(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  callback: (x: number, y: number) => void
): void {
  let cx0 = Math.floor(x0);
  let cy0 = Math.floor(y0);
  const cx1 = Math.floor(x1);
  const cy1 = Math.floor(y1);

  const dx = Math.abs(cx1 - cx0);
  const dy = Math.abs(cy1 - cy0);
  const sx = cx0 < cx1 ? 1 : -1;
  const sy = cy0 < cy1 ? 1 : -1;
  let err = dx - dy;

  while (true) {
    callback(cx0, cy0);
    if (cx0 === cx1 && cy0 === cy1) break;
    const e2 = 2 * err;
    if (e2 > -dy) {
      err -= dy;
      cx0 += sx;
    }
    if (e2 < dx) {
      err += dx;
      cy0 += sy;
    }
  }
}

export function eraseInCircle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  colorToErase: RGBAColor
): void {
  const startX = Math.floor(Math.max(0, x - radius));
  const startY = Math.floor(Math.max(0, y - radius));
  const endX = Math.ceil(Math.min(ctx.canvas.width, x + radius));
  const endY = Math.ceil(Math.min(ctx.canvas.height, y + radius));
  const width = endX - startX;
  const height = endY - startY;

  if (width <= 0 || height <= 0) return;

  const imageData = ctx.getImageData(startX, startY, width, height);
  const data = imageData.data;
  const tolerance = 25;

  for (let i = 0; i < height; i++) {
    for (let j = 0; j < width; j++) {
      const currentX = startX + j;
      const currentY = startY + i;
      const dx = currentX - x;
      const dy = currentY - y;

      if (dx * dx + dy * dy <= radius * radius) {
        const index = (i * width + j) * 4;
        const r = data[index];
        const g = data[index + 1];
        const b = data[index + 2];

        // Apaga se a cor coincidir com a cor de borracha selecionada
        if (
          Math.abs(r - colorToErase.r) < tolerance &&
          Math.abs(g - colorToErase.g) < tolerance &&
          Math.abs(b - colorToErase.b) < tolerance
        ) {
          data[index + 3] = 0; // Torna transparente
        }
      }
    }
  }

  ctx.putImageData(imageData, startX, startY);
}

export function drawStraightLine(
  ctx: CanvasRenderingContext2D,
  start: Point,
  end: Point,
  color: string,
  lineWidth: number
): void {
  ctx.save();
  ctx.globalCompositeOperation = 'source-over';
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';
  ctx.strokeStyle = color;

  ctx.beginPath();
  ctx.moveTo(start.x, start.y);
  ctx.lineTo(end.x, end.y);
  ctx.stroke();
  ctx.restore();
}

export function downloadCanvas(canvas: HTMLCanvasElement, filename = 'meu-desenho.png'): void {
  const dataUrl = canvas.toDataURL('image/png');
  const anchor = document.createElement('a');
  anchor.href = dataUrl;
  anchor.download = filename;
  anchor.click();
}
