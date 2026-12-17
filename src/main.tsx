import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { applyCachedBootPreferences } from './app/theme';
import App from './App.tsx';
import './index.css';

applyCachedBootPreferences();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
