import { useState, useEffect, useCallback, useMemo } from 'react';
import type { PostIt } from '../types';
import { PostItListSchema } from '../types';
import { safeGetStorage, safeSetStorage } from '../../../utils/storage';

const STORAGE_KEY_NOTES = 'notes';
const STORAGE_KEY_ARCHIVED = 'archivedNotes';

export const POSTIT_COLOR_PRESETS: ReadonlyArray<string> = [
  '#fef08a', // Amarelo clássico
  '#fbcfe8', // Rosa suave
  '#bae6fd', // Azul céu
  '#bbf7d0', // Verde menta
  '#e9d5ff', // Lavanda
  '#fed7aa', // Laranja pêssego
];

export function usePostIts() {
  const [notes, setNotes] = useState<ReadonlyArray<PostIt>>(() => {
    return safeGetStorage<ReadonlyArray<PostIt>>(STORAGE_KEY_NOTES, PostItListSchema, []);
  });

  const [archivedNotes, setArchivedNotes] = useState<ReadonlyArray<PostIt>>(() => {
    return safeGetStorage<ReadonlyArray<PostIt>>(STORAGE_KEY_ARCHIVED, PostItListSchema, []);
  });

  const [noteColor, setNoteColor] = useState<string>(POSTIT_COLOR_PRESETS[0]);
  const [fontColor, setFontColor] = useState<string>('#1e293b');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isArchivedDrawerOpen, setIsArchivedDrawerOpen] = useState<boolean>(false);

  // Sincronização segura com localStorage
  useEffect(() => {
    safeSetStorage(STORAGE_KEY_NOTES, notes);
  }, [notes]);

  useEffect(() => {
    safeSetStorage(STORAGE_KEY_ARCHIVED, archivedNotes);
  }, [archivedNotes]);

  // Adicionar novo post-it
  const handleAddNote = useCallback((customColor?: string, customFontColor?: string) => {
    const newNote: PostIt = {
      id: `note_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`,
      text: '',
      color: customColor || noteColor,
      fontColor: customFontColor || fontColor,
      isArchived: false,
      rotation: (Math.random() * 2 - 1) * 1.8, // Rotação aleatória orgânica entre -1.8deg e +1.8deg
      createdAt: Date.now(),
    };

    setNotes((prev) => [newNote, ...prev]);
  }, [noteColor, fontColor]);

  // Atualizar texto do post-it
  const handleUpdateText = useCallback((id: string, text: string) => {
    setNotes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, text } : n))
    );
  }, []);

  // Atualizar cor do post-it
  const handleUpdateColor = useCallback((id: string, color: string) => {
    setNotes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, color } : n))
    );
  }, []);

  // Excluir post-it
  const handleDeleteNote = useCallback((id: string, fromArchived = false) => {
    if (fromArchived) {
      setArchivedNotes((prev) => prev.filter((n) => n.id !== id));
    } else {
      setNotes((prev) => prev.filter((n) => n.id !== id));
    }
  }, []);

  // Arquivar post-it
  const handleArchiveNote = useCallback((id: string) => {
    setNotes((prev) => {
      const noteToArchive = prev.find((n) => n.id === id);
      if (!noteToArchive) return prev;

      setArchivedNotes((archPrev) => [{ ...noteToArchive, isArchived: true }, ...archPrev]);
      return prev.filter((n) => n.id !== id);
    });
  }, []);

  // Desarquivar post-it
  const handleUnarchiveNote = useCallback((id: string) => {
    setArchivedNotes((prev) => {
      const noteToRestore = prev.find((n) => n.id === id);
      if (!noteToRestore) return prev;

      setNotes((activePrev) => [{ ...noteToRestore, isArchived: false }, ...activePrev]);
      return prev.filter((n) => n.id !== id);
    });
  }, []);

  // Reordenar via Drag & Drop
  const handleReorder = useCallback((sourceId: string, targetId: string) => {
    if (sourceId === targetId) return;

    setNotes((prev) => {
      const sourceIndex = prev.findIndex((n) => n.id === sourceId);
      const targetIndex = prev.findIndex((n) => n.id === targetId);
      if (sourceIndex === -1 || targetIndex === -1) return prev;

      const newArray = [...prev];
      const [movedItem] = newArray.splice(sourceIndex, 1);
      newArray.splice(targetIndex, 0, movedItem);
      return newArray;
    });
  }, []);

  // Notas ativas filtradas pela busca
  const filteredNotes = useMemo(() => {
    if (!searchQuery.trim()) return notes;
    const q = searchQuery.toLowerCase();
    return notes.filter((n) => n.text.toLowerCase().includes(q));
  }, [notes, searchQuery]);

  return {
    notes: filteredNotes,
    totalActiveNotesCount: notes.length,
    archivedNotes,
    noteColor,
    setNoteColor,
    fontColor,
    setFontColor,
    searchQuery,
    setSearchQuery,
    isArchivedDrawerOpen,
    setIsArchivedDrawerOpen,
    handleAddNote,
    handleUpdateText,
    handleUpdateColor,
    handleDeleteNote,
    handleArchiveNote,
    handleUnarchiveNote,
    handleReorder,
  };
}
