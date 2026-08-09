/**
 * main.js - Entry Point Principal da Aplicação
 * Gerencia a navegação global, comportamento da sidebar e controle do iframe.
 */

import { qs, delegate } from "./utils.js";

function initApp() {
  const sidebar = qs("#sidebar");
  const homeBtn = qs("#home-btn");
  const contentFrame = qs("#content-frame");

  if (!sidebar || !contentFrame) return;

  // Botão Home: expande a sidebar e limpa o iframe
  if (homeBtn) {
    homeBtn.addEventListener("click", () => {
      sidebar.classList.remove("collapsed");
      contentFrame.src = "about:blank";
    });
  }

  // Delegação de Eventos na lista de navegação (#menu)
  const menuList = qs("#menu");
  if (menuList) {
    delegate(menuList, "click", ".nav-link", (event, targetLink) => {
      event.preventDefault();
      const targetUrl = targetLink.getAttribute("href");
      if (targetUrl) {
        contentFrame.src = targetUrl;
        sidebar.classList.add("collapsed");
      }
    });
  }
}

// Inicialização segura quando o DOM estiver pronto
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initApp);
} else {
  initApp();
}
