/**
 * quadro-ideias.js - Módulo do Quadro de Ideias (Bloco de Notas)
 * ES Modules, Anti-XSS rigoroso via Sanitização Programática do DOM.
 */

import { qs, delegate, debounce, safeSetStorage, safeGetStorage } from "./utils.js";

const STORAGE_KEY_IDEAS = "myNotebookContent";

/**
 * Sanitiza o HTML salvando o DOM estruturalmente sem innerHTML inseguro.
 * @param {string} rawHtml 
 * @returns {DocumentFragment}
 */
function sanitizeHtmlToFragment(rawHtml) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(rawHtml || "", "text/html");
  const fragment = document.createDocumentFragment();

  function sanitizeNode(node) {
    if (node.nodeType === Node.TEXT_NODE) {
      return document.createTextNode(node.textContent);
    }
    if (node.nodeType === Node.ELEMENT_NODE) {
      const allowedTags = ["DIV", "P", "SPAN", "FONT", "BR", "B", "I", "U", "STRONG", "EM"];
      const tagName = node.tagName.toUpperCase();

      if (!allowedTags.includes(tagName)) {
        return document.createTextNode(node.textContent);
      }

      const cleanEl = document.createElement(node.tagName.toLowerCase());

      Array.from(node.attributes).forEach((attr) => {
        const name = attr.name.toLowerCase();
        // Permite apenas atributos de estilo visuais e bloqueia event handlers/javascript:
        if ((name === "style" || name === "color" || name === "size") &&
            !attr.value.toLowerCase().includes("javascript:")) {
          cleanEl.setAttribute(name, attr.value);
        }
      });

      node.childNodes.forEach((child) => {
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

function initIdeasBoard() {
  const notebook = qs("#notebook");
  const toolbar = qs("#toolbar");
  const textColorPicker = qs("#textColorPicker");
  const colorPickerLabel = qs("#colorPickerLabel");
  const fontSizeSelector = qs("#fontSizeSelector");
  const loadingSpinner = qs(".loading-spinner");

  if (!notebook) return;

  if (colorPickerLabel && textColorPicker) {
    colorPickerLabel.style.color = textColorPicker.value;
  }

  function showSpinner() {
    if (loadingSpinner) loadingSpinner.style.display = "inline-block";
  }

  function hideSpinner() {
    if (loadingSpinner) loadingSpinner.style.display = "none";
  }

  function saveContent(showAlert = true) {
    showSpinner();
    const contentToSave = notebook.innerHTML;
    safeSetStorage(STORAGE_KEY_IDEAS, contentToSave);

    setTimeout(() => {
      hideSpinner();
      if (showAlert) {
        alert("Conteúdo salvo com sucesso!");
      }
    }, 400);
  }

  function clearContent() {
    notebook.textContent = "";
    localStorage.removeItem(STORAGE_KEY_IDEAS);
    alert("Conteúdo limpo e removido do armazenamento local!");
  }

  function applyTextColor(color) {
    notebook.focus();
    document.execCommand("foreColor", false, color);
  }

  function applyFontSize(size) {
    notebook.focus();
    document.execCommand("fontSize", false, size);
  }

  function loadSavedContent() {
    const savedContent = safeGetStorage(STORAGE_KEY_IDEAS);
    if (savedContent) {
      notebook.textContent = "";
      const safeFragment = sanitizeHtmlToFragment(savedContent);
      notebook.appendChild(safeFragment);
    }
  }

  // --- Delegação de Eventos no Toolbar ---
  if (toolbar) {
    delegate(toolbar, "click", "#saveButton", () => saveContent(true));
    delegate(toolbar, "click", "#clearButton", () => clearContent());
  }

  if (textColorPicker) {
    textColorPicker.addEventListener("input", () => {
      const selectedColor = textColorPicker.value;
      if (colorPickerLabel) colorPickerLabel.style.color = selectedColor;
      applyTextColor(selectedColor);
    });
  }

  if (fontSizeSelector) {
    fontSizeSelector.addEventListener("change", () => {
      applyFontSize(fontSizeSelector.value);
    });
  }

  // Auto-save com debounce
  const debouncedAutoSave = debounce(() => saveContent(false), 1000);
  notebook.addEventListener("input", debouncedAutoSave);

  // Carga inicial do conteúdo
  loadSavedContent();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initIdeasBoard);
} else {
  initIdeasBoard();
}
