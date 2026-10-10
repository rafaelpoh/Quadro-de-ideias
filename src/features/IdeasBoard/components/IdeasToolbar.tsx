import { FC, memo } from 'react';
import {
  Bold,
  Italic,
  Underline,
  Save,
  Trash2,
  CloudCheck,
  RotateCcw,
  RotateCw,
} from 'lucide-react';
import { Button } from '../../../components/Button/Button';
import { ColorPicker } from '../../../components/ColorPicker/ColorPicker';
import type { IdeasEditorStats } from '../types';
import styles from './IdeasToolbar.module.css';

export interface IdeasToolbarProps {
  readonly textColor: string;
  readonly onChangeTextColor: (color: string) => void;
  readonly fontSize: string;
  readonly onChangeFontSize: (size: string) => void;
  readonly onFormat: (cmd: string, val?: string) => void;
  readonly onSave: () => void;
  readonly onClearRequest: () => void;
  readonly saveStatus: 'idle' | 'saving' | 'saved';
  readonly stats: IdeasEditorStats;
}

export const IdeasToolbar: FC<IdeasToolbarProps> = memo(({
  textColor,
  onChangeTextColor,
  fontSize,
  onChangeFontSize,
  onFormat,
  onSave,
  onClearRequest,
  saveStatus,
  stats,
}) => {
  return (
    <header className={styles.toolbar}>
      <div className={styles.leftGroup}>
        {/* Formatação básica de texto */}
        <Button
          variant="secondary"
          size="sm"
          isIconOnly
          icon={<Bold size={16} />}
          onClick={() => onFormat('bold')}
          title="Negrito (Ctrl+B)"
        />
        <Button
          variant="secondary"
          size="sm"
          isIconOnly
          icon={<Italic size={16} />}
          onClick={() => onFormat('italic')}
          title="Itálico (Ctrl+I)"
        />
        <Button
          variant="secondary"
          size="sm"
          isIconOnly
          icon={<Underline size={16} />}
          onClick={() => onFormat('underline')}
          title="Sublinhado (Ctrl+U)"
        />

        <span className={styles.separator} />

        {/* Seletor de Tamanho */}
        <select
          value={fontSize}
          onChange={(e) => onChangeFontSize(e.target.value)}
          className={styles.select}
          aria-label="Tamanho da fonte"
        >
          <option value="2">Pequeno</option>
          <option value="3">Normal</option>
          <option value="4">Médio</option>
          <option value="5">Grande</option>
          <option value="6">Extra Grande</option>
        </select>

        <span className={styles.separator} />

        {/* Seletor de Cor */}
        <ColorPicker value={textColor} onChange={onChangeTextColor} />

        <span className={styles.separator} />

        {/* Desfazer / Refazer de texto */}
        <Button
          variant="ghost"
          size="sm"
          isIconOnly
          icon={<RotateCcw size={16} />}
          onClick={() => onFormat('undo')}
          title="Desfazer digitação"
        />
        <Button
          variant="ghost"
          size="sm"
          isIconOnly
          icon={<RotateCw size={16} />}
          onClick={() => onFormat('redo')}
          title="Refazer digitação"
        />
      </div>

      <div className={styles.rightGroup}>
        <div className={styles.stats}>
          <span>{stats.words} {stats.words === 1 ? 'palavra' : 'palavras'}</span>
          <span>•</span>
          <span>{stats.characters} caracteres</span>
        </div>

        {saveStatus === 'saved' && (
          <span className={styles.saveIndicator}>
            <CloudCheck size={14} /> Salvo
          </span>
        )}

        <Button
          variant="outline"
          size="sm"
          icon={<Save size={16} />}
          onClick={onSave}
          title="Salvar alterações"
        >
          Salvar
        </Button>

        <Button
          variant="danger"
          size="sm"
          icon={<Trash2 size={16} />}
          onClick={onClearRequest}
          title="Limpar bloco de notas"
        >
          Limpar
        </Button>
      </div>
    </header>
  );
});

IdeasToolbar.displayName = 'IdeasToolbar';
