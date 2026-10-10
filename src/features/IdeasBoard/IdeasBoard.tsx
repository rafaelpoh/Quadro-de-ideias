import { FC, useState, memo } from 'react';
import { useIdeasEditor } from './hooks/useIdeasEditor';
import { IdeasToolbar } from './components/IdeasToolbar';
import { ConfirmModal } from '../../components/ConfirmModal/ConfirmModal';
import styles from './IdeasBoard.module.css';

export const IdeasBoard: FC = memo(() => {
  const {
    editorRef,
    textColor,
    fontSize,
    saveStatus,
    stats,
    handleInput,
    handleTextColorChange,
    handleFontSizeChange,
    applyCommand,
    saveContent,
    handleClear,
  } = useIdeasEditor();

  const [isConfirmClearOpen, setIsConfirmClearOpen] = useState(false);

  return (
    <div className={styles.container}>
      <IdeasToolbar
        textColor={textColor}
        onChangeTextColor={handleTextColorChange}
        fontSize={fontSize}
        onChangeFontSize={handleFontSizeChange}
        onFormat={applyCommand}
        onSave={() => saveContent(true)}
        onClearRequest={() => setIsConfirmClearOpen(true)}
        saveStatus={saveStatus}
        stats={stats}
      />

      <main className={styles.editorArea}>
        <div className={styles.sheet}>
          <h1 className={styles.sheetTitle}>Meu Quadro de Ideias</h1>
          <div
            ref={editorRef}
            contentEditable
            role="textbox"
            aria-multiline="true"
            aria-label="Editor de texto do Quadro de Ideias"
            className={styles.editor}
            onInput={handleInput}
          />
        </div>
      </main>

      <ConfirmModal
        isOpen={isConfirmClearOpen}
        title="Limpar Bloco de Notas?"
        description="Todo o conteúdo de texto escrito será apagado do quadro e do armazenamento local. Tem certeza?"
        confirmLabel="Limpar Conteúdo"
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

IdeasBoard.displayName = 'IdeasBoard';
