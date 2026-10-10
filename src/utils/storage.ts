import { z } from 'zod';

/**
 * Utilitário de persistência segura com validação em tempo de execução via Zod.
 * Garante confiança zero (Zero Trust) nas fronteiras de I/O do navegador.
 */

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function safeGetStorage<T>(key: string, schema: z.ZodType<T, any, any>, fallback: T): T {
  try {
    const rawItem = localStorage.getItem(key);
    if (!rawItem) {
      return fallback;
    }

    const parsedJson: unknown = JSON.parse(rawItem);
    const result = schema.safeParse(parsedJson);

    if (result.success) {
      return result.data;
    }

    console.warn(`[Storage Warning] Dados inválidos detectados na chave "${key}". Aplicando fallback seguro:`, result.error);
    return fallback;
  } catch (error) {
    console.error(`[Storage Error] Falha ao recuperar chave "${key}":`, error);
    return fallback;
  }
}

export function safeSetStorage<T>(key: string, value: T): boolean {
  try {
    const serialized = JSON.stringify(value);
    localStorage.setItem(key, serialized);
    return true;
  } catch (error) {
    console.error(`[Storage Error] Falha ao salvar chave "${key}":`, error);
    return false;
  }
}

export function removeStorage(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch (error) {
    console.error(`[Storage Error] Falha ao remover chave "${key}":`, error);
  }
}
