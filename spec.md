# Especificações do Projeto & Diretrizes Arquiteturais (`spec.md`)

Este documento define os padrões arquiteturais, diretrizes de segurança, performance, tipagem estrita e estilo de código para o projeto **Quadro de Ideias** migrado para ecossistema SPA moderno com **React**, **TypeScript** e **Vite**, em conformidade com o padrão `/reactspecs`, as diretrizes de craft visual do `impeccable` e as normas de integridade do filtro `CHECK-MATE v2.0`.

---

## 1. Stack Tecnológico & Restrições

- **Linguagem & Runtime:** TypeScript (ES2022+ com `strict: true` ativado) (*Programming TypeScript* — Boris Cherny).
- **Biblioteca de UI:** React 18+ (Componentes Funcionais, Hooks nativos e State Imutável).
- **Empacotador (Bundler):** Vite (Fast HMR, ES Modules nativos).
- **Estilização:** CSS Modules (`*.module.css`) com Design Tokens centralizados em variáveis nativas CSS (*CSS Refactoring* — Steve Lindstrom).
- **Validação de Esquemas:** Zod para validação em runtime e tipagem segura em fronteiras de I/O e persistência no `localStorage` (*Designing Data-Intensive Applications* — Martin Kleppmann).
- **Restrição de Dependências:** É estritamente **PROIBIDO** o uso de bibliotecas de estilo pesadas (Bootstrap, Tailwind sem aprovação, styled-components redundantes) ou pacotes legados (jQuery, lodash). Todo o ecossistema utiliza APIs nativas e hooks React.

---

## 2. Estrutura de Diretórios e Arquivos (Feature-Driven & Colocation)

A aplicação adota arquitetura modular orientada a domínios/funcionalidades (*Clean Architecture* & *The Pragmatic Programmer*):

```text
/ (root)
├── index.html                   # HTML base com nó raiz <div id="root">
├── tsconfig.json                # Configurações estritas do TypeScript
├── tsconfig.node.json           # Configuração de TypeScript para scripts do Vite
├── vite.config.ts               # Configuração do bundler Vite
├── package.json                 # Dependências e scripts do projeto
├── PRODUCT.md                   # Verdade durável do produto (Impeccable)
├── DESIGN.md                    # Sistema de design e tokens visuais (Impeccable)
├── spec.md                      # Especificações do projeto (/reactspecs)
├── /public                      # Favicons e manifest estático
└── /src
    ├── main.tsx                 # Ponto de entrada React (createRoot)
    ├── App.tsx                  # Composição raiz, alternância de telas e Tema
    ├── App.module.css           # Estilização do Shell principal e navegação lateral
    ├── /assets                  # Mídias e ícones do projeto
    ├── /styles                  # Tokens globais e reset (tokens.css, reset.css)
    ├── /components              # Componentes de UI genéricos e desacoplados
    │   ├── Button/
    │   ├── Modal/
    │   ├── ColorPicker/
    │   └── Icon/
    ├── /features                # Módulos verticais de negócio isolados
    │   ├── DrawingBoard/        # Quadro de Desenho (Canvas, flood fill, pincel, borracha)
    │   │   ├── components/      # Toolbars, controles de espessura e paletas
    │   │   ├── hooks/           # useDrawingCanvas, useCanvasHistory
    │   │   ├── types.ts         # Contratos da feature de desenho
    │   │   ├── utils/           # Algoritmos de flood fill e Bresenham line
    │   │   ├── DrawingBoard.module.css
    │   │   └── DrawingBoard.tsx
    │   ├── IdeasBoard/          # Quadro de Ideias (Editor de anotações, tipografia, cores)
    │   │   ├── components/      # Toolbar de formatação, contador de palavras
    │   │   ├── hooks/           # useIdeasEditor, useAutoSave
    │   │   ├── types.ts         # Contratos e schemas Zod do bloco de notas
    │   │   ├── IdeasBoard.module.css
    │   │   └── IdeasBoard.tsx
    │   └── PostItsBoard/        # Quadro de Post-its (Notas adesivas, drag & drop, arquivamento)
    │       ├── components/      # PostItCard, ArchiveDrawer, PostItToolbar
    │       ├── hooks/           # usePostIts, useDragAndDrop
    │       ├── types.ts         # Contratos e schemas Zod dos post-its
    │       ├── PostItsBoard.module.css
    │       └── PostItsBoard.tsx
    ├── /hooks                   # Custom Hooks globais utilitários (useLocalStorage, useTheme)
    ├── /types                   # Entidades e interfaces globais compartilhadas
    └── /utils                   # Funções puras, validadores Zod e helpers de serialização
```

