import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@styles/tema.css';
import '@styles/theme-menu.css';
import '@styles/global.css';
import '@styles/marca.css';
import { App } from '@app/App';
import { inicializarTema } from '@shared/config/tema';

inicializarTema();

const raiz = document.getElementById('root');
if (!raiz) throw new Error('No se encontró el elemento #root en index.html.');

createRoot(raiz).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
