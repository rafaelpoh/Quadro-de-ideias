# Design System (`DESIGN.md`)

<!-- impeccable:design-schema 1 -->

Este documento estabelece os contratos duráveis de design visual, paletas, tokens, tipografia, elevação e comportamento de movimento para o **Quadro de Ideias**, sob a direção estética **Studio Criativo Contemporâneo**.

---

## 1. Filosofia Estética: Studio Criativo Contemporâneo

A identidade visual é inspirada em estúdios de arquitetura e design contemporâneos: superfícies limpas, acabamento refinado, contraste equilibrado, sombras atmosféricas suaves e componentes táteis que respondem de maneira natural à interação humana.

- **Modo Operar:** A interface serve ao usuário sem competir com o conteúdo criado (anotações, post-its e desenhos são os heróis da tela).
- **Estratégia de Cor:** Paleta Comprometida com tons neutros elegantes (`zinc`/`slate`) e acentos vibrantes na cor de foco (`indigo`/`violet`), além de papéis post-it com cores pastéis ricas e expressivas.
- **Suporte a Temas:** Alternância perfeita entre **Studio Light** (luminoso, arejado, sensação de papel e linho fino) e **Studio Dark** (profundo, suave aos olhos, superfícies de grafite escuro com alto contraste legível).

---

## 2. Tokens de Cor e Superfícies

### 2.1. Variáveis de Superfície e Texto (Tokens em `:root`)

```css
:root {
  /* Studio Light (Padrão) */
  --bg-app: #f8fafc;
  --bg-sidebar: #ffffff;
  --bg-surface: #ffffff;
  --bg-surface-elevated: #ffffff;
  --bg-surface-subtle: #f1f5f9;
  --bg-input: #f8fafc;
  --bg-active: #e2e8f0;
  
  --border-subtle: #e2e8f0;
  --border-medium: #cbd5e1;
  --border-focus: #6366f1;

  --text-primary: #0f172a;
  --text-secondary: #475569;
  --text-muted: #94a3b8;
  --text-inverse: #ffffff;

  /* Acentos de Marca */
  --primary: #4f46e5;
  --primary-hover: #4338ca;
  --primary-subtle: #eef2ff;
  --primary-text: #4338ca;

  /* Semântica de Ação */
  --accent-success: #10b981;
  --accent-success-subtle: #ecfdf5;
  --accent-danger: #ef4444;
  --accent-danger-subtle: #fef2f2;
  --accent-warning: #f59e0b;
  --accent-warning-subtle: #fffbeb;

  /* Cores Táteis dos Post-its */
  --postit-yellow: #fef08a;
  --postit-yellow-text: #713f12;
  --postit-pink: #fbcfe8;
  --postit-pink-text: #831843;
  --postit-blue: #bae6fd;
  --postit-blue-text: #0c4a6e;
  --postit-green: #bbf7d0;
  --postit-green-text: #14532d;
  --postit-purple: #e9d5ff;
  --postit-purple-text: #581c87;
  --postit-orange: #fed7aa;
  --postit-orange-text: #7c2d12;
}

[data-theme="dark"] {
  /* Studio Dark */
  --bg-app: #090d16;
  --bg-sidebar: #0f172a;
  --bg-surface: #131d35;
  --bg-surface-elevated: #1e293b;
  --bg-surface-subtle: #17223b;
  --bg-input: #0f172a;
  --bg-active: #253350;

  --border-subtle: #1e293b;
  --border-medium: #334155;
  --border-focus: #818cf8;

  --text-primary: #f8fafc;
  --text-secondary: #cbd5e1;
  --text-muted: #64748b;
  --text-inverse: #0f172a;

  --primary: #6366f1;
  --primary-hover: #4f46e5;
  --primary-subtle: #1e1b4b;
  --primary-text: #c7d2fe;

  --accent-success: #34d399;
  --accent-success-subtle: #064e3b;
  --accent-danger: #f87171;
  --accent-danger-subtle: #450a0a;
  --accent-warning: #fbbf24;
  --accent-warning-subtle: #451a03;

  /* Post-its no Dark Mode: Tons com saturação refinada para excelente contraste */
  --postit-yellow: #ca8a04;
  --postit-yellow-text: #fef9c3;
  --postit-pink: #be185d;
  --postit-pink-text: #fce7f3;
  --postit-blue: #0369a1;
  --postit-blue-text: #e0f2fe;
  --postit-green: #15803d;
  --postit-green-text: #dcfce7;
  --postit-purple: #7e22ce;
  --postit-purple-text: #f3e8ff;
  --postit-orange: #c2410c;
  --postit-orange-text: #ffedd5;
}
```

---

## 3. Tipografia e Escala de Leitura

- **Fonte Principal de Sistema:** `Inter`, `-apple-system`, `BlinkMacSystemFont`, `"Segoe UI"`, `Roboto`, `sans-serif` (legibilidade cristalina em interfaces de ferramentas).
- **Fonte de Post-its / Manuscrita Tátil:** `'Caveat'`, cursive, sans-serif (personalidade autêntica em lembretes).
- **Escala Modular:**
  - `xs`: 0.75rem (12px) — Badges, legendas e atalhos de teclado.
  - `sm`: 0.875rem (14px) — Botões compactos, inputs e toolbars secundárias.
  - `base`: 1rem (16px) — Texto corrido e corpo padrão.
  - `lg`: 1.125rem (18px) — Títulos de post-its e seções.
  - `xl`: 1.25rem (20px) — Cabeçalhos de ferramentas.
  - `2xl`: 1.5rem (24px) — Título da aplicação no painel.

---

## 4. Sombras, Elevação e Texturas Táteis

As sombras são compostas em múltiplas camadas graduadas para fornecer profundidade natural sem parecer artificiais:

```css
:root {
  --shadow-sm: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
  --shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.08), 0 2px 4px -2px rgba(0, 0, 0, 0.05);
  --shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.08), 0 4px 6px -4px rgba(0, 0, 0, 0.04);
  --shadow-xl: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.04);
  --shadow-postit: 2px 4px 12px rgba(0, 0, 0, 0.09), 0 1px 2px rgba(0, 0, 0, 0.06);
  --shadow-postit-lifted: 8px 16px 24px rgba(0, 0, 0, 0.16), 0 4px 6px rgba(0, 0, 0, 0.08);
}
```

---

## 5. Gramática de Movimento e Microinterações

- **Durações Canônicas:**
  - Rápida (`150ms`): Hover de botões, seleção de ferramentas e toggles.
  - Normal (`250ms`): Expansão/recolhimento da barra lateral, modais e troca de abas.
  - Tátil (`350ms`): Levantamento e ancoragem de post-its ao arrastar (drag & drop).
- **Curva de Aceleração:** `cubic-bezier(0.16, 1, 0.3, 1)` (curva natural e responsiva que evita atrasos de resposta perceptíveis).
- **Feedback Tátil:** Efeito sutil de rotação aleatória nos post-its (entre `-1.5deg` e `+1.5deg`) simulando notas coladas à mão em um painel real.
