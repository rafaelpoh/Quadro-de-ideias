import type { RGBAColor } from '../types';

function colorsMatch(c1: RGBAColor, c2: RGBAColor, tolerance = 15): boolean {
  return (
    Math.abs(c1.r - c2.r) <= tolerance &&
    Math.abs(c1.g - c2.g) <= tolerance &&
    Math.abs(c1.b - c2.b) <= tolerance &&
    Math.abs(c1.a - c2.a) <= tolerance
  );
}

function getPixelColor(imageData: ImageData, x: number, y: number): RGBAColor {
  const index = (y * imageData.width + x) * 4;
  return {
    r: imageData.data[index],
    g: imageData.data[index + 1],
    b: imageData.data[index + 2],
    a: imageData.data[index + 3],
  };
}

function setPixelColor(imageData: ImageData, x: number, y: number, color: RGBAColor): void {
  const index = (y * imageData.width + x) * 4;
  imageData.data[index] = color.r;
  imageData.data[index + 1] = color.g;
  imageData.data[index + 2] = color.b;
  imageData.data[index + 3] = color.a;
}

/**
 * Algoritmo otimizado de Flood Fill (Balde de Tinta) por varredura de linhas
 */
export function executeFloodFill(
  ctx: CanvasRenderingContext2D,
  startX: number,
  startY: number,
  fillColor: RGBAColor
): void {
  const width = ctx.canvas.width;
  const height = ctx.canvas.height;

  if (startX < 0 || startX >= width || startY < 0 || startY >= height) return;

  const imageData = ctx.getImageData(0, 0, width, height);
  const targetColor = getPixelColor(imageData, startX, startY);

  if (colorsMatch(targetColor, fillColor, 0)) return;

  const stack: Array<[number, number]> = [[startX, startY]];

  while (stack.length > 0) {
    const popItem = stack.pop();
    if (!popItem) break;
    const [x, y] = popItem;

    let ly = y;
    while (ly >= 0 && colorsMatch(getPixelColor(imageData, x, ly), targetColor)) {
      ly--;
    }
    ly++;

    let reachedLeft = false;
    let reachedRight = false;

    while (ly < height && colorsMatch(getPixelColor(imageData, x, ly), targetColor)) {
      setPixelColor(imageData, x, ly, fillColor);

      if (x > 0) {
        if (colorsMatch(getPixelColor(imageData, x - 1, ly), targetColor)) {
          if (!reachedLeft) {
            stack.push([x - 1, ly]);
            reachedLeft = true;
          }
        } else if (reachedLeft) {
          reachedLeft = false;
        }
      }

      if (x < width - 1) {
        if (colorsMatch(getPixelColor(imageData, x + 1, ly), targetColor)) {
          if (!reachedRight) {
            stack.push([x + 1, ly]);
            reachedRight = true;
          }
        } else if (reachedRight) {
          reachedRight = false;
        }
      }

      ly++;
    }
  }

  ctx.putImageData(imageData, 0, 0);
}
