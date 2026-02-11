import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// Registro do Service Worker para PWA (Progressive Web App)
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    // Atenção: O caminho deve ser relativo (./) para funcionar em subpastas ou previews
    navigator.serviceWorker
      .register('./service-worker.js')
      .then((registration) => {
        console.log('SW registrado com sucesso:', registration.scope);

        // Tenta buscar atualizações e aplica automaticamente.
        registration.update().catch(() => undefined);

        const reloadOnce = () => {
          const key = 'eqtl_sw_reloaded';
          if (sessionStorage.getItem(key)) return;
          sessionStorage.setItem(key, '1');
          window.location.reload();
        };

        // Se já existe um SW aguardando, force ativação.
        if (registration.waiting && navigator.serviceWorker.controller) {
          registration.waiting.postMessage({ type: 'SKIP_WAITING' });
        }

        registration.addEventListener('updatefound', () => {
          const newWorker = registration.installing;
          if (!newWorker) return;
          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              // Novo SW instalado — força ativação e recarrega uma vez.
              newWorker.postMessage({ type: 'SKIP_WAITING' });
            }
          });
        });

        navigator.serviceWorker.addEventListener('controllerchange', () => {
          reloadOnce();
        });
      })
      .catch((err) => {
        console.log('Falha ao registrar SW:', err);
      });
  });
}