import { FC, memo } from 'react';
import { X, Archive } from 'lucide-react';
import type { PostIt } from '../types';
import { PostItCard } from './PostItCard';
import { Button } from '../../../components/Button/Button';
import styles from './ArchivedDrawer.module.css';

export interface ArchivedDrawerProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
  readonly notes: ReadonlyArray<PostIt>;
  readonly onRestore: (id: string) => void;
  readonly onDelete: (id: string) => void;
}

export const ArchivedDrawer: FC<ArchivedDrawerProps> = memo(({
  isOpen,
  onClose,
  notes,
  onRestore,
  onDelete,
}) => {
  if (!isOpen) return null;

  return (
    <aside className={styles.drawer} aria-label="Lembretes Arquivados">
      <div className={styles.header}>
        <h3 className={styles.title}>
          <Archive size={18} /> Lembretes Arquivados ({notes.length})
        </h3>
        <Button
          variant="ghost"
          size="sm"
          isIconOnly
          icon={<X size={18} />}
          onClick={onClose}
          aria-label="Fechar gaveta de arquivados"
        />
      </div>

      <div className={styles.content}>
        {notes.length === 0 ? (
          <div className={styles.emptyState}>
            Nenhuma nota arquivada no momento.
          </div>
        ) : (
          notes.map((note) => (
            <PostItCard
              key={note.id}
              note={note}
              isArchived={true}
              onUpdateText={() => {}}
              onUpdateColor={() => {}}
              onDelete={(id) => onDelete(id)}
              onArchive={() => {}}
              onUnarchive={(id) => onRestore(id)}
            />
          ))
        )}
      </div>
    </aside>
  );
});

ArchivedDrawer.displayName = 'ArchivedDrawer';
