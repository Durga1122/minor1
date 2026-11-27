"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useInspection } from '@/context/InspectionContext';

export const Header: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const router = useRouter();
  const { runtimeStatus } = useInspection();
  const isExternalConnected =
    runtimeStatus?.mode === 'external' &&
    runtimeStatus?.externalServiceReachable === true &&
    runtimeStatus?.weightsLoaded !== false;
  const isExternalOffline =
    runtimeStatus?.mode === 'external' && runtimeStatus?.externalServiceReachable === false;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/analysis-history?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <header className="fixed top-0 left-[260px] right-0 h-16 bg-surface/85 backdrop-blur-xl border-b border-surface-container-highest/60 z-40 flex items-center justify-between px-gutter-lg shadow-sm">
      <div className="flex items-center gap-space-md">
        {/* Breadcrumb Hierarchy */}
        <div className="flex items-center gap-2 font-label-md text-label-md text-on-surface-variant">
          <span className="text-on-surface">WORKSPACE</span>
          <span className="opacity-40">/</span>
          <span className="text-primary-fixed uppercase tracking-wider font-semibold">
            AGRI-OPTICS TELEMETRY
          </span>
        </div>

        {/* Diagnostic Mode Status Pill */}
        <div className="hidden lg:flex items-center gap-2 px-space-sm py-1 rounded-full bg-secondary-container/30 border border-secondary-fixed/40 shadow-xs">
          <div className="w-1.5 h-1.5 rounded-full bg-primary-fixed animate-pulse"></div>
          <span className="font-label-sm text-[9.5px] text-secondary-fixed uppercase tracking-wider font-medium">
            {isExternalConnected
              ? 'EXTERNAL CNN CONNECTED • 16-CLASS FRESHNESS + GRAD-CAM'
              : isExternalOffline
                ? 'EXTERNAL MODEL OFFLINE • START FASTAPI ON :8000'
                : 'DEMO FALLBACK ACTIVE • SYNTHETIC DEMONSTRATION'}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-space-md">
        {/* Global Specimen Search */}
        <form onSubmit={handleSearch} className="relative hidden md:flex items-center">
          <span className="material-symbols-outlined absolute left-3 text-[16px] text-on-surface-variant pointer-events-none">
            search
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Query specimen ID, taxon..."
            className="bg-surface-container-lowest border border-outline-variant/40 rounded pl-8 pr-12 py-1.5 font-body-sm text-body-sm text-on-surface placeholder:text-outline focus:outline-none focus:border-primary-fixed focus:ring-1 focus:ring-primary-fixed w-64 transition-all"
          />
          <span className="absolute right-2 font-label-sm text-[9px] text-outline border border-outline-variant/30 rounded px-1 select-none">
            ⌘K
          </span>
        </form>

        {/* Lead Investigator Profile */}
        <div className="flex items-center gap-space-sm pl-space-sm border-l border-surface-container-highest/60">
          <div className="flex flex-col text-right hidden sm:flex">
            <span className="font-label-md text-label-md text-on-surface leading-tight font-medium">
              Dr. Elena Vance
            </span>
            <span className="font-label-sm text-[9.5px] text-on-surface-variant">
              Lead Investigator
            </span>
          </div>
          <div className="relative w-8 h-8 rounded-full overflow-hidden border border-primary-fixed/40 ring-1 ring-primary-fixed/20 shadow-xs">
            <img
              src="/samples/avatar-investigator.svg"
              alt="Elena Vance"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>
    </header>
  );
};
