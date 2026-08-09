# Especificações do Projeto & Diretrizes Arquiteturais (`spec.md`)

Este documento define as especificações de desenvolvimento, padrões arquiteturais, diretrizes de segurança (Anti-XSS) e estilo de código para o projeto **Quadro de Ideias**. Todas as regras seguem o padrão `/webspecs` e as normas de integridade `CHECK-MATE v2.0`.

---

## 1. Stack Tecnológico & Restrições

- **Linguagem:** JavaScript Vanilla (ES6+ nativo) sem frameworks (React, Vue, Angular, jQuery).
- **Marcação:** HTML5 Semântico (`<header>`, `<nav>`, `<main>`, `<section>`, `<footer>`, `<canvas>`).
- **Estilização:** CSS3 Moderno com Flexbox, CSS Grid e Variáveis Nativas (`:root`).
- **Restrição Absoluta:** É estritamente **PROIBIDO** o uso de bibliotecas de UI/Estilo (Bootstrap, Tailwind) ou dependências externas/CDNs dinâmicos.
- **Gerenciamento de Pacotes/CDNs:** Priorizar exclusivamente recursos e APIs nativas do navegador.

---

## 2. Estrutura de Diretórios e Arquivos

```text
/ (root)
├── index.html            # Ponto de entrada principal da aplicação (HTML5 Semântico)
├── spec.md               # Especificações de desenvolvimento e regras de arquitetura
├── quadro-de-desenho.html # Módulo do Quadro de Desenho
├── quadro-de-ideias.html  # Módulo do Quadro de Ideias / Bloco de Notas
├── quadro-de-postits.html # Módulo do Quadro de Post-its
├── /assets               # Mídias e imagens estáticas (.png, .jpg, .svg)
│   └── /images
├── /css                  # Arquivos de estilização (carregados rigorosamente na ordem abaixo)
│   ├── reset.css         # Limpeza e padronização cross-browser dos estilos padrões
│   ├── var.css           # EXCLUSIVAMENTE variáveis CSS (:root) - proibidas regras de layout
│   └── skin.css          # Layouts, design responsivo, componentes visuais e Media Queries
└── /js                   # Lógica da aplicação (ES Modules)
    ├── main.js           # Entry point principal / Navegação global
    ├── utils.js          # Funções puras, utilitários reutilizáveis e helpers
    ├── quadro-desenhos.js# Lógica e interatividade do Quadro de Desenho (Canvas API)
    ├── quadro-ideias.js  # Lógica e interatividade do Bloco de Notas
    └── quadro-postits.js # Lógica, Drag & Drop nativo e estado dos Post-its
```

---

## 3. Padrões de Código & Qualidade

### 3.1. Modularização & Escopo (ES Modules)
- Todo o código JS deve utilizar sintaxe oficial de módulos ES6 (`import` / `export`) e ser carregado via `<script type="module">`.
- Proteção absoluta do escopo global (`window`).

### 3.2. Nomenclatura Intuitiva e Expressiva
- **Variáveis e Propriedades:** `camelCase` (ex: `noteContainer`, `currentTool`).
- **Funções e Métodos:** Imperativo indicando a ação (ex: `saveNotes()`, `initDrawingCanvas()`, `renderPostIt()`).
- **Classes CSS:** `kebab-case` ou BEM simples (ex: `.toolbar`, `.toolbar__btn`, `.note--archived`).
- **Constantes Globais:** `UPPER_SNAKE_CASE` (ex: `STORAGE_KEY_NOTES`, `DEFAULT_NOTE_COLOR`).

### 3.3. Funções Pequenas e Puras
- Responsabilidade Única (SRP).
- Sem valores mágicos literais (usar constantes nomeadas).

---

## 4. Segurança Absoluta (Anti-XSS & Zero Trust)

### 4.1. Prevenção Rígida de Cross-Site Scripting (XSS)
- **Métodos Inseguros Proibidos:** É estritamente proibido o uso de `innerHTML`, `outerHTML`, `insertAdjacentHTML` ou `document.write` para renderizar dados dinâmicos de usuários ou armazenados.
- **Manipulação Segura de Texto:** Utilize exclusivamente `textContent` para atualização de nós de texto no DOM.
- **Construção Programática do DOM:** Elementos e estruturas complexas devem ser criados ativamente via `document.createElement()`, configurando atributos com `setAttribute()` ou propriedades diretas, e montados com `.append()` ou `.appendChild()`.

---

## 5. Performance e Otimização do DOM

### 5.1. Delegação de Eventos (Event Delegation)
- Nunca anexar event listeners individuais em itens de listas dinâmicas (ex: post-its).
- Utilizar um listener único no container pai ancestral (`#note-container`, `#archived-note-container`, `#toolbar`) e mapear o alvo com `event.target.closest()`.

### 5.2. Renderização em Lote
- Construções dinâmicas de múltiplos elementos no DOM devem utilizar `DocumentFragment` antes do append final no DOM principal.

---

## 6. Padrões de CSS3 e Design Responsivo

### 6.1. Arquitetura de Variáveis CSS (`var.css`)
- **Zero Hardcode:** Nenhuma cor hexadecimal/RGB, fonte, espaçamento ou sombra pode ser declarada diretamente em `skin.css`.
- Todos os tokens visuais devem ser centralizados em `:root` em `/css/var.css`.

### 6.2. Estrutura Mobile-First
- Todo o CSS deve ser estruturado Mobile-First com Media Queries em `min-width`.
- Utilização de `display: flex` e `display: grid`.
