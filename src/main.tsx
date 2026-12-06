import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import App from './App';
import { StoreProvider } from './lib/store';
import { LangProvider } from './lib/i18n';
import './styles.css';

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <MotionConfig reducedMotion="user">
        <StoreProvider>
          <LangProvider>
            <App />
          </LangProvider>
        </StoreProvider>
      </MotionConfig>
    </BrowserRouter>
  </React.StrictMode>,
);
