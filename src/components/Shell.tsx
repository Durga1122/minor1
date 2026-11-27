"use client";

import React from 'react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { AnalysisModal } from './AnalysisModal';

export const Shell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="min-h-screen bg-surface font-body-md text-on-surface antialiased flex flex-col">
      <Sidebar />
      <div className="pl-[260px] flex flex-col min-h-screen">
        <Header />
        <main className="w-full pt-16 bg-surface min-h-[calc(100vh-64px)]">
          {children}
        </main>
      </div>
      <AnalysisModal />
    </div>
  );
};
