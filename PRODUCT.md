# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack
Vite + React 18+ (Functional Components & Custom Hooks), TypeScript (ES2022+, strict: true), CSS Modules (*.module.css) com Design Tokens em :root, Zod para validação em runtime de schemas do storage.

## Users
Criativos, estudantes, desenvolvedores, designers e profissionais que necessitam de um espaço digital veloz, focado e sem atrito para capturar pensamentos, rabiscar diagramas/esboços e organizar lembretes visuais em notas adesivas.

## Product Purpose
O **Quadro de Ideias** é um estúdio criativo pessoal e intuitivo executado diretamente no navegador. Ele unifica três ferramentas fundamentais — Bloco de Notas (Quadro de Ideias), Notas Adesivas (Quadro de Post-its) e Desenho Livre (Quadro de Desenho) — com persistência automática no armazenamento local, sem necessidade de autenticação, dependência de nuvem ou configurações complexas.

## Positioning
Diferente de suítes pesadas como Notion ou Miro que demandam login, conexão permanente à rede e alta carga cognitiva, o Quadro de Ideias oferece inicialização instantânea, soberania total sobre os dados locais, zero latência e uma interface tátil inspiradora de estúdio moderno.

## Operating Context
Navegadores modernos em desktop, tablets e celulares. Usado tanto em sessões imersivas de trabalho e estudo quanto em momentos de captura rápida durante reuniões ou ligações.

## Capabilities and Constraints
- **Quadro de Ideias:** Editor de anotações com suporte a formatações de cor, tipografia dinâmica, atalhos de desfazer/refazer, salvamento automático via debounce, limpeza segura e exportação rápida.
- **Quadro de Post-its:** Quadro visual com notas adesivas reordenáveis via drag & drop nativo fluído, seleção de cores para papel e texto, sistema de arquivamento/desarquivamento e busca rápida.
- **Quadro de Desenho:** Canvas digital de alto desempenho com Pincel, Balde de Tinta (flood fill otimizado), Borracha seletiva por cor e total, Linha reta, histórico contínuo de desfazer, exportação para PNG e salvamento local de alta fidelidade.
- **Navegação SPA:** Shell integrado com barra lateral retrátil elegante, alternância instantânea entre ferramentas mantendo os estados vivos em memória e temas Studio Light & Studio Dark.
- **Restrições de Engenharia:** Respeito absoluto às diretrizes do `/reactspecs` — TypeScript estrito (`strict: true`), tipagem com Zod para validação do `localStorage`, sem `dangerouslySetInnerHTML`, CSS Modules isolados e renderização em 60fps.

## Brand Commitments
- Nome: **Quadro de Ideias** (Quadro de Ferramentas Criativas).
- Identidade visual dos 3 pilares preservada e elevada para estética contemporânea.
- Atmosfera: **Studio Criativo Contemporâneo** — tons elegantes, contraste calibrado, profundidade tátil e suporte nativo a temas Claro e Escuro.

## Evidence on Hand
- Módulos e regras de negócio funcionais já existentes no repositório (`quadro-desenhos.js`, `quadro-ideias.js`, `quadro-postits.js`, `utils.js`).
- Assets gráficos originais em `assets/images/`.

## Product Principles
1. **Fricção Zero:** Permitir iniciar anotações ou desenhos imediatamente, sem telas de carregamento ou cadastros.
2. **Soberania dos Dados:** Armazenamento seguro e local com validação estrita de esquemas.
3. **Excelência de Craft:** Microinterações polidas, respostas táteis em drag & drop e traços suaves no canvas.
4. **Segurança e Robustez:** Validação em runtime com Zod, ausência de injeção insegura no DOM e tipagem estrita de ponta a ponta.

## Accessibility & Inclusion
- Conformidade com padrões WCAG AA em contraste de cores.
- Suporte abrangente a teclado com indicadores visuais de foco.
- Suporte a ponteiros touch e stylus para tablets e smartphones.
