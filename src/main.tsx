/// <reference types="@profitstudio/restaurant-engine/vite-env" />
/// <reference types="vite/client" />
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// Lalezar is a sign painter's letter in Arabic and in Latin: every name, heading and price. Readex Pro
// sets what is read at length. Both are OFL. The Arabic file only loads for a word the owner adds;
// the words that ship are outlines (src/words.json).
import '@fontsource/lalezar/latin-400.css';
import '@fontsource/lalezar/arabic-400.css';
import '@fontsource-variable/readex-pro/index.css';
import { App } from './App';
import './styles.css';

createRoot(document.getElementById('root') as HTMLElement).render(<StrictMode><App /></StrictMode>);
