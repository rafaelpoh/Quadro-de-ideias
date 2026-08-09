/**
 * utils.js
 * Funções utilitárias puras e reutilizáveis para o projeto Quadro de Ideias.
 * Segue rigorosamente as regras do spec.md: Vanilla JS ES6+, Anti-XSS, sem frameworks.
 */

/* ==========================================================================
   DOM SELECTION & MANIPULATION
   ========================================================================== */

/**
 * Seleciona um único elemento no DOM.
 * @param {string} selector - Seletor CSS.
 * @param {Element|Document} [scope=document] - Escopo de busca.
 * @returns {Element|null}
 */
export const qs = (selector, scope = document) => scope.querySelector(selector);

/**
 * Seleciona múltiplos elementos no DOM.
 * @param {string} selector - Seletor CSS.
 * @param {Element|Document} [scope=document] - Escopo de busca.
 * @returns {NodeList}
 */
export const qsa = (selector, scope = document) => scope.querySelectorAll(selector);

/**
 * Cria um elemento HTML de forma segura prevenindo injeção XSS.
 * @param {string} tag - Tag HTML (ex: 'div', 'button').
 * @param {Object} [attributes={}] - Atributos do elemento (ex: { class: 'btn', 'data-id': '1' }).
 * @param {string} [text=""] - Texto seguro (atribuído exclusivamente via textContent).
 * @returns {HTMLElement}
 */
export const createElement = (tag, attributes = {}, text = "") => {
  const element = document.createElement(tag);

  Object.entries(attributes).forEach(([key, value]) => {
    if (key === "class" || key === "className") {
      element.className = value;
    } else if (key === "dataset" && typeof value === "object") {
      Object.entries(value).forEach(([dataKey, dataValue]) => {
        element.dataset[dataKey] = dataValue;
      });
    } else if (key.startsWith("on") && typeof value === "function") {
      const eventName = key.slice(2).toLowerCase();
      element.addEventListener(eventName, value);
    } else {
      element.setAttribute(key, String(value));
    }
  });

  if (text !== undefined && text !== null && text !== "") {
    element.textContent = text;
  }

  return element;
};

/**
 * Sanitiza uma string convertendo caracteres especiais em entidades HTML.
 * @param {string} str 
 * @returns {string}
 */
export const escapeHTML = (str) => {
  if (typeof str !== "string") return "";
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
};

/* ==========================================================================
   EVENT DELEGATION (High Performance DOM)
   ========================================================================== */

/**
 * Adiciona delegação de eventos em um container ancestral.
 * @param {Element|Document} parent - Elemento pai listener.
 * @param {string} eventType - Tipo do evento (ex: 'click').
 * @param {string} selector - Seletor CSS do elemento alvo.
 * @param {Function} handler - Callback acionado com (event, targetElement).
 */
export const delegate = (parent, eventType, selector, handler) => {
  if (!parent) return;
  parent.addEventListener(eventType, (event) => {
    const targetElement = event.target.closest(selector);
    if (targetElement && parent.contains(targetElement)) {
      handler.call(targetElement, event, targetElement);
    }
  });
};

/* ==========================================================================
   FUNCTIONAL HELPERS & DEBOUNCE
   ========================================================================== */

/**
 * Debounce para limitar frequência de execução.
 * @param {Function} func - Função a ser debouncada.
 * @param {number} [wait=100] - Tempo de espera em ms.
 * @returns {Function}
 */
export const debounce = (func, wait = 100) => {
  let timeoutId;
  return function (...args) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func.apply(this, args), wait);
  };
};

/**
 * Gera um ID único simples.
 * @returns {string}
 */
export const generateId = () => `id_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

/* ==========================================================================
   PERSISTENCE HELPERS
   ========================================================================== */

/**
 * Salva dados com segurança no localStorage.
 * @param {string} key 
 * @param {any} value 
 */
export const safeSetStorage = (key, value) => {
  try {
    const dataToSave = typeof value === "object" ? JSON.stringify(value) : String(value);
    localStorage.setItem(key, dataToSave);
  } catch (error) {
    console.error(`[Storage Error] Falha ao salvar chave "${key}":`, error);
  }
};

/**
 * Recupera dados com segurança do localStorage.
 * @param {string} key 
 * @param {any} [defaultValue=null] 
 * @returns {any}
 */
export const safeGetStorage = (key, defaultValue = null) => {
  try {
    const item = localStorage.getItem(key);
    if (item === null) return defaultValue;
    try {
      return JSON.parse(item);
    } catch {
      return item; // Retorna string pura se não for JSON válido
    }
  } catch (error) {
    console.error(`[Storage Error] Falha ao ler chave "${key}":`, error);
    return defaultValue;
  }
};
