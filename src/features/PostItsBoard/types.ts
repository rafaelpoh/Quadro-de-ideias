import { z } from 'zod';

export interface PostIt {
  readonly id: string;
  readonly text: string;
  readonly color: string;
  readonly fontColor: string;
  readonly isArchived: boolean;
  readonly rotation: number;
  readonly createdAt: number;
}

export const RawPostItSchema = z.union([
  z.string().transform((text): PostIt => ({
    id: `id_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    text,
    color: '#fef08a',
    fontColor: '#000000',
    isArchived: false,
    rotation: (Math.random() * 2 - 1) * 1.5,
    createdAt: Date.now(),
  })),
  z.object({
    id: z.string().optional(),
    text: z.string().default(''),
    color: z.string().default('#fef08a'),
    fontColor: z.string().default('#000000'),
    isArchived: z.boolean().optional().default(false),
    rotation: z.number().optional(),
    createdAt: z.number().optional().default(Date.now),
  }).transform((obj): PostIt => ({
    id: obj.id || `id_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    text: obj.text,
    color: obj.color,
    fontColor: obj.fontColor,
    isArchived: !!obj.isArchived,
    rotation: obj.rotation ?? (Math.random() * 2 - 1) * 1.5,
    createdAt: obj.createdAt,
  })),
]);

export const PostItListSchema = z.array(RawPostItSchema);
