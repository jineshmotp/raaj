import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App.tsx';
import './styles/ui.css';

const root = document.getElementById('root')!;
const app = <StrictMode><App /></StrictMode>;
// The built page already holds the text (scripts/prerender.js); `npm run dev` starts empty.
if (root.firstElementChild) hydrateRoot(root, app); else createRoot(root).render(app);
