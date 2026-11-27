"use client";

import React from 'react';
import { InspectionProvider } from '@/context/InspectionContext';

export function Providers({ children }: { children: React.ReactNode }) {
  return <InspectionProvider>{children}</InspectionProvider>;
}
