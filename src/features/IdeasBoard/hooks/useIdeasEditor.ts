import { useRef, useState, useEffect, useCallback } from 'react';
import type { IdeasEditorStats } from '../types';

const STORAGE_KEY_IDEAS = 'myNotebookContent';

/**
 * Sanitiza rigorosamente HTML para montagem segura no DOM
 */
function sanitizeRawHtmlToFragment(rawHtml: string): DocumentFragment {
  const parser = new DOMParser();
  const doc = parser.parseFromString(rawHtml || '', 'text/html');
  const fragment = document.createDocumentFragment();

  function sanitizeNode(node: Node): Node | null {
    if (node.nodeType === Node.TEXT_NODE) {
      return document.createTextNode(node.textContent || '');
    }
    if (node.nodeType === Node.ELEMENT_NODE) {
      const el = node as HTMLElement;
      const allowedTags = ['DIV', 'P', 'SPAN', 'FONT', 'BR', 'B', 'I', 'U', 'STRONG', 'EM', 'H1', 'H2', 'H3', 'UL', 'OL', 'LI'];
      const tagName = el.tagName.toUpperCase();

      if (!allowedTags.includes(tagName)) {
        return document.createTextNode(el.textContent || '');
      }

      const cleanEl = document.createElement(el.tagName.toLowerCase());

      Array.from(el.attributes).forEach((attr) => {
        const name = attr.name.toLowerCase();
        // Permite apenas atributos de estilo visuais seguros
        if ((name === 'style' || name === 'color' || name === 'size') && !attr.value.toLowerCase().includes('javascript:')) {
          cleanEl.setAttribute(name, attr.value);
        }
      });

      el.childNodes.forEach((child) => {
        const cleanChild = sanitizeNode(child);
        if (cleanChild) cleanEl.appendChild(cleanChild);
      });

      return cleanEl;
    }
    return null;
  }

  doc.body.childNodes.forEach((child) => {
    const cleanNode = sanitizeNode(child);
    if (cleanNode) fragment.appendChild(cleanNode);
  });

  return fragment;
}

export function useIdeasEditor() {
  const editorRef = useRef<HTMLDivElement | null>(null);
  const [textColor, setTextColor] = useState<string>('#0f172a');
  const [fontSize, setFontSize] = useState<string>('3');
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [stats, setStats] = useState<IdeasEditorStats>({ words: 0, characters: 0 });

  const autoSaveTimeoutRef = useRef<number | null>(null);

  const calculateStats = useCallback(() => {
    if (!editorRef.current) return;
    const text = editorRef.current.innerText || '';
    const cleanText = text.trim();
    const words = cleanText ? cleanText.split(/\s+/).length : 0;
    const characters = text.length;
    setStats({ words, characters });
  }, []);

  const saveContent = useCallback((isManual = false) => {
    if (!editorRef.current) return;
    setSaveStatus('saving');

    const htmlContent = editorRef.current.innerHTML;
    try {
      localStorage.setItem(STORAGE_KEY_IDEAS, htmlContent);
      setSaveStatus('saved');
      if (isManual) {
        setTimeout(() => setSaveStatus('idle'), 2500);
      }
    } catch (err) {
      console.error('[Ideas Storage Error]', err);
      setSaveStatus('idle');
    }
  }, []);

  const handleInput = useCallback(() => {
    calculateStats();
    if (autoSaveTimeoutRef.current) {
      window.clearTimeout(autoSaveTimeoutRef.current);
    }
    autoSaveTimeoutRef.current = window.setTimeout(() => {
      saveContent(false);
    }, 1000);
  }, [calculateStats, saveContent]);

  const applyCommand = useCallback((command: string, value: string | undefined = undefined) => {
    if (!editorRef.current) return;
    editorRef.current.focus();
    document.execCommand(command, false, value);
    calculateStats();
  }, [calculateStats]);

  const handleTextColorChange = useCallback((color: string) => {
    setTextColor(color);
    applyCommand('foreColor', color);
  }, [applyCommand]);

  const handleFontSizeChange = useCallback((size: string) => {
    setFontSize(size);
    applyCommand('fontSize', size);
  }, [applyCommand]);

  const handleClear = useCallback(() => {
    if (!editorRef.current) return;
    editorRef.current.textContent = '';
    localStorage.removeItem(STORAGE_KEY_IDEAS);
    calculateStats();
    setSaveStatus('idle');
  }, [calculateStats]);

  // Carga inicial do conteúdo com sanitização
  useEffect(() => {
    if (!editorRef.current) return;
    const saved = localStorage.getItem(STORAGE_KEY_IDEAS);
    if (saved) {
      editorRef.current.textContent = '';
      const fragment = sanitizeRawHtmlToFragment(saved);
      editorRef.current.appendChild(fragment);
      calculateStats();
    }
  }, [calculateStats]);

  // Limpeza de timers
  useEffect(() => {
    return () => {
      if (autoSaveTimeoutRef.current) {
        window.clearTimeout(autoSaveTimeoutRef.current);
      }
    };
  }, []);

  return {
    editorRef,
    textColor,
    fontSize,
    saveStatus,
    stats,
    handleInput,
    handleTextColorChange,
    handleFontSizeChange,
    applyCommand,
    saveContent,
    handleClear,
  };
}
