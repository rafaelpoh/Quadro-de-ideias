export type DrawingTool = 'brush' | 'bucket' | 'eraser' | 'line';

export interface Point {
  readonly x: number;
  readonly y: number;
}

export interface RGBAColor {
  readonly r: number;
  readonly g: number;
  readonly b: number;
  readonly a: number;
}
