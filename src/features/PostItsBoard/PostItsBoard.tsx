import { FC, useState, memo, DragEvent } from 'react';
import { StickyNote, Plus } from 'lucide-react';
import { usePostIts } from './hooks/usePostIts';
import { PostItsToolbar } from './components/PostItsToolbar';
import { PostItCard } from './components/PostItCard';
import { ArchivedDrawer } from './components/ArchivedDrawer';
import { Button } from '../../components/Button/Button';
import styles from './PostItsBoard.module.css';

export const PostItsBoard: FC = memo(() => {
  const {
    notes,
    totalActiveNotesCount,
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
  } = usePostIts();

  const [draggedNoteId, setDraggedNoteId] = useState<string | null>(null);

  const handleDragStart = (_e: DragEvent<HTMLDivElement>, id: string) => {
    setDraggedNoteId(id);
  };

  const handleDrop = (_e: DragEvent<HTMLDivElement>, targetId: string) => {
    if (draggedNoteId) {
      handleReorder(draggedNoteId, targetId);
      setDraggedNoteId(null);
    }
  };

  return (
    <div className={styles.container}>
      <PostItsToolbar
        noteColor={noteColor}
        onChangeNoteColor={setNoteColor}
        fontColor={fontColor}
        onChangeFontColor={setFontColor}
        searchQuery={searchQuery}
        onChangeSearchQuery={setSearchQuery}
        onAddNote={() => handleAddNote()}
        isArchivedDrawerOpen={isArchivedDrawerOpen}
        onToggleArchivedDrawer={() => setIsArchivedDrawerOpen((prev) => !prev)}
        archivedCount={archivedNotes.length}
      />

      <main className={styles.boardArea} aria-label="Mural de notas adesivas">
        {totalActiveNotesCount === 0 ? (
          <div className={styles.emptyState}>
            <StickyNote size={48} color="var(--primary)" />
            <h2 className={styles.emptyTitle}>Seu Mural está vazio</h2>
            <p className={styles.emptyDescription}>
              Adicione lembretes visuais, organize ideias ou planeje tarefas com notas adesivas táteis e coloridas.
            </p>
            <Button
              variant="primary"
              size="md"
              icon={<Plus size={18} />}
              onClick={() => handleAddNote()}
            >
              Criar Primeiro Lembrete
            </Button>
          </div>
        ) : (
          <div className={styles.notesGrid}>
            {notes.map((note) => (
              <PostItCard
                key={note.id}
                note={note}
                isArchived={false}
                onUpdateText={handleUpdateText}
                onUpdateColor={handleUpdateColor}
                onDelete={handleDeleteNote}
                onArchive={handleArchiveNote}
                onDragStart={handleDragStart}
                onDrop={handleDrop}
              />
            ))}
          </div>
        )}
      </main>

      <ArchivedDrawer
        isOpen={isArchivedDrawerOpen}
        onClose={() => setIsArchivedDrawerOpen(false)}
        notes={archivedNotes}
        onRestore={handleUnarchiveNote}
        onDelete={(id) => handleDeleteNote(id, true)}
      />
    </div>
  );
});

PostItsBoard.displayName = 'PostItsBoard';
