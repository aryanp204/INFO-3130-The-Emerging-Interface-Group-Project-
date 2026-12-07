import React, { useEffect } from 'react';
import { AccessibilityPanel } from '../accessibility/AccessibilityPanel';
import { Header } from './Header';
import { MobileNavigation } from './MobileNavigation';
import { Sidebar } from './Sidebar';

interface AppLayoutProps {
  pageTitle: string;
  breadcrumbLabel: string;
  children: React.ReactNode;
}

export function AppLayout({
  pageTitle,
  breadcrumbLabel,
  children,
}: AppLayoutProps) {
  useEffect(() => {
    document.title = `${pageTitle} | NOVA Bank`;
  }, [pageTitle]);

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Sidebar />

      <div className="app-main-wrapper">
        <Header breadcrumbLabel={breadcrumbLabel} />

        <main id="main-content" className="app-main" tabIndex={-1}>
          {children}
        </main>
      </div>

      <MobileNavigation />
      <AccessibilityPanel />
    </div>
  );
}
