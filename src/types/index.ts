/**
 * Shared Global Types & Contracts
 */

export type ActiveBoard = 'drawing' | 'ideas' | 'postits';

export type ThemeMode = 'light' | 'dark';

export interface BoardNavItem {
  readonly id: ActiveBoard;
  readonly label: string;
  readonly description: string;
  readonly iconName: string;
}
