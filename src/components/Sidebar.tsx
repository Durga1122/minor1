"use client";

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useInspection } from '@/context/InspectionContext';

export const Sidebar: React.FC = () => {
  const pathname = usePathname();
  const { runtimeStatus } = useInspection();
  const isExternalConnected =
    runtimeStatus?.mode === 'external' &&
    runtimeStatus?.externalServiceReachable === true &&
    runtimeStatus?.weightsLoaded !== false;
  const isExternalOffline =
    runtimeStatus?.mode === 'external' && runtimeStatus?.externalServiceReachable === false;

  const navItems = [
    { label: "Dashboard", path: "/", icon: "grid_view" },
    { label: "Inspect Fruit", path: "/inspect-fruit", icon: "center_focus_strong" },
    { label: "Analysis Results", path: "/analysis-results", icon: "biotech" },
    { label: "Analysis History", path: "/analysis-history", icon: "history_toggle_off" },
    { label: "Model & Methodology", path: "/model-and-methodology", icon: "memory" },
  ];

  const isActive = (path: string) => {
    if (path === "/" && pathname === "/") return true;
    if (path !== "/" && pathname.startsWith(path)) return true;
    return false;
  };

  return (
    <aside className="fixed left-0 top-0 h-full w-[260px] bg-surface-container-low/95 backdrop-blur-xl border-r border-surface-container-highest/60 z-50 flex flex-col justify-between p-space-md shadow-2xl">
      <div className="flex flex-col gap-space-lg">
        {/* Logo & System Identity */}
        <div className="flex flex-col gap-space-xs">
          <Link href="/" className="flex items-center gap-space-sm group">
            <div className="w-8 h-8 rounded bg-primary-fixed text-on-primary-fixed flex items-center justify-center font-label-lg text-label-lg shadow-[0_0_12px_rgba(200,241,105,0.4)] group-hover:scale-105 transition-transform">
              <span className="material-symbols-outlined text-[18px]">biotech</span>
            </div>
            <div className="flex flex-col">
              <span className="font-headline-sm text-headline-sm text-primary tracking-tight leading-none">
                FruitSight AI
              </span>
              <span className="font-label-sm text-label-sm text-primary-fixed-dim uppercase tracking-wider mt-0.5">
                Optics Engine
              </span>
            </div>
          </Link>

          {/* Academic Prototype Pill */}
          <div className="mt-space-sm p-space-xs rounded bg-surface-container border border-outline-variant/30">
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-secondary-fixed animate-ping"></div>
              <span className="font-label-sm text-[8.5px] text-on-surface-variant leading-tight">
                {isExternalConnected
                  ? 'CSE AI/ML LAB • RESNET-50 + CBAM LIVE SERVICE'
                  : isExternalOffline
                    ? 'CSE AI/ML LAB • EXTERNAL SERVICE OFFLINE'
                    : 'CSE AI/ML LAB • DEMO FALLBACK MODE'}
              </span>
            </div>
          </div>
        </div>

        {/* System Navigation Links */}
        <div className="flex flex-col">
          <div className="font-label-sm text-[9px] text-on-surface-variant uppercase tracking-widest px-space-xs mb-2 opacity-60">
            System Navigation
          </div>
          <nav className="flex flex-col gap-1">
            {navItems.map((item) => {
              const active = isActive(item.path);
              return (
                <Link
                  key={item.path}
                  href={item.path}
                  className={`flex items-center gap-space-sm px-space-md py-2.5 rounded transition-all duration-200 ${active
                    ? "bg-primary-container text-on-primary-container font-semibold shadow-[0_0_12px_rgba(200,241,105,0.25)]"
                    : "text-on-surface-variant font-label-lg text-label-lg hover:bg-surface-container hover:text-on-surface"
                    }`}
                >
                  <span className={`material-symbols-outlined text-[18px] ${active ? "text-on-primary-container" : "text-on-surface-variant"}`}>
                    {item.icon}
                  </span>
                  <span className="font-body-md text-[13px]">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Bottom Telemetry Footer */}
      <div className="flex flex-col gap-space-sm pt-space-md border-t border-surface-container-highest/60">
        <div className="flex items-center justify-between text-on-surface-variant font-label-sm text-label-sm">
          <span className="flex items-center gap-1">
            <span className="material-symbols-outlined text-[14px] text-primary-fixed">memory</span>
            ATTENTION CNN
          </span>
          <span className="text-primary-fixed font-bold">XAI ENABLED</span>
        </div>
        <div className="w-full bg-surface-container rounded-full h-1">
          <div className="bg-primary-fixed h-1 rounded-full w-2/3 shadow-[0_0_6px_rgba(200,241,105,0.6)]"></div>
        </div>
        <div className="flex items-center justify-between font-label-sm text-[9px] text-on-surface-variant/70">
          <span>CSE AI/ML LAB</span>
          <span className="text-secondary font-mono">NODE_04</span>
        </div>
      </div>
    </aside>
  );
};
