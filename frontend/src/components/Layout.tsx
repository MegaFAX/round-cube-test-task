import { useAuth } from '../contexts/AuthContext';
import './Layout.css';

import type { ReactNode } from 'react';

interface LayoutProps {
  children: ReactNode;
  pageTitle: string;
  contentClassName?: string;
}

export function Layout({ children, pageTitle }: LayoutProps) {
  const { logout, user } = useAuth();
  const username = user?.username || '';


  return (
    <div className="layout-container">
      <div className="layout-content-wrapper">
        <header className="layout-header">
          <div className="header-left">
            <h1 className="page-title">{pageTitle}</h1>
          </div>
          <div className="header-right">
            <span className="player-name">{username}</span>
            <button onClick={logout} className="logout-button">
              Выйти
            </button>
          </div>
        </header>
        <main className="layout-content">
          {children}
        </main>
      </div>
    </div>
  );
}

