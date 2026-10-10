import { FC, useState, memo } from 'react';
import { useDrawingCanvas } from './hooks/useDrawingCanvas';
import { DrawingToolbar } from './components/DrawingToolbar';
import { ConfirmModal } from '../../components/ConfirmModal/ConfirmModal';
import styles from './DrawingBoard.module.css';

export const DrawingBoard: FC = memo(() => {
  const {
    canvasRef,
    tool,
    setTool,
    color,
    setColor,
    strokeWidth,
    setStrokeWidth,
    canUndo,
    saveStatus,
    handleStart,
    handleMove,
    handleEnd,
    handleUndo,
    handleClear,
    handleDownload,
  } = useDrawingCanvas();

  const [isConfirmClearOpen, setIsConfirmClearOpen] = useState(false);

  return (
    <div className={styles.container}>
      <div className={styles.orientationBanner}>
        💡 Dica: Gire seu dispositivo para a posição horizontal (paisagem) para maior área de desenho.
      </div>

      <DrawingToolbar
        tool={tool}
        onSelectTool={setTool}
        color={color}
        onChangeColor={setColor}
        strokeWidth={strokeWidth}
        onChangeStrokeWidth={setStrokeWidth}
        canUndo={canUndo}
        onUndo={handleUndo}
        onClearRequest={() => setIsConfirmClearOpen(true)}
        onDownload={handleDownload}
        saveStatus={saveStatus}
      />

      <div className={styles.canvasWrapper}>
        <canvas
          ref={canvasRef}
          className={styles.canvas}
          onMouseDown={handleStart}
          onMouseMove={handleMove}
          onMouseUp={handleEnd}
          onMouseLeave={handleEnd}
          onTouchStart={handleStart}
          onTouchMove={handleMove}
          onTouchEnd={handleEnd}
          onTouchCancel={handleEnd}
        />
      </div>

      <ConfirmModal
        isOpen={isConfirmClearOpen}
        title="Limpar Quadro de Desenho?"
        description="Esta ação apagará todo o desenho atual da tela e do armazenamento local. Tem certeza?"
        confirmLabel="Limpar Tudo"
        variant="danger"
        onConfirm={() => {
          handleClear();
          setIsConfirmClearOpen(false);
        }}
        onCancel={() => setIsConfirmClearOpen(false)}
      />
    </div>
  );
});

DrawingBoard.displayName = 'DrawingBoard';
