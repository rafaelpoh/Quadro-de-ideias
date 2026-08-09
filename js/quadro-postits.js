/**
 * quadro-postits.js - Módulo do Quadro de Post-its
 * ES Modules, Anti-XSS, Event Delegation e Drag & Drop Nativo em Vanilla JS.
 */

import { qs, createElement, delegate, debounce, safeSetStorage, safeGetStorage } from "./utils.js";

const STORAGE_KEY_NOTES = "notes";
const STORAGE_KEY_ARCHIVED = "archivedNotes";
const DEFAULT_NOTE_COLOR = "#ffff00";
const DEFAULT_FONT_COLOR = "#000000";

function initPostItsBoard() {
  const noteContainer = qs("#note-container");
  const archivedNoteContainer = qs("#archived-note-container");
  const archivedNotesSection = qs("#archived-notes-container");
  const addNoteBtn = qs("#addNoteBtn");
  const showArchivedBtn = qs("#showArchivedBtn");
  const noteColorPicker = qs("#noteColorPicker");
  const fontColorPicker = qs("#fontColorPicker");

  if (!noteContainer || !archivedNoteContainer) return;

  // --- Função para Criar Elemento de Post-it Seguramente (Anti-XSS) ---
  function renderNoteElement(noteData, isArchived = false) {
    const noteDiv = createElement("div", {
      class: "note",
      draggable: "true",
      style: `background-color: ${noteData.color || DEFAULT_NOTE_COLOR};`,
    });

    const noteTextArea = createElement("textarea", {
      class: "note-content",
      placeholder: "Digite seu lembrete aqui...",
      style: `color: ${noteData.fontColor || DEFAULT_FONT_COLOR};`,
    });
    noteTextArea.value = noteData.text || "";

    const deleteBtn = createElement("button", {
      class: "delete-btn",
      title: "Excluir lembrete",
      "aria-label": "Excluir lembrete",
    }, "✕");

    const archiveBtn = createElement("button", {
      class: "archive-btn",
      title: isArchived ? "Desarquivar" : "Arquivar",
      "aria-label": isArchived ? "Desarquivar lembrete" : "Arquivar lembrete",
    }, isArchived ? "↥" : "📂");

    noteDiv.appendChild(noteTextArea);
    noteDiv.appendChild(deleteBtn);
    noteDiv.appendChild(archiveBtn);

    return noteDiv;
  }

  // --- Persistência de Dados ---
  function saveNotes() {
    const activeNotes = Array.from(noteContainer.querySelectorAll(".note")).map((noteDiv) => {
      const textArea = noteDiv.querySelector(".note-content");
      return {
        text: textArea ? textArea.value : "",
        color: noteDiv.style.backgroundColor,
        fontColor: textArea ? textArea.style.color : DEFAULT_FONT_COLOR,
      };
    });

    const archivedNotes = Array.from(archivedNoteContainer.querySelectorAll(".note")).map((noteDiv) => {
      const textArea = noteDiv.querySelector(".note-content");
      return {
        text: textArea ? textArea.value : "",
        color: noteDiv.style.backgroundColor,
        fontColor: textArea ? textArea.style.color : DEFAULT_FONT_COLOR,
      };
    });

    safeSetStorage(STORAGE_KEY_NOTES, activeNotes);
    safeSetStorage(STORAGE_KEY_ARCHIVED, archivedNotes);
  }

  const debouncedSaveNotes = debounce(saveNotes, 300);

  function loadNotes() {
    let notes = safeGetStorage(STORAGE_KEY_NOTES, []);
    let archivedNotes = safeGetStorage(STORAGE_KEY_ARCHIVED, []);

    // Migração retrocompatível de formato
    notes = notes.map((item) => (typeof item === "string" ? { text: item, color: DEFAULT_NOTE_COLOR, fontColor: DEFAULT_FONT_COLOR } : item));
    archivedNotes = archivedNotes.map((item) => (typeof item === "string" ? { text: item, color: DEFAULT_NOTE_COLOR, fontColor: DEFAULT_FONT_COLOR } : item));

    noteContainer.textContent = "";
    archivedNoteContainer.textContent = "";

    const activeFragment = document.createDocumentFragment();
    notes.forEach((data) => activeFragment.appendChild(renderNoteElement(data, false)));
    noteContainer.appendChild(activeFragment);

    const archivedFragment = document.createDocumentFragment();
    archivedNotes.forEach((data) => archivedFragment.appendChild(renderNoteElement(data, true)));
    archivedNoteContainer.appendChild(archivedFragment);
  }

  // --- Adicionar Novo Lembrete ---
  if (addNoteBtn) {
    addNoteBtn.addEventListener("click", () => {
      const newNoteData = {
        text: "",
        color: noteColorPicker ? noteColorPicker.value : DEFAULT_NOTE_COLOR,
        fontColor: fontColorPicker ? fontColorPicker.value : DEFAULT_FONT_COLOR,
      };
      const noteElement = renderNoteElement(newNoteData, false);
      noteContainer.appendChild(noteElement);
      saveNotes();

      const textArea = noteElement.querySelector(".note-content");
      if (textArea) textArea.focus();
    });
  }

  // --- Alternar Visibilidade dos Arquivados ---
  if (showArchivedBtn && archivedNotesSection) {
    showArchivedBtn.addEventListener("click", () => {
      const isHidden = archivedNotesSection.style.display === "none" || !archivedNotesSection.style.display;
      archivedNotesSection.style.display = isHidden ? "block" : "none";
      showArchivedBtn.textContent = isHidden ? "Ocultar Arquivados" : "Ver Arquivados";
    });
  }

  // --- Delegação de Eventos para Exclusão, Arquivamento e Edição ---
  function setupContainerDelegation(container, isArchivedContainer) {
    // Delegação para Input no textarea
    container.addEventListener("input", (e) => {
      if (e.target.matches(".note-content")) {
        debouncedSaveNotes();
      }
    });

    // Delegação para Cliques nos Botões
    container.addEventListener("click", (e) => {
      const deleteBtn = e.target.closest(".delete-btn");
      if (deleteBtn) {
        const noteDiv = deleteBtn.closest(".note");
        if (noteDiv) {
          noteDiv.remove();
          saveNotes();
        }
        return;
      }

      const archiveBtn = e.target.closest(".archive-btn");
      if (archiveBtn) {
        const noteDiv = archiveBtn.closest(".note");
        if (!noteDiv) return;

        if (isArchivedContainer) {
          // Desarquivar
          archivedNoteContainer.removeChild(noteDiv);
          archiveBtn.textContent = "📂";
          archiveBtn.title = "Arquivar";
          noteContainer.appendChild(noteDiv);
        } else {
          // Arquivar
          noteContainer.removeChild(noteDiv);
          archiveBtn.textContent = "↥";
          archiveBtn.title = "Desarquivar";
          archivedNoteContainer.appendChild(noteDiv);
        }
        saveNotes();
      }
    });
  }

  setupContainerDelegation(noteContainer, false);
  setupContainerDelegation(archivedNoteContainer, true);

  // --- Native Drag & Drop (Substituição Limpa de SortableJS) ---
  function setupNativeDragAndDrop(container) {
    container.addEventListener("dragstart", (e) => {
      const note = e.target.closest(".note");
      if (note) {
        note.classList.add("dragging");
        e.dataTransfer.effectAllowed = "move";
      }
    });

    container.addEventListener("dragend", (e) => {
      const note = e.target.closest(".note");
      if (note) {
        note.classList.remove("dragging");
        saveNotes();
      }
    });

    container.addEventListener("dragover", (e) => {
      e.preventDefault();
      const draggingNote = container.querySelector(".dragging");
      if (!draggingNote) return;

      const afterElement = getDragAfterElement(container, e.clientY, e.clientX);
      if (afterElement == null) {
        container.appendChild(draggingNote);
      } else {
        container.insertBefore(draggingNote, afterElement);
      }
    });
  }

  function getDragAfterElement(container, y, x) {
    const draggableElements = [...container.querySelectorAll(".note:not(.dragging)")];

    return draggableElements.reduce(
      (closest, child) => {
        const box = child.getBoundingClientRect();
        const offsetY = y - box.top - box.height / 2;
        const offsetX = x - box.left - box.width / 2;

        if (offsetY < 0 && offsetY > closest.offsetY) {
          return { offsetY: offsetY, element: child };
        } else {
          return closest;
        }
      },
      { offsetY: Number.NEGATIVE_INFINITY }
    ).element;
  }

  setupNativeDragAndDrop(noteContainer);
  setupNativeDragAndDrop(archivedNoteContainer);

  // Carga Inicial
  loadNotes();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initPostItsBoard);
} else {
  initPostItsBoard();
}
