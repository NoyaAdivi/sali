import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { AppProvider } from './lib/state.tsx';
import { installRipples } from './lib/motion.ts';
import App from './App.tsx';
import './styles.css';

installRipples();
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppProvider><App /></AppProvider>
  </StrictMode>,
);
