import { FC, useState, useCallback, useMemo } from 'react';
import {
  Paintbrush,
  BookOpen,
  StickyNote,
  Sun,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { useTheme } from './hooks/useTheme';
import { DrawingBoard } from './features/DrawingBoard/DrawingBoard';
import { IdeasBoard } from './features/IdeasBoard/IdeasBoard';
import { PostItsBoard } from './features/PostItsBoard/PostItsBoard';
import { Button } from './components/Button/Button';
import type { ActiveBoard, BoardNavItem } from './types';
import styles from './App.module.css';

const NAV_ITEMS: ReadonlyArray<BoardNavItem> = [
  {
    id: 'drawing',
    label: 'Quadro de Desenho',
    description: 'Esboços, diagramas e pincel',
    iconName: './assets/images/imageqd.png',
  },
  {
    id: 'ideas',
    label: 'Quadro de Ideias',
    description: 'Anotações e bloco formatado',
    iconName: './assets/images/imageqi.png',
  },
  {
    id: 'postits',
    label: 'Quadro de Post-its',
    description: 'Lembretes e notas adesivas',
    iconName: './assets/images/imageqp.png',
  },
];

export const App: FC = () => {
  const [activeBoard, setActiveBoard] = useState<ActiveBoard>('drawing');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);
  const { toggleTheme, isDark } = useTheme();

  const handleSelectBoard = useCallback((board: ActiveBoard) => {
    setActiveBoard(board);
  }, []);

  const toggleSidebar = useCallback(() => {
    setIsSidebarCollapsed((prev) => !prev);
  }, []);

  // Ícones de fallback caso a imagem não carregue
  const renderFallbackIcon = useMemo(() => {
    return {
      drawing: <Paintbrush size={18} color="var(--primary)" />,
      ideas: <BookOpen size={18} color="var(--accent-success)" />,
      postits: <StickyNote size={18} color="var(--accent-warning)" />,
    };
  }, []);

  return (
    <div className={styles.appLayout}>
      {/* Barra Lateral de Navegação do Estúdio */}
      <aside
        className={`${styles.sidebar} ${isSidebarCollapsed ? styles.collapsed : ''}`}
        aria-label="Navegação dos Quadros"
      >
        <header className={styles.sidebarHeader}>
          <div className={styles.brand}>
            <img
              src="./assets/images/image.png"
              alt="Logo Quadro de Ideias"
              className={styles.brandLogo}
              onError={(e) => {
                // Fallback gracioso se a imagem não carregar
                (e.currentTarget as HTMLElement).style.display = 'none';
              }}
            />
            {!isSidebarCollapsed && (
              <span className={styles.brandName}>Quadro de Ideias</span>
            )}
          </div>

          <Button
            variant="ghost"
            size="sm"
            isIconOnly
            icon={isSidebarCollapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
            onClick={toggleSidebar}
            title={isSidebarCollapsed ? 'Expandir barra lateral' : 'Recolher barra lateral'}
            aria-label="Alternar barra lateral"
          />
        </header>

        <nav className={styles.navSection}>
          {NAV_ITEMS.map((item) => {
            const isActive = activeBoard === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`${styles.navItem} ${isActive ? styles.active : ''}`}
                onClick={() => handleSelectBoard(item.id)}
                title={item.label}
                aria-current={isActive ? 'page' : undefined}
              >
                <div className={styles.navIconWrapper}>
                  <img
                    src={item.iconName}
                    alt=""
                    className={styles.navThumb}
                    onError={(e) => {
                      (e.currentTarget as HTMLElement).style.display = 'none';
                    }}
                  />
                  {/* Ícone vetorial caso a miniatura falhe */}
                  <span style={{ display: 'none' }}>
                    {renderFallbackIcon[item.id]}
                  </span>
                </div>

                {!isSidebarCollapsed && (
                  <div className={styles.navLabelGroup}>
                    <span className={styles.navTitle}>{item.label}</span>
                    <span className={styles.navDesc}>{item.description}</span>
                  </div>
                )}
              </button>
            );
          })}
        </nav>

        <footer className={styles.sidebarFooter}>
          <div className={styles.footerControls}>
            <Button
              variant="ghost"
              size="sm"
              isIconOnly={isSidebarCollapsed}
              icon={isDark ? <Sun size={18} color="var(--accent-warning)" /> : <Moon size={18} color="var(--primary)" />}
              onClick={toggleTheme}
              title={`Alternar para tema ${isDark ? 'Claro' : 'Escuro'}`}
              aria-label="Alternar tema visual"
            >
              {!isSidebarCollapsed && (isDark ? 'Modo Claro' : 'Modo Escuro')}
            </Button>
          </div>
        </footer>
      </aside>

      {/* Conteúdo Principal com Preservação de Estado */}
      <main className={styles.mainContent}>
        <div
          className={styles.viewContainer}
          style={{ display: activeBoard === 'drawing' ? 'flex' : 'none' }}
        >
          <DrawingBoard />
        </div>

        <div
          className={styles.viewContainer}
          style={{ display: activeBoard === 'ideas' ? 'flex' : 'none' }}
        >
          <IdeasBoard />
        </div>

        <div
          className={styles.viewContainer}
          style={{ display: activeBoard === 'postits' ? 'flex' : 'none' }}
        >
          <PostItsBoard />
        </div>
      </main>
    </div>
  );
};
