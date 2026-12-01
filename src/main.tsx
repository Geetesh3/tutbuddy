import React from 'react';
import { createRoot } from 'react-dom/client';
import App from '../complete_tutbuddy_app';
import './styles.css';

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
