import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { AdminPage } from './components/AdminPage.tsx';
import { getGuestFromLocation } from './lib/guest.ts';
import './index.css';

const path = window.location.pathname.replace(/\/+$/, '').toLowerCase();
const isAdmin = path === '/admin';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {isAdmin ? <AdminPage /> : <App guestName={getGuestFromLocation()} />}
  </StrictMode>,
);
