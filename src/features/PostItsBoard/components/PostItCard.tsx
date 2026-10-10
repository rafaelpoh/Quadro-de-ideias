import { FC, useState, memo, DragEvent } from 'react';
import { X, Archive, ArchiveRestore } from 'lucide-react';
import type { PostIt } from '../types';
import { POSTIT_COLOR_PRESETS } from '../hooks/usePostIts';
import styles from './PostItCard.module.css';

export interface PostItCardProps {
  readonly note: PostIt;
  readonly isArchived?: boolean;
  readonly onUpdateText: (id: string, text: string) => void;
  readonly onUpdateColor: (id: string, color: string) => void;
  readonly onDelete: (id: string) => void;
  readonly onArchive: (id: string) => void;
  readonly onUnarchive?: (id: string) => void;
  readonly onDragStart?: (e: DragEvent<HTMLDivElement>, id: string) => void;
  readonly onDragOver?: (e: DragEvent<HTMLDivElement>, id: string) => void;
  readonly onDrop?: (e: DragEvent<HTMLDivElement>, id: string) => void;
}

export const PostItCard: FC<PostItCardProps> = memo(({
  note,
  isArchived = false,
  onUpdateText,
  onUpdateColor,
  onDelete,
  onArchive,
  onUnarchive,
  onDragStart,
  onDragOver,
  onDrop,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDragStart = (e: DragEvent<HTMLDivElement>) => {
    setIsDragging(true);
    e.dataTransfer.setData('text/plain', note.id);
    if (onDragStart) onDragStart(e, note.id);
  };

  const handleDragEnd = () => {
    setIsDragging(false);
    setIsDragOver(false);
  };

  const handleDragOverInternal = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(true);
    if (onDragOver) onDragOver(e, note.id);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDropInternal = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    if (onDrop) onDrop(e, note.id);
  };

  return (
    <div
      className={`${styles.card} ${isDragging ? styles.dragging : ''} ${isDragOver ? styles.dragOver : ''}`}
      style={{
        backgroundColor: note.color,
        transform: `rotate(${note.rotation}deg)`,
      }}
      draggable={!isArchived}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragOver={handleDragOverInternal}
      onDragLeave={handleDragLeave}
      onDrop={handleDropInternal}
    >
      <div className={styles.header}>
        {/* Seletor rápido de cores para o post-it */}
        <div className={styles.colorDots}>
          {!isArchived &&
            POSTIT_COLOR_PRESETS.map((color) => (
              <button
                key={color}
                type="button"
                className={styles.colorDot}
                style={{ backgroundColor: color }}
                onClick={() => onUpdateColor(note.id, color)}
                title={`Mudar cor`}
                aria-label="Mudar cor do post-it"
              />
            ))}
        </div>

        {/* Ações: Arquivar e Excluir */}
        <div className={styles.actions}>
          {isArchived ? (
            <button
              type="button"
              className={styles.actionBtn}
              onClick={() => onUnarchive && onUnarchive(note.id)}
              title="Restaurar para o quadro"
              aria-label="Restaurar nota"
            >
              <ArchiveRestore size={14} />
            </button>
          ) : (
            <button
              type="button"
              className={styles.actionBtn}
              onClick={() => onArchive(note.id)}
              title="Arquivar lembrete"
              aria-label="Arquivar nota"
            >
              <Archive size={14} />
            </button>
          )}

          <button
            type="button"
            className={`${styles.actionBtn} ${styles.deleteBtn}`}
            onClick={() => onDelete(note.id)}
            title="Excluir lembrete"
            aria-label="Excluir nota"
          >
            <X size={14} />
          </button>
        </div>
      </div>

      <textarea
        value={note.text}
        onChange={(e) => onUpdateText(note.id, e.target.value)}
        placeholder="Escreva seu lembrete aqui..."
        className={styles.textarea}
        style={{ color: note.fontColor }}
        readOnly={isArchived}
        aria-label="Conteúdo da nota adesiva"
      />

      <div className={styles.footer}>
        <span>{new Date(note.createdAt).toLocaleDateString()}</span>
      </div>
    </div>
  );
});

PostItCard.displayName = 'PostItCard';
