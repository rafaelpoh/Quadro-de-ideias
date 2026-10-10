import { FC, memo } from 'react';
import { Plus, Archive, Search } from 'lucide-react';
import { Button } from '../../../components/Button/Button';
import { ColorPicker } from '../../../components/ColorPicker/ColorPicker';
import { POSTIT_COLOR_PRESETS } from '../hooks/usePostIts';
import styles from './PostItsToolbar.module.css';

export interface PostItsToolbarProps {
  readonly noteColor: string;
  readonly onChangeNoteColor: (color: string) => void;
  readonly fontColor: string;
  readonly onChangeFontColor: (color: string) => void;
  readonly searchQuery: string;
  readonly onChangeSearchQuery: (query: string) => void;
  readonly onAddNote: () => void;
  readonly isArchivedDrawerOpen: boolean;
  readonly onToggleArchivedDrawer: () => void;
  readonly archivedCount: number;
}

export const PostItsToolbar: FC<PostItsToolbarProps> = memo(({
  noteColor,
  onChangeNoteColor,
  fontColor,
  onChangeFontColor,
  searchQuery,
  onChangeSearchQuery,
  onAddNote,
  isArchivedDrawerOpen,
  onToggleArchivedDrawer,
  archivedCount,
}) => {
  return (
    <header className={styles.toolbar}>
      <div className={styles.leftGroup}>
        <Button
          variant="primary"
          size="sm"
          icon={<Plus size={16} />}
          onClick={onAddNote}
          title="Adicionar novo post-it ao quadro"
        >
          Novo Lembrete
        </Button>

        <span className={styles.separator} />

        <ColorPicker
          label="Papel:"
          value={noteColor}
          onChange={onChangeNoteColor}
          presets={POSTIT_COLOR_PRESETS}
        />

        <span className={styles.separator} />

        <ColorPicker
          label="Texto:"
          value={fontColor}
          onChange={onChangeFontColor}
          presets={['#1e293b', '#0f172a', '#475569', '#dc2626', '#2563eb']}
        />
      </div>

      <div className={styles.rightGroup}>
        <div className={styles.searchInputWrapper}>
          <Search size={14} className={styles.searchIcon} />
          <input
            type="text"
            placeholder="Buscar notas..."
            value={searchQuery}
            onChange={(e) => onChangeSearchQuery(e.target.value)}
            className={styles.searchInput}
            aria-label="Buscar notas adesivas"
          />
        </div>

        <Button
          variant={isArchivedDrawerOpen ? 'primary' : 'outline'}
          size="sm"
          icon={<Archive size={16} />}
          onClick={onToggleArchivedDrawer}
          title="Ver notas arquivadas"
        >
          Arquivados
          {archivedCount > 0 && <span className={styles.badge}>{archivedCount}</span>}
        </Button>
      </div>
    </header>
  );
});

PostItsToolbar.displayName = 'PostItsToolbar';
