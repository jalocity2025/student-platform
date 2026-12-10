import React from 'react';
import { Header } from './Header';
import { Footer } from './Footer';

export function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="app-shell min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 site-main">{children}</main>
      <Footer />
    </div>
  );
}
