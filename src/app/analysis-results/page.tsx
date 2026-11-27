"use client";

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Shell } from '@/components/Shell';
import { useInspection } from '@/context/InspectionContext';

function AnalysisResultsContent() {
  const searchParams = useSearchParams();
  const requestedId = searchParams.get('id');
  const { currentSpecimen, uploadedImage, loadScanById, isLoadingRecords, runtimeStatus } = useInspection();

  const [heatmapAlpha, setHeatmapAlpha] = useState<number>(85);
  const [hudReticleVisible, setHudReticleVisible] = useState<boolean>(true);
  const [isDiffMode, setIsDiffMode] = useState<boolean>(false);
  const [isSyncedZoom, setIsSyncedZoom] = useState<boolean>(true);
  const [zoomScale, setZoomScale] = useState<number>(1.0);
  const [isLoadingScan, setIsLoadingScan] = useState<boolean>(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [imageLoadError, setImageLoadError] = useState<boolean>(false);
  const [gradcamLoadError, setGradcamLoadError] = useState<boolean>(false);

  useEffect(() => {
    setImageLoadError(false);
    setGradcamLoadError(false);
  }, [currentSpecimen.id]);

  useEffect(() => {
    if (!requestedId) {
      setLoadError(null);
      return;
    }
    if (currentSpecimen.id === requestedId) {
      setLoadError(null);
      return;
    }

    let cancelled = false;
    setIsLoadingScan(true);
    setLoadError(null);
    void loadScanById(requestedId).then((res) => {
      if (cancelled) return;
      setIsLoadingScan(false);
      if (!res.scan) {
        setLoadError(res.error || `Saved scan "${requestedId}" was not found.`);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [requestedId, currentSpecimen.id, loadScanById]);

  const displayImage = currentSpecimen.imageUrl || uploadedImage || '/samples/demo-apple-culled.svg';
  const waitingForRequestedScan =
    Boolean(requestedId && currentSpecimen.id !== requestedId) && (isLoadingScan || isLoadingRecords);

  const handleExportReport = () => {
    window.print();
  };

  const handleToggleZoom = () => {
    setIsSyncedZoom(!isSyncedZoom);
    setZoomScale((prev) => (prev === 1.0 ? 1.25 : 1.0));
  };

  const isDefective = currentSpecimen.status === 'culled' || currentSpecimen.status === 'processing';
  const isDemoResult = currentSpecimen.isDemo !== false;
  const probabilities =
    currentSpecimen.classProbabilities && currentSpecimen.classProbabilities.length > 0
      ? currentSpecimen.classProbabilities
      : [
          { label: currentSpecimen.defectType, probability: currentSpecimen.confidence },
          {
            label: 'Alternative Class',
            probability: Number(Math.max(0, 1 - currentSpecimen.confidence).toFixed(3)),
          },
        ];

  if (waitingForRequestedScan) {
    return (
      <Shell>
        <div className="w-full px-space-lg py-space-xl min-h-screen flex items-center justify-center">
          <div className="max-w-md w-full bg-surface-container rounded-xl p-space-lg border border-surface-container-highest/50 flex flex-col items-center gap-space-sm text-center font-mono">
            <span className="material-symbols-outlined text-primary-container text-[28px] animate-spin">progress_activity</span>
            <span className="font-label-md uppercase font-bold text-primary">Loading Scan Results...</span>
            <span className="font-body-sm text-on-surface-variant">Retrieving saved specimen {requestedId} from SQLite.</span>
          </div>
        </div>
      </Shell>
    );
  }

  if (loadError) {
    return (
      <Shell>
        <div className="w-full px-space-lg py-space-xl min-h-screen flex items-center justify-center">
          <div className="max-w-lg w-full bg-surface-container rounded-xl p-space-lg border border-error/40 flex flex-col gap-space-md">
            <div className="flex items-center gap-space-xs text-error font-mono">
              <span className="material-symbols-outlined">error</span>
              <span className="font-label-md uppercase font-bold">Saved Scan Unavailable</span>
            </div>
            <p className="font-body-md text-on-surface-variant">{loadError}</p>
            <div className="flex gap-space-sm font-mono">
              <Link
                href="/analysis-history"
                className="px-space-md py-space-xs bg-primary-container text-on-primary rounded font-label-md font-bold uppercase"
              >
                Back to Scan History
              </Link>
              <Link
                href="/inspect-fruit"
                className="px-space-md py-space-xs bg-surface-container-high text-on-surface rounded font-label-md uppercase"
              >
                New Inspection
              </Link>
            </div>
          </div>
        </div>
      </Shell>
    );
  }

  return (
    <Shell>
      <div className="relative w-full px-space-lg py-space-lg min-h-screen">
        <div className="flex flex-col w-full gap-space-lg pb-space-xl">
          {/* Top Academic Notice Banner */}
          <section className="w-full bg-surface-container-low/95 rounded-lg px-space-md py-space-sm shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-space-sm border border-surface-container-highest/40">
            <div className="flex items-center gap-space-sm flex-wrap font-mono">
              <div className="flex items-center gap-space-xs px-space-xs py-[2px] bg-surface-container-highest rounded text-primary-container">
                <span className="material-symbols-outlined text-[15px] animate-pulse">science</span>
                <span className="font-label-sm text-label-sm uppercase tracking-widest font-semibold">
                  {isDemoResult
                    ? currentSpecimen.analysisProvider === 'demo-seed'
                      ? 'Demo Seed Record'
                      : 'Demo Fallback Result'
                    : 'External Model Result'}
                </span>
              </div>
              <div className="h-3 w-px bg-outline-variant/40 hidden md:block"></div>
              <p className="font-label-sm text-[9.5px] text-on-surface-variant tracking-wider">
                <span className="text-on-surface font-semibold">
                  {isDemoResult
                    ? runtimeStatus?.mode === 'external'
                      ? 'PRELOADED DEMO SAMPLE — UPLOAD A FRUIT IMAGE TO RUN THE PYTORCH MODEL'
                      : 'DEMO FALLBACK — NOT REAL AI ANALYSIS'
                    : 'LIVE PYTORCH MODEL INFERENCE'}
                </span>
                <span className="text-outline-variant mx-1">//</span>
                {currentSpecimen.modelLabel || 'Demo Heuristic'}
                <span className="text-outline-variant mx-1">•</span>
                Latency: {currentSpecimen.latencyMs ?? 14.2}ms
                {currentSpecimen.imageDimensions && (
                  <>
                    <span className="text-outline-variant mx-1">•</span>
                    {currentSpecimen.imageDimensions}
                  </>
                )}
              </p>
            </div>
            <div className="flex items-center gap-space-sm self-end md:self-auto font-mono">
              <span className="font-label-sm text-[9px] text-secondary font-medium tracking-widest">
                {isLoadingScan ? 'RETRIEVING SAVED SCAN...' : `SAVED ID: ${currentSpecimen.id}`}
              </span>
              <span className="inline-block w-2 h-2 rounded-full bg-primary-container shadow-[0_0_8px_rgba(200,241,105,0.7)] animate-ping"></span>
            </div>
          </section>

          {/* Specimen Header Summary Card */}
          <section className="w-full bg-surface-container rounded-xl p-space-lg shadow-md flex flex-col xl:flex-row items-start xl:items-center justify-between gap-space-lg border border-surface-container-highest/50">
            <div className="flex flex-col gap-space-xs max-w-2xl">
              <div className="flex items-center gap-space-sm font-mono">
                <span className="font-label-sm text-label-sm uppercase tracking-widest text-secondary font-semibold">
                  Specimen Profile
                </span>
                <span className="text-outline-variant font-label-sm text-label-sm">
                  {currentSpecimen.specimenId}
                </span>
              </div>
              <h1 className="font-headline-lg text-headline-lg text-primary tracking-tight">
                See what the AI sees.
              </h1>
              <p className="font-body-md text-body-md text-on-surface-variant">
                Explore fruit quality predictions and the visual neural regions used to explain them.
                Taxonomic lineage: <em className="font-headline-sm text-on-surface">{currentSpecimen.scientificName}</em> • {currentSpecimen.cultivar}.
              </p>
            </div>

            {/* Diagnostic Score & Actions Group */}
            <div className="flex flex-wrap lg:flex-nowrap items-center gap-space-md w-full xl:w-auto">
              {/* Defect Pill */}
              <div className="flex flex-col gap-1 bg-surface-container-lowest p-space-sm rounded-lg min-w-[210px] shadow-sm border border-surface-container-highest/40">
                <div className="flex items-center justify-between">
                  <span className="font-label-sm text-[9px] text-on-surface-variant uppercase tracking-wider font-mono">
                    Classification
                  </span>
                  <span className={`w-2 h-2 rounded-full ${isDefective ? "bg-error animate-ping" : "bg-primary-fixed"}`}></span>
                </div>
                <div className={`inline-flex items-center gap-1.5 px-2 py-1 rounded ${
                  isDefective ? "bg-error-container" : "bg-secondary-container"
                }`}>
                  <span className={`material-symbols-outlined text-[16px] ${isDefective ? "text-error" : "text-primary-fixed"}`}>
                    {isDefective ? "warning" : "verified"}
                  </span>
                  <span className={`font-label-md text-[10px] font-semibold uppercase tracking-wider ${
                    isDefective ? "text-on-error-container" : "text-primary-fixed"
                  }`}>
                    {currentSpecimen.grade}
                  </span>
                </div>
                <span className="font-label-sm text-[9px] text-on-surface-variant opacity-75 font-mono">
                  {currentSpecimen.defectType}
                </span>
                {!isDemoResult && (
                  <span className="font-label-sm text-[8.5px] text-secondary font-mono">
                    App-translated from model freshness
                  </span>
                )}
              </div>

              {/* Dial Widget */}
              <div className="flex items-center gap-space-sm bg-surface-container-lowest px-space-md py-space-sm rounded-lg shadow-sm border border-surface-container-highest/40">
                <div className="relative w-14 h-14 flex items-center justify-center">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 48 48">
                    <circle
                      className="text-surface-container-highest stroke-current"
                      cx="24"
                      cy="24"
                      fill="none"
                      r="20"
                      strokeWidth="3.5"
                    />
                    <circle
                      className={`${isDefective ? "text-error" : "text-primary-container"} stroke-current`}
                      cx="24"
                      cy="24"
                      fill="none"
                      r="20"
                      strokeDasharray="125.6"
                      strokeDashoffset={125.6 * (1 - currentSpecimen.confidence)}
                      strokeLinecap="round"
                      strokeWidth="3.5"
                    />
                  </svg>
                  <span className="absolute font-label-md text-label-md font-bold text-primary font-mono">
                    {(currentSpecimen.confidence * 100).toFixed(1)}%
                  </span>
                </div>
                <div className="flex flex-col font-mono">
                  <span className="font-label-sm text-[9px] uppercase tracking-wider text-secondary font-semibold">
                    Confidence
                  </span>
                  <span className="font-label-sm text-[8.5px] text-on-surface-variant">
                    {isDemoResult ? 'Demo Fallback Score' : 'External Model Score'}
                  </span>
                  <span className="font-label-sm text-[8px] text-outline">
                    P(c={isDefective ? "defective" : "healthy"} | x)
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row xl:flex-col gap-space-xs w-full sm:w-auto font-mono">
                <Link
                  href="/inspect-fruit"
                  className="inline-flex items-center justify-center gap-space-xs px-space-md py-space-xs bg-primary-container text-on-primary font-label-md text-label-md uppercase tracking-wider rounded font-bold shadow-md hover:bg-primary-fixed-dim transition-all cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">add_photo_alternate</span>
                  <span>Inspect Another Specimen</span>
                </Link>
                <div className="flex gap-space-xs">
                  <button
                    onClick={handleExportReport}
                    className="flex-1 inline-flex items-center justify-center gap-1 px-space-sm py-space-xs bg-surface-container-high hover:bg-surface-bright text-on-surface font-label-sm text-label-sm rounded uppercase tracking-wider transition-all cursor-pointer border border-surface-container-highest/40"
                  >
                    <span className="material-symbols-outlined text-[14px]">picture_as_pdf</span>
                    <span>Export Report</span>
                  </button>
                  <Link
                    href="/model-and-methodology"
                    className="flex-1 inline-flex items-center justify-center gap-1 px-space-sm py-space-xs bg-surface-container-high hover:bg-surface-bright text-on-surface font-label-sm text-label-sm rounded uppercase tracking-wider transition-all cursor-pointer border border-surface-container-highest/40"
                  >
                    <span className="material-symbols-outlined text-[14px]">menu_book</span>
                    <span>Methodology</span>
                  </Link>
                </div>
              </div>
            </div>
          </section>

          {/* Interactive Controls Toolbar */}
          <section className="w-full bg-surface-container-lowest/80 rounded-lg px-space-md py-space-sm flex flex-wrap items-center justify-between gap-space-md shadow-sm border border-surface-container-highest/40">
            <div className="flex items-center gap-space-md flex-wrap font-mono">
              {/* Alpha slider */}
              <div className="flex items-center gap-space-xs">
                <span className="material-symbols-outlined text-secondary text-[18px]">layers</span>
                <label className="font-label-md text-label-md uppercase tracking-wider text-on-surface" htmlFor="heatmap-alpha">
                  Heatmap Alpha:
                </label>
                <span className="font-label-md text-label-md font-semibold text-primary-container min-w-[36px]">
                  {heatmapAlpha}%
                </span>
              </div>
              <input
                id="heatmap-alpha"
                type="range"
                min="0"
                max="100"
                value={heatmapAlpha}
                onChange={(e) => setHeatmapAlpha(Number(e.target.value))}
                className="w-36 h-1.5 bg-surface-container-highest rounded-lg appearance-none cursor-pointer accent-primary-container"
              />

              <div className="h-4 w-px bg-outline-variant/30 hidden sm:block"></div>

              {/* Toggles */}
              <div className="flex items-center gap-space-xs">
                <button
                  type="button"
                  onClick={handleToggleZoom}
                  className={`px-space-sm py-1 font-label-sm text-label-sm uppercase rounded tracking-wider flex items-center gap-1 transition-all cursor-pointer border ${
                    isSyncedZoom
                      ? "bg-surface-container-high text-primary-container border-primary-container/40"
                      : "bg-surface-container text-on-surface-variant border-transparent"
                  }`}
                >
                  <span className="material-symbols-outlined text-[14px]">{isSyncedZoom ? "sync" : "sync_disabled"}</span>
                  <span>{isSyncedZoom ? `Synchronized Zoom [${zoomScale}x]` : "Independent View"}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsDiffMode(!isDiffMode)}
                  className={`px-space-sm py-1 font-label-sm text-label-sm uppercase rounded tracking-wider flex items-center gap-1 transition-all cursor-pointer border ${
                    isDiffMode
                      ? "bg-primary-container text-on-primary border-transparent font-bold"
                      : "bg-surface-container text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high border-transparent"
                  }`}
                >
                  <span className="material-symbols-outlined text-[14px]">difference</span>
                  <span>Difference Map</span>
                </button>

                <button
                  type="button"
                  onClick={() => setHudReticleVisible(!hudReticleVisible)}
                  className={`px-space-sm py-1 font-label-sm text-label-sm uppercase rounded tracking-wider flex items-center gap-1 transition-all cursor-pointer border ${
                    hudReticleVisible
                      ? "bg-surface-container-high text-on-surface border-surface-container-highest/60"
                      : "bg-surface-container text-on-surface-variant border-transparent"
                  }`}
                >
                  <span className="material-symbols-outlined text-[14px]">crop_free</span>
                  <span>HUD Reticle: {hudReticleVisible ? "ON" : "OFF"}</span>
                </button>
              </div>
            </div>

            {/* Hardware / Image metadata */}
            <div className="flex items-center gap-space-md font-label-sm text-[9.5px] text-on-surface-variant font-mono">
              {isDemoResult ? (
                <>
                  <span>GRID: 1024x1024 CIR</span>
                  <span className="opacity-40">|</span>
                  <span>DEMO TELEMETRY</span>
                </>
              ) : (
                <>
                  <span>INPUT: 224×224 RGB</span>
                  <span className="opacity-40">|</span>
                  <span>DIM: {currentSpecimen.imageDimensions || 'N/A'}</span>
                  <span className="opacity-40">|</span>
                  <span className="text-secondary font-semibold">CLASSIFIER + GRAD-CAM</span>
                </>
              )}
            </div>
          </section>

          {/* Central Dual-Panel Side-by-Side Visualization */}
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-space-lg w-full">
            {/* Panel 1 (Left): Uploaded Image / Sensor Feed */}
            <div className="relative bg-surface-container rounded-xl overflow-hidden shadow-xl flex flex-col border border-surface-container-highest/50">
              {/* HUD Header */}
              <div className="p-space-md bg-surface-container-lowest/90 backdrop-blur-md flex items-center justify-between z-20 border-b border-surface-container-highest/40 font-mono">
                <div className="flex items-center gap-space-sm">
                  <span className="w-2.5 h-2.5 rounded-full bg-secondary shadow-[0_0_8px_rgba(140,214,172,0.6)]"></span>
                  <div>
                    <h2 className="font-headline-sm text-headline-sm text-primary">
                      {isDemoResult ? 'Demo Specimen Image' : 'Uploaded Fruit Image'}
                    </h2>
                    <p className="font-label-sm text-[9px] text-on-surface-variant uppercase tracking-widest">
                      {isDemoResult
                        ? 'DEMO SAMPLE RECORD'
                        : `${currentSpecimen.fileName || currentSpecimen.specimenId} • ${currentSpecimen.imageDimensions || 'RGB'}`}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-space-xs font-label-sm text-[9px] px-space-xs py-0.5 bg-surface-container rounded text-secondary font-bold">
                  <span className="material-symbols-outlined text-[13px]">image</span>
                  <span>{isDemoResult ? 'DEMO' : 'SAVED UPLOAD'}</span>
                </div>
              </div>

              {/* Viewport Frame */}
              <div className="relative w-full aspect-[4/3] bg-surface-container-lowest flex items-center justify-center overflow-hidden group">
                {/* Background Grid Reticle Pattern */}
                <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(216,230,220,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(216,230,220,0.03)_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none z-10"></div>

                {/* Specimen Raw Image */}
                {imageLoadError ? (
                  <div className="flex flex-col items-center gap-2 text-center px-space-md font-mono text-[11px] text-error">
                    <span className="material-symbols-outlined text-[28px]">broken_image</span>
                    <span>Uploaded specimen image could not be loaded ({displayImage}).</span>
                  </div>
                ) : (
                  <img
                    src={displayImage}
                    alt="Uploaded fruit specimen"
                    onError={() => setImageLoadError(true)}
                    className="w-full h-full object-contain p-2 select-none pointer-events-none transform transition-transform duration-300 group-hover:scale-[1.02]"
                    style={{ transform: `scale(${zoomScale})` }}
                  />
                )}

                {/* Optical Blemish Target Callout HUD (Demo only) vs Classifier HUD (External Model) */}
                {hudReticleVisible && isDemoResult && (
                  <div
                    id="hud-reticle-box"
                    className="absolute left-[47%] top-[41%] -translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none transition-opacity duration-300"
                  >
                    {/* Outer Targeting Box */}
                    <div className="relative w-28 h-28 flex items-center justify-center">
                      <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-primary-container"></div>
                      <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-primary-container"></div>
                      <div className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-primary-container"></div>
                      <div className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-primary-container"></div>

                      <div className="w-3.5 h-3.5 rounded-full bg-primary-container/20 flex items-center justify-center animate-pulse">
                        <div className="w-1.5 h-1.5 rounded-full bg-primary-container"></div>
                      </div>

                      <div className="absolute top-1/2 -left-2 right-auto w-2 h-px bg-primary-container"></div>
                      <div className="absolute top-1/2 -right-2 left-auto w-2 h-px bg-primary-container"></div>
                      <div className="absolute left-1/2 -top-2 bottom-auto h-2 w-px bg-primary-container"></div>
                      <div className="absolute left-1/2 -bottom-2 top-auto h-2 w-px bg-primary-container"></div>
                    </div>

                    {/* Diagonal Vector Lead Line */}
                    <svg className="absolute -top-16 -right-24 w-28 h-18 pointer-events-none overflow-visible">
                      <line stroke="#c8f169" strokeDasharray="2,2" strokeWidth="1.2" x1="0" x2="48" y1="64" y2="12" />
                      <circle cx="48" cy="12" r="2.5" fill="#c8f169" />
                    </svg>

                    {/* Floating Telemetry Callout Badge */}
                    <div className="absolute -top-24 left-14 bg-surface-container-lowest/95 backdrop-blur-md p-space-xs rounded-lg shadow-xl min-w-[240px] pointer-events-auto border border-outline-variant/30 font-mono">
                      <div className="flex items-center justify-between mb-0.5">
                        <span className="font-label-sm text-[9.5px] uppercase font-bold text-primary-container tracking-wider">
                          DEFECT ANOMALY #01
                        </span>
                        <span className="font-label-sm text-[9px] text-secondary">X:472 Y:418</span>
                      </div>
                      <p className="font-label-sm text-[9px] text-on-surface leading-tight font-medium font-sans">
                        Sub-cuticular depression and oxidation pit
                      </p>
                      <div className="mt-1 flex items-center justify-between font-label-sm text-[8.5px] text-on-surface-variant">
                        <span>Diameter: 2.40 mm</span>
                        <span>IoU: 0.941</span>
                      </div>
                    </div>
                  </div>
                )}

                {hudReticleVisible && !isDemoResult && (
                  <div className="absolute top-3 left-3 z-20 bg-surface-container-lowest/90 backdrop-blur-md p-space-xs rounded-lg shadow-lg border border-outline-variant/30 font-mono max-w-[260px]">
                    <div className="flex items-center justify-between gap-3 mb-0.5">
                      <span className="font-label-sm text-[9.5px] uppercase font-bold text-primary-container tracking-wider">
                        {currentSpecimen.predictedClass || currentSpecimen.cultivar}
                      </span>
                      <span className="font-label-sm text-[9px] text-secondary">
                        {(currentSpecimen.confidence * 100).toFixed(1)}%
                      </span>
                    </div>
                    <p className="font-label-sm text-[8.5px] text-on-surface-variant">
                      Whole-image classifier • Segmentation N/A
                    </p>
                  </div>
                )}

                {/* Viewport Calibration Marks */}
                {isDemoResult && (
                  <>
                    <div className="absolute bottom-2 left-3 z-10 font-label-sm text-[9px] text-on-surface-variant/80 flex items-center gap-2 font-mono">
                      <span>DEMO SAMPLE VIEW</span>
                    </div>
                  </>
                )}
              </div>

              {/* Panel Footer Diagnostics */}
              <div className="p-space-sm bg-surface-container-low flex items-center justify-between font-label-sm text-[9.5px] font-mono border-t border-surface-container-highest/40">
                <div className="flex items-center gap-space-sm text-on-surface-variant">
                  {isDemoResult ? (
                    <span>SOURCE: DEMO RECORD</span>
                  ) : (
                    <>
                      <span>FILE: {currentSpecimen.fileName || 'uploaded'}</span>
                      <span>DIM: {currentSpecimen.imageDimensions || 'N/A'}</span>
                    </>
                  )}
                </div>
                <div className="text-secondary font-semibold">
                  {isDemoResult ? 'MODE: DEMO' : `PROVIDER: ${currentSpecimen.analysisProvider || 'external-http-model'}`}
                </div>
              </div>
            </div>

            {/* Panel 2 (Right): Grad-CAM Model Attention */}
            <div className="relative bg-surface-container rounded-xl overflow-hidden shadow-xl flex flex-col border border-surface-container-highest/50">
              {/* HUD Header */}
              <div className="p-space-md bg-surface-container-lowest/90 backdrop-blur-md flex items-center justify-between z-20 border-b border-surface-container-highest/40 font-mono">
                <div className="flex items-center gap-space-sm">
                  <span className="w-2.5 h-2.5 rounded-full bg-primary-container shadow-[0_0_8px_rgba(200,241,105,0.7)] animate-ping"></span>
                  <div>
                    <h2 className="font-headline-sm text-headline-sm text-primary">Grad-CAM Model Attention</h2>
                    <p className="font-label-sm text-[9px] text-on-surface-variant uppercase tracking-widest">
                      {isDemoResult
                        ? `LAYER: ${currentSpecimen.layerHook} • DEMO OVERLAY`
                        : `LAYER: ${currentSpecimen.layerHook} • ATTENTION EXPLANATION (NOT A DEFECT MASK)`}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-space-xs font-label-sm text-[9px] px-space-xs py-0.5 bg-surface-container rounded text-primary-container font-bold">
                  <span className="material-symbols-outlined text-[13px]">visibility</span>
                  <span>{isDemoResult ? 'DEMO XAI' : 'GRAD-CAM'}</span>
                </div>
              </div>

              {/* Viewport Frame with Gradient Heatmap Overlay */}
              <div className="relative w-full aspect-[4/3] bg-surface-container-lowest flex items-center justify-center overflow-hidden group">
                {/* Base Specimen Image */}
                {!imageLoadError && (
                  <img
                    src={displayImage}
                    alt="Specimen Under Explainable AI Analysis"
                    className="w-full h-full object-contain p-2 select-none pointer-events-none transform transition-transform duration-300 group-hover:scale-[1.02]"
                    style={{ transform: `scale(${zoomScale})` }}
                  />
                )}

                {!isDemoResult && currentSpecimen.gradcamUrl && !gradcamLoadError ? (
                  <img
                    id="gradcam-heatmap-layer"
                    src={currentSpecimen.gradcamUrl}
                    alt="Live Grad-CAM Model Attention Overlay"
                    onError={() => setGradcamLoadError(true)}
                    className={`absolute inset-0 w-full h-full object-contain p-2 bg-surface-container-lowest/90 select-none pointer-events-none transition-all duration-200 ${
                      isDiffMode ? 'mix-blend-difference' : ''
                    }`}
                    style={{ opacity: heatmapAlpha / 100, transform: `scale(${zoomScale})` }}
                  />
                ) : !isDemoResult ? (
                  <div className="absolute inset-0 flex items-center justify-center bg-surface-container-lowest/75 px-space-md text-center">
                    <span className="font-mono text-[11px] text-on-surface-variant">
                      {gradcamLoadError
                        ? `Grad-CAM image failed to load (${currentSpecimen.gradcamUrl}).`
                        : 'Grad-CAM overlay image was not returned for this scan.'}
                    </span>
                  </div>
                ) : (
                  <>
                    {/* Grad-CAM Jet/Spectral Heatmap Synthesis Layer (Demo Fallback Only) */}
                    <div
                      id="gradcam-heatmap-layer"
                      className={`absolute inset-0 pointer-events-none transition-all duration-200 ${
                        isDiffMode ? "mix-blend-difference" : "mix-blend-screen"
                      }`}
                      style={{ opacity: heatmapAlpha / 100 }}
                    >
                      {/* Primary Concentrated Activation Peak over the defect */}
                      <div className="absolute inset-0 bg-[radial-gradient(ellipse_240px_200px_at_48%_44%,rgba(255,0,0,0.92)_0%,rgba(255,80,0,0.88)_18%,rgba(255,190,0,0.80)_36%,rgba(0,230,120,0.50)_55%,rgba(0,100,255,0.25)_72%,transparent_85%)]"></div>

                      {/* Secondary Minor Activation over calyx basin */}
                      <div className="absolute inset-0 bg-[radial-gradient(circle_90px_at_60%_72%,rgba(255,160,0,0.45)_0%,rgba(0,210,180,0.25)_45%,transparent_80%)]"></div>

                      {/* Synthetic Scanline Texture Overlay */}
                      <div className="absolute inset-0 bg-[linear-gradient(rgba(18,61,43,0)_50%,rgba(200,241,105,0.06)_50%)] bg-[size:100%_4px] opacity-40"></div>
                    </div>

                    {/* Laser Scan Interleaved Plane Line */}
                    <div className="absolute left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary-container to-transparent top-1/3 animate-pulse opacity-70 pointer-events-none"></div>

                    {/* Saliency Peak Reticle Target */}
                    {hudReticleVisible && currentSpecimen.saliencyPeak != null && (
                      <div className="absolute left-[48%] top-[44%] -translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none font-mono">
                        <div
                          className="w-16 h-16 rounded-full border border-dashed border-primary-container/80 flex items-center justify-center animate-spin"
                          style={{ animationDuration: '20s' }}
                        >
                          <div className="w-1.5 h-1.5 rounded-full bg-error shadow-[0_0_6px_#ff5c5c]"></div>
                        </div>
                        <div className="absolute -top-7 left-1/2 -translate-x-1/2 bg-surface-container-lowest/90 px-1.5 py-0.5 rounded font-label-sm text-[9px] text-primary-container whitespace-nowrap border border-outline-variant/30">
                          PEAK: α={currentSpecimen.saliencyPeak}
                        </div>
                      </div>
                    )}
                  </>
                )}

                {/* Floating Colormap Gradient Legend Overlay */}
                <div className="absolute bottom-3 left-3 right-3 bg-surface-container-lowest/90 backdrop-blur-md px-space-md py-space-xs rounded-lg flex flex-col gap-1 z-20 border border-outline-variant/30 font-mono">
                  <div className="flex items-center justify-between font-label-sm text-[9.5px]">
                    <span className="text-on-surface-variant uppercase tracking-wider">
                      Activation Energy (Saliency Gradient)
                    </span>
                    <span className="text-primary font-bold">
                      {currentSpecimen.saliencyPeak != null
                        ? `L^c_max = ${currentSpecimen.saliencyPeak}`
                        : `Hook: ${currentSpecimen.layerHook}`}
                    </span>
                  </div>
                  {/* Spectrum Bar */}
                  <div className="w-full h-2 rounded-full bg-gradient-to-r from-blue-600 via-teal-400 via-yellow-400 to-red-600 shadow-inner"></div>
                  <div className="flex items-center justify-between font-label-sm text-[8.5px] text-on-surface-variant">
                    <span>0.00 [Suppressed]</span>
                    <span>0.25</span>
                    <span>0.50 [Baseline]</span>
                    <span>0.75</span>
                    <span className="text-primary-container font-semibold">1.00 [Max Attribution]</span>
                  </div>
                </div>
              </div>

              {/* Panel Footer Diagnostics */}
              <div className="p-space-sm bg-surface-container-low flex items-center justify-between font-label-sm text-[9.5px] font-mono border-t border-surface-container-highest/40">
                <div className="flex items-center gap-space-sm text-on-surface-variant">
                  <span>FEATURE_MAP: 7×7×2048</span>
                  <span>GRADIENT: BACKPROP_RELU</span>
                </div>
                <div className="text-primary-container font-semibold">MODEL ATTENTION (NOT A MASK)</div>
              </div>
            </div>
          </section>

          {/* Bottom Analytical Breakdown: 3 Columns */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-space-lg w-full">
            {/* Col 1: Decision Attribution Vector */}
            <div className="bg-surface-container rounded-xl p-space-md shadow-md flex flex-col justify-between border border-surface-container-highest/40">
              <div className="flex flex-col gap-space-xs">
                <div className="flex items-center justify-between font-mono">
                  <span className="font-label-sm text-label-sm uppercase tracking-widest text-secondary font-semibold">
                    01 // Formulation
                  </span>
                  <span className="material-symbols-outlined text-secondary text-[16px]">calculate</span>
                </div>
                <h3 className="font-headline-sm text-headline-sm text-primary">Decision Attribution Vector</h3>
                <p className="font-body-md text-body-md text-on-surface-variant">
                  Class activation relies on neuron importance weights <span className="text-primary-container font-mono">α_k^c</span> pooled over feature activations in the final convolutional block.
                </p>

                {/* Equation Card */}
                <div className="my-space-xs p-space-sm bg-surface-container-lowest rounded-lg font-mono text-center flex flex-col gap-1 shadow-inner border border-outline-variant/30">
                  <div className="font-label-md text-label-md text-primary-container font-bold tracking-wide">
                    L_Grad-CAM^c = ReLU( ∑_k α_k^c · A^k )
                  </div>
                  <span className="font-label-sm text-[9px] text-on-surface-variant opacity-80">
                    where α_k^c = (1/Z) ∑_i ∑_j (∂y^c / ∂A_{"{i,j}"}^k)
                  </span>
                </div>

                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  {isDemoResult
                    ? 'Positive gradients highlight the visual sub-surface necrosis near the detected focus region in demo mode.'
                    : `Positive gradients in ${currentSpecimen.layerHook} highlight spatial image regions supporting the predicted class. This model performs image-level classification + Grad-CAM; pixel segmentation masks and lesion area measurements are not computed.`}
                </p>
              </div>

              <div className="pt-space-sm mt-space-sm bg-surface-container-low p-space-xs rounded flex items-center justify-between font-label-sm text-label-sm font-mono">
                <span className="text-on-surface-variant">Backprop Graph:</span>
                <span className="text-secondary font-semibold">
                  {isDemoResult ? 'Demo Reference' : 'FruitAttentionCNN (ResNet-50 + CBAM)'}
                </span>
              </div>
            </div>

            {/* Col 2: Activation Energy Distribution */}
            <div className="bg-surface-container rounded-xl p-space-md shadow-md flex flex-col justify-between border border-surface-container-highest/40">
              <div className="flex flex-col gap-space-xs">
                <div className="flex items-center justify-between font-mono">
                  <span className="font-label-sm text-label-sm uppercase tracking-widest text-secondary font-semibold">
                    02 // Class Probabilities
                  </span>
                  <span className="material-symbols-outlined text-secondary text-[16px]">bar_chart</span>
                </div>
                <h3 className="font-headline-sm text-headline-sm text-primary">Activation Energy Distribution</h3>
                <p className="font-body-md text-body-md text-on-surface-variant">
                  Softmax inference distribution across inspected botanical classification logits:
                </p>

                {/* Metric Bars */}
                <div className="flex flex-col gap-space-sm mt-space-xs font-mono">
                  {probabilities.map((entry, idx) => {
                    const pct = Math.min(100, Math.max(0, entry.probability * 100));
                    const barColor =
                      idx === 0
                        ? isDefective
                          ? 'bg-error'
                          : 'bg-primary-container'
                        : idx === 1
                          ? 'bg-secondary'
                          : 'bg-primary-container/60';
                    const textColor =
                      idx === 0
                        ? isDefective
                          ? 'text-error font-bold'
                          : 'text-primary-container font-bold'
                        : 'text-on-surface';
                    return (
                      <div key={entry.label} className="flex flex-col gap-1">
                        <div className="flex items-center justify-between font-label-sm text-label-sm">
                          <span className="text-on-surface font-semibold font-sans">{entry.label}</span>
                          <span className={textColor}>{pct.toFixed(1)}%</span>
                        </div>
                        <div className="w-full h-2 bg-surface-container-highest rounded-full overflow-hidden">
                          <div
                            className={`h-full ${barColor} rounded-full transition-all duration-500`}
                            style={{ width: `${pct.toFixed(1)}%` }}
                          ></div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="pt-space-sm mt-space-sm bg-surface-container-low p-space-xs rounded flex items-center justify-between font-label-sm text-label-sm font-mono">
                <span className="text-on-surface-variant">Analysis Source:</span>
                <span className="text-primary font-bold">
                  {isDemoResult ? 'Demo Fallback (Not AI)' : currentSpecimen.analysisProvider}
                </span>
              </div>
            </div>

            {/* Col 3: Agronomic Protocol Check */}
            <div className="bg-surface-container rounded-xl p-space-md shadow-md flex flex-col justify-between border border-surface-container-highest/40">
              <div className="flex flex-col gap-space-xs">
                <div className="flex items-center justify-between font-mono">
                  <span className="font-label-sm text-label-sm uppercase tracking-widest text-secondary font-semibold">
                    03 // Regulatory Routing
                  </span>
                  <span className="material-symbols-outlined text-secondary text-[16px]">verified</span>
                </div>
                <h3 className="font-headline-sm text-headline-sm text-primary">Agronomic Protocol Check</h3>
                <p className="font-body-md text-body-md text-on-surface-variant">
                  {currentSpecimen.notes || 'Conformance audit for fresh produce commercial grading.'}
                </p>

                {/* Compliance List */}
                <div className="flex flex-col gap-space-xs my-space-xs">
                  <div className="p-space-xs bg-surface-container-lowest rounded flex items-start gap-space-xs border border-surface-container-highest/30">
                    <span className={`material-symbols-outlined text-[16px] mt-0.5 ${isDefective ? 'text-error' : 'text-primary-fixed'}`}>
                      {isDefective ? 'cancel' : 'check_circle'}
                    </span>
                    <div className="flex flex-col">
                      <span className="font-label-sm text-[9.5px] text-on-surface font-bold font-mono">
                        {isDefective ? 'Freshness Flagged (Rotten)' : 'Freshness Pass (Fresh)'}
                      </span>
                      <span className="font-body-sm text-[11px] text-on-surface-variant">
                        {isDemoResult
                          ? isDefective
                            ? `Detected ${currentSpecimen.defectType} (${currentSpecimen.areaMm2 ?? 0} mm² estimated).`
                            : 'No disqualifying surface defects detected within inspection threshold.'
                          : `${currentSpecimen.defectType}. Status/grade is an app-level translation of Fresh/Rotten classification, not a formal USDA commercial grade.`}
                      </span>
                    </div>
                  </div>

                  <div className="p-space-xs bg-surface-container-lowest rounded flex items-start gap-space-xs border border-surface-container-highest/30">
                    <span className="material-symbols-outlined text-primary-container text-[16px] mt-0.5">swap_horiz</span>
                    <div className="flex flex-col">
                      <span className="font-label-sm text-[9.5px] text-primary font-bold font-mono">
                        {isDemoResult ? 'Recommended Destination' : 'App-Translated Routing'}
                      </span>
                      <span className="font-body-sm text-[11px] text-secondary font-semibold uppercase">
                        {currentSpecimen.status === 'passed'
                          ? 'Primary Fresh Export Grade A'
                          : currentSpecimen.status === 'processing'
                            ? 'Industrial Processing (Juice / Pectin)'
                            : 'Cull / Quarantine Triage'}
                      </span>
                    </div>
                  </div>
                </div>

                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  {isDemoResult ? (
                    <>
                      Centroid: <span className="font-mono text-primary">{currentSpecimen.centroid || 'N/A'}</span> • Recorded {currentSpecimen.timestamp}
                    </>
                  ) : (
                    <>
                      Segmentation / Area: <span className="font-mono text-primary">Not computed (classifier only)</span> • Recorded {currentSpecimen.timestamp}
                    </>
                  )}
                </p>
              </div>

              <div className="pt-space-sm mt-space-sm bg-surface-container-low p-space-xs rounded flex items-center justify-between font-label-sm text-label-sm font-mono">
                <span className="text-on-surface-variant">Route Status:</span>
                <span className={`font-semibold ${isDefective ? "text-error" : "text-primary-fixed"}`}>
                  {isDefective ? "REJECT_REPACK" : "APPROVE_EXPORT"}
                </span>
              </div>
            </div>
          </section>
        </div>
      </div>
    </Shell>
  );
}

export default function AnalysisResultsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-on-surface">Loading analysis results...</div>}>
      <AnalysisResultsContent />
    </Suspense>
  );
}