---

## 3. Padrões de Código & Qualidade (*Clean Code* & *Pragmatic Programming*)

### 3.1. Modularização, Escopo & Tipagem Estrita
- **Princípio da Responsabilidade Única (SRP):** Componentes gerenciam estritamente apresentação; lógica de estado e regras de negócio ficam encapsuladas em Custom Hooks dedicados.
- **Proibição do any:** Vetado qualquer uso de `any`. Empregar genéricos, tipos discriminados (`discriminated unions`) ou `unknown` acompanhado de Type Guards e validação Zod.
- **Imutabilidade Pura:** Todos os estados do React são imutáveis. Utilize modificadores `readonly` em interfaces e `ReadonlyArray<T>` para prevenir mutações acidentais.

### 3.2. Nomenclatura Intuitiva e Expressiva
- **Componentes e Interfaces:** PascalCase (ex: `PostItCard`, `DrawingToolbar`, `IdeaDocument`).
- **Hooks:** camelCase com prefixo `use` obrigatório (ex: `useDrawingCanvas`, `usePostIts`).
- **Handlers:** Prefixados com `handle` para implementações internas e `on` para props (ex: `handleCreateNote` / `onCreateNote`).
- **Constantes Globais:** `UPPER_SNAKE_CASE` (ex: `STORAGE_KEY_NOTES`, `DEFAULT_CANVAS_COLOR`).
- **Classes CSS (CSS Modules):** `camelCase` consistente (ex: `.sidebarCollapsed`, `.canvasContainer`).

### 3.3. Documentação de Intenção
- Comentários no código devem explicar estritamente o **PORQUÊ** (decisões de negócio, regras do domínio ou contornos de especificidades do browser) e nunca o óbvio "o que o código faz".

---

## 4. Segurança Absoluta (Anti-XSS & Zero Trust)

### 4.1. Prevenção Rígida de Cross-Site Scripting (XSS)
- **Proibição de Injeção HTML:** É estritamente proibido o uso de `dangerouslySetInnerHTML` para renderizar conteúdos dinâmicos ou textos digitados por usuários.
- **Renderização Declarativa Segura:** Utilizar renderização segura via nós JSX nativos que realizam escape automático de strings (`{note.text}`).
- **Sanitização de Protocolos em Links/Exportações:** Garantir que URLs de download e exportação utilizem blobs seguros ou dados base64 sanitizados sem injeções executáveis.

### 4.2. Confiança Zero & Validação de Fronteira com Zod
- Todo dado recuperado do `localStorage` deve passar obrigatoriamente por validação de esquema com **Zod** (`safeParse`), com tratamento gracioso de migração caso o formato anterior seja incompatível ou corrompido.

---

## 5. Performance e Otimização do Ciclo de Renderização

### 5.1. Chaves Estáveis em Listas (key Prop)
- É proibido usar o índice do array (`index`) como `key` em elementos de listas dinâmicas mutáveis (como post-its). Utilizar IDs UUID únicos e persistentes gerados no momento da criação.

### 5.2. Memorização Estratégica & Estabilidade Referencial
- Utilizar `React.memo`, `useCallback` e `useMemo` intencionalmente para evitar re-renderizações custosas, especialmente nos manipuladores de eventos do Canvas e nas listas reordenáveis de post-its.

### 5.3. Localização de Estado (Colocation)
- Mantenha o estado da aplicação o mais próximo possível dos componentes consumidores, evitando armazenar estados locais na raiz `App.tsx`.

---

## 6. Padrões de CSS e Design Responsivo (Craft Impecável)

### 6.1. Design Tokens e Semântica Visual
- **Zero Hardcode:** Nenhuma cor, espaçamento ou raio de borda deve ser fixado diretamente no CSS local sem o uso de variáveis CSS centralizadas em `src/styles/tokens.css`.
- **Temas Studio Light & Studio Dark:** Suporte nativo completo a transição de temas sem quebras de contraste.

### 6.2. Responsividade Mobile-First & Microinterações Táteis
- Layout responsivo Mobile-First com suporte a desktop, tablets e smartphones.
- Feedback tátil refinado: sombras graduais, transições em hover, curvas de Bézier fluidas e animações intencionais de entrada e saída.
