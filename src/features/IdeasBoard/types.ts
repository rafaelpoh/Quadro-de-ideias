import { z } from 'zod';

export const IdeaContentSchema = z.string();

export interface IdeasEditorStats {
  readonly words: number;
  readonly characters: number;
}
