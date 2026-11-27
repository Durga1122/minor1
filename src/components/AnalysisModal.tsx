"use client";

import React from 'react';
import { useInspection } from '@/context/InspectionContext';

export const AnalysisModal: React.FC = () => {
  const { isAnalyzing, analysisProgress, analysisStage, selectedLayerHook, runtimeStatus } =
    useInspection();

  if (!isAnalyzing) return null;

  const isDemo = runtimeStatus?.mode !== 'external';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md transition-all">
      <div className="relative w-full max-w-lg bg-surface-container-low border border-primary-fixed/40 p-space-lg rounded-xl shadow-[0_0_50px_rgba(200,241,105,0.25)] flex flex-col gap-space-md">
        {/* Header telemetry */}
        <div className="flex items-center justify-between pb-space-xs border-b border-surface-container-highest">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-primary-fixed animate-ping"></span>
            <span className="font-label-md text-label-md text-primary font-bold uppercase tracking-wider">
              {isDemo ? 'DEMO FALLBACK SCAN IN PROGRESS' : 'MODEL INFERENCE IN PROGRESS'}
            </span>
          </div>
          <span className="font-label-sm text-label-sm text-primary-fixed font-mono">
            {analysisProgress}%
          </span>
        </div>

        {/* Scanning graphic viewport */}
        <div className="relative w-full h-32 rounded bg-surface-container-lowest border border-outline-variant/30 overflow-hidden flex flex-col items-center justify-center p-4">
          <div className="absolute inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-primary-fixed to-transparent shadow-[0_0_15px_#c8f169] animate-laser"></div>
          <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(200,241,105,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(200,241,105,0.05)_1px,transparent_1px)] bg-[size:16px_16px]"></div>

          <div className="z-10 flex flex-col items-center text-center">
            <span className="material-symbols-outlined text-[36px] text-primary-fixed animate-pulse mb-1">
              radar
            </span>
            <span className="font-label-md text-label-md text-on-surface uppercase tracking-wider font-semibold">
              {isDemo ? 'Demo Fallback Analysis Service' : 'External Fruit-Quality Model'}
            </span>
            <span className="font-label-sm text-label-sm text-on-surface-variant font-mono mt-0.5">
              TARGET HOOK // {selectedLayerHook}
            </span>
          </div>
        </div>

        {/* Current Stage Indicator */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between font-label-sm text-label-sm">
            <span className="text-secondary font-semibold">PIPELINE EXECUTION</span>
            <span className="text-primary-fixed font-mono font-medium">{analysisStage}</span>
          </div>

          <div className="w-full bg-surface-container-highest rounded-full h-2 overflow-hidden">
            <div
              className="bg-primary-fixed h-full transition-all duration-300 ease-out shadow-[0_0_10px_rgba(200,241,105,0.8)]"
              style={{ width: `${analysisProgress}%` }}
            ></div>
          </div>
        </div>

        {/* Disclosure Notice */}
        <div className="p-2.5 rounded bg-surface-container text-on-surface-variant text-[11px] leading-snug border-l-2 border-primary-fixed">
          {isDemo ? (
            <>
              <span className="text-primary-fixed font-bold">DEMO FALLBACK ACTIVE: </span>
              No external AI model endpoint is configured. Your uploaded image is validated, saved to local storage, and scored with a deterministic demo heuristic.
            </>
          ) : (
            <>
              <span className="text-primary-fixed font-bold">EXTERNAL MODEL ACTIVE: </span>
              Sending validated specimen image to the configured inference service and persisting the scan in SQLite.
            </>
          )}
        </div>
      </div>
    </div>
  );
};
