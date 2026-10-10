import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';
import './styles/tokens.css';
import './styles/reset.css';

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('[Root Error] Elemento com id "root" não encontrado no DOM.');
}

ReactDOM.createRoot(rootElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
