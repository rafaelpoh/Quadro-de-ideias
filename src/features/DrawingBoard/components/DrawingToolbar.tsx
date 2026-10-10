import { FC, memo } from 'react';
import {
  Paintbrush,
  PaintBucket,
  Eraser,
  Minus,
  Undo2,
  Download,
  Trash2,
  CloudCheck,
} from 'lucide-react';
import { Button } from '../../../components/Button/Button';
import { ColorPicker } from '../../../components/ColorPicker/ColorPicker';
import type { DrawingTool } from '../types';
import styles from './DrawingToolbar.module.css';

export interface DrawingToolbarProps {
  readonly tool: DrawingTool;
  readonly onSelectTool: (tool: DrawingTool) => void;
  readonly color: string;
  readonly onChangeColor: (color: string) => void;
  readonly strokeWidth: number;
  readonly onChangeStrokeWidth: (width: number) => void;
  readonly canUndo: boolean;
  readonly onUndo: () => void;
  readonly onClearRequest: () => void;
  readonly onDownload: () => void;
  readonly saveStatus: 'idle' | 'saved';
}

const STROKE_WIDTHS = [2, 5, 10, 20];

export const DrawingToolbar: FC<DrawingToolbarProps> = memo(({
  tool,
  onSelectTool,
  color,
  onChangeColor,
  strokeWidth,
  onChangeStrokeWidth,
  canUndo,
  onUndo,
  onClearRequest,
  onDownload,
  saveStatus,
}) => {
  return (
    <header className={styles.toolbar}>
      {/* Grupo Esquerda: Ferramentas */}
      <div className={styles.leftGroup}>
        <Button
          variant="secondary"
          size="sm"
          isActive={tool === 'brush'}
          icon={<Paintbrush size={16} />}
          onClick={() => onSelectTool('brush')}
          title="Pincel"
          aria-label="Ferramenta Pincel"
        >
          Pincel
        </Button>

        <Button
          variant="secondary"
          size="sm"
          isActive={tool === 'bucket'}
          icon={<PaintBucket size={16} />}
          onClick={() => onSelectTool('bucket')}
          title="Balde de Tinta"
          aria-label="Ferramenta Balde de Tinta"
        >
          Balde
        </Button>

        <Button
          variant="secondary"
          size="sm"
          isActive={tool === 'eraser'}
          icon={<Eraser size={16} />}
          onClick={() => onSelectTool('eraser')}
          title="Borracha seletiva da cor"
          aria-label="Ferramenta Borracha"
        >
          Borracha
        </Button>

        <Button
          variant="secondary"
          size="sm"
          isActive={tool === 'line'}
          icon={<Minus size={16} />}
          onClick={() => onSelectTool('line')}
          title="Linha Reta"
          aria-label="Ferramenta Linha"
        >
          Linha
        </Button>

        <span className={styles.separator} />

        {/* Seletor de Espessura */}
        <div className={styles.widthSelector} title="Espessura do traço">
          {STROKE_WIDTHS.map((width) => (
            <button
              key={width}
              type="button"
              className={`${styles.widthBtn} ${strokeWidth === width ? styles.activeWidth : ''}`}
              onClick={() => onChangeStrokeWidth(width)}
              aria-label={`Espessura ${width}px`}
            >
              <span
                className={styles.dot}
                style={{ width: `${Math.min(18, Math.max(4, width))}px`, height: `${Math.min(18, Math.max(4, width))}px` }}
              />
            </button>
          ))}
        </div>
      </div>

      {/* Grupo Centro: Cor */}
      <div className={styles.centerGroup}>
        <ColorPicker value={color} onChange={onChangeColor} />
      </div>

      {/* Grupo Direita: Ações */}
      <div className={styles.rightGroup}>
        {saveStatus === 'saved' && (
          <span className={styles.saveIndicator}>
            <CloudCheck size={14} /> Salvo
          </span>
        )}

        <Button
          variant="outline"
          size="sm"
          icon={<Undo2 size={16} />}
          onClick={onUndo}
          disabled={!canUndo}
          title="Desfazer última ação (Ctrl+Z)"
        >
          Desfazer
        </Button>

        <Button
          variant="outline"
          size="sm"
          icon={<Download size={16} />}
          onClick={onDownload}
          title="Baixar desenho como imagem PNG"
        >
          Baixar
        </Button>

        <Button
          variant="danger"
          size="sm"
          icon={<Trash2 size={16} />}
          onClick={onClearRequest}
          title="Limpar quadro de desenho"
        >
          Limpar
        </Button>
      </div>
    </header>
  );
});

DrawingToolbar.displayName = 'DrawingToolbar';
