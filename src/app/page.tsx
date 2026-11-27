"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Shell } from '@/components/Shell';
import { useInspection } from '@/context/InspectionContext';

export default function DashboardPage() {
  const router = useRouter();
  const { records, setCurrentSpecimen, runtimeStatus } = useInspection();
  const isExternalConnected =
    runtimeStatus?.mode === 'external' &&
    runtimeStatus?.externalServiceReachable === true &&
    runtimeStatus?.weightsLoaded !== false;
  const isExternalOffline =
    runtimeStatus?.mode === 'external' && runtimeStatus?.externalServiceReachable === false;
  const [laserPos, setLaserPos] = useState(25);
  const [laserDir, setLaserDir] = useState(1);

  // Animated laser scan effect on hero image
  useEffect(() => {
    const interval = setInterval(() => {
      setLaserPos((prev) => {
        const next = prev + 0.8 * laserDir;
        if (next >= 85) setLaserDir(-1);
        if (next <= 15) setLaserDir(1);
        return next;
      });
    }, 40);
    return () => clearInterval(interval);
  }, [laserDir]);

  const handleExportCSV = () => {
    const headers = "SpecimenID,Cultivar,ScientificName,Grade,Status,DefectType,Confidence,Timestamp,IoU\n";
    const rows = records
      .map(
        (r) =>
          `"${r.specimenId}","${r.cultivar}","${r.scientificName}","${r.grade}","${r.status}","${r.defectType}",${(r.confidence * 100).toFixed(1)}%,"${r.timestamp}",${r.iou}`
      )
      .join("\n");
    const blob = new Blob([headers + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `fruitsight_telemetry_export_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSelectRecord = (record: typeof records[0]) => {
    setCurrentSpecimen(record);
    router.push(`/analysis-results?id=${encodeURIComponent(record.id)}`);
  };

  const totalScans = records.length;
  const healthyScans = records.filter((r) => r.status === 'passed').length;
  const defectiveScans = records.filter((r) => r.status === 'culled' || r.status === 'processing').length;
  const healthyPct = totalScans > 0 ? ((healthyScans / totalScans) * 100).toFixed(1) : '0.0';
  const defectivePct = totalScans > 0 ? ((defectiveScans / totalScans) * 100).toFixed(1) : '0.0';

  return (
    <Shell>
      <div className="flex flex-col w-full">
        <div className="relative w-full overflow-hidden bg-gradient-to-b from-surface-container-lowest via-surface to-surface-dim px-margin lg:px-gutter-lg pb-space-xl">
          {/* Academic Telemetry Ambient Top Indicator */}
          <div className="flex flex-wrap items-center justify-between gap-space-sm pt-space-md pb-space-md border-b-0">
            <div className="flex items-center gap-space-sm">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-secondary-container/40 text-primary-fixed font-label-sm text-label-sm shadow-xs">
                <span className="w-1.5 h-1.5 rounded-full bg-primary-fixed animate-ping"></span>
                LAB TELEMETRY FEED // RUN_SESSION: #CSE-2025-V1
              </span>
              <span className="font-label-sm text-[9.5px] text-on-surface-variant hidden sm:inline-block font-mono">
                CALIBRATION PROTOCOL: ISO-20701 SPECTRAL REFLECTANCE
              </span>
            </div>
            <div className="flex items-center gap-space-md text-on-surface-variant font-label-sm text-label-sm font-mono">
              <span>FPS: <strong className="text-primary-fixed">59.84</strong></span>
              <span>LATENCY: <strong className="text-secondary">16.4ms</strong></span>
              <span>ENGINE: <strong className="text-on-surface">RESNET-50+CBAM</strong></span>
            </div>
          </div>

          {/* Hero Cinematic Section */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-space-lg items-center py-space-lg lg:py-space-xl">
            {/* Left Column: Editorial Statement & Actions */}
            <div className="xl:col-span-6 flex flex-col gap-space-md z-10">
              <div className="inline-flex items-center gap-2 self-start px-2 py-0.5 rounded bg-surface-container-high text-primary-fixed font-label-md text-label-md">
                <span className="material-symbols-outlined text-[14px]">macro_auto</span>
                <span>OPTICAL BIO-SURFACE MORPHOLOGY</span>
              </div>
              <h1 className="font-headline-xl text-headline-xl text-primary font-normal leading-[1.08] tracking-tight">
                Intelligence at the <span className="italic text-primary-fixed font-headline-xl">surface.</span>
              </h1>
              <p className="font-body-lg text-body-lg text-on-surface-variant max-w-xl">
                Discover a smarter way to inspect fruit quality with attention-based computer vision and explainable AI. Real-time phenotyping, deep surface lesion triage, and sub-millimeter lenticel diagnostics.
              </p>

              {/* CTA Cluster */}
              <div className="flex flex-wrap items-center gap-space-md pt-space-sm">
                <Link
                  href="/inspect-fruit"
                  className="group relative inline-flex items-center gap-3 px-6 py-3.5 bg-primary-fixed text-on-primary-fixed font-label-lg text-label-lg uppercase tracking-wider rounded transition-all duration-300 hover:shadow-[0_0_24px_rgba(200,241,105,0.45)] hover:scale-[1.01]"
                >
                  <span className="font-bold">Inspect a Fruit</span>
                  <span className="material-symbols-outlined text-[18px] transition-transform duration-300 group-hover:translate-x-1.5">
                    arrow_forward
                  </span>
                </Link>
                <Link
                  href="/model-and-methodology"
                  className="inline-flex items-center gap-2 px-5 py-3.5 bg-surface-container-high text-on-surface font-label-lg text-label-lg uppercase tracking-wider rounded transition-all duration-200 hover:bg-surface-variant hover:text-primary-fixed"
                >
                  <span className="material-symbols-outlined text-[18px] text-secondary">tune</span>
                  <span>Explore Technical Pipeline</span>
                </Link>
              </div>

              {/* Academic Prototype Notice Pill */}
              <div className="flex items-center gap-3 p-space-sm mt-space-xs rounded bg-surface-container-lowest/80 backdrop-blur max-w-lg shadow-sm border border-surface-container-highest/40">
                <span className="material-symbols-outlined text-primary-fixed-dim text-[20px] shrink-0">
                  info
                </span>
                <p className="font-body-sm text-body-sm text-on-surface-variant leading-snug">
                  All grading telemetry reflects synthetic academic baseline benchmarks for university laboratory review. Dual-branch attention maps are rendered real-time.
                </p>
              </div>
            </div>

            {/* Right Column: Cinematic Macro Viewport with HUD */}
            <div className="xl:col-span-6 relative w-full flex items-center justify-center">
              {/* Structural Glow Backdrop */}
              <div className="absolute -inset-4 bg-gradient-to-tr from-secondary-container/20 via-primary-fixed/10 to-transparent blur-2xl rounded-xl pointer-events-none"></div>

              <div className="relative w-full aspect-[4/3] rounded-lg overflow-hidden bg-surface-container-lowest shadow-2xl flex items-center justify-center border border-surface-container-highest/60 group">
                {/* Image Payload */}
                <img
                  src="/samples/demo-apple-culled.svg"
                  alt="Malus Domestica macro optical specimen"
                  className="w-full h-full object-cover object-center filter contrast-105 saturate-110 transition-transform duration-700 group-hover:scale-105"
                />

                {/* Dark Optical Vignette */}
                <div className="absolute inset-0 bg-gradient-to-t from-surface-container-lowest/90 via-transparent to-surface-container-lowest/40 pointer-events-none"></div>

                {/* Dynamic Scan Laser Animation */}
                <div
                  className="absolute inset-x-0 h-[3px] bg-gradient-to-r from-transparent via-primary-fixed to-transparent opacity-90 shadow-[0_0_15px_#c8f169] pointer-events-none transition-all duration-75"
                  style={{ top: `${laserPos}%` }}
                ></div>

                {/* HUD Top Header */}
                <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
                  <div className="flex items-center gap-2 px-2.5 py-1 rounded bg-surface-container-lowest/80 backdrop-blur font-label-sm text-label-sm text-primary-fixed">
                    <span className="w-2 h-2 rounded-full bg-primary-fixed animate-ping"></span>
                    STREAM: ACTIVE RGB SENSOR [CAM_01]
                  </div>
                  <div className="px-2 py-1 rounded bg-surface-container-lowest/80 backdrop-blur font-label-sm text-[9.5px] text-on-surface-variant font-mono">
                    FOV 42.4° • EXP 1/250s • 3840×2160 • ILLUMINANT D65
                  </div>
                </div>

                {/* HUD Centering Reticle (Subtle Crosshairs) */}
                <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                  <div className="w-32 h-32 rounded-full border border-dashed border-primary-fixed/30 relative flex items-center justify-center">
                    <div className="absolute top-1/2 left-0 right-0 h-[1px] bg-primary-fixed/40"></div>
                    <div className="absolute left-1/2 top-0 bottom-0 w-[1px] bg-primary-fixed/40"></div>
                    <div className="w-2 h-2 rounded-full border border-primary-fixed"></div>
                  </div>
                </div>

                {/* Lesion Target Annotation Bracket (Pinned on Lenticel/Surface flaw) */}
                <div className="absolute top-[37%] left-[45%] w-24 h-24 pointer-events-none">
                  {/* Bracket Corners */}
                  <div className="absolute -top-1 -left-1 w-3.5 h-3.5 border-t-2 border-l-2 border-primary-fixed"></div>
                  <div className="absolute -top-1 -right-1 w-3.5 h-3.5 border-t-2 border-r-2 border-primary-fixed"></div>
                  <div className="absolute -bottom-1 -left-1 w-3.5 h-3.5 border-b-2 border-l-2 border-primary-fixed"></div>
                  <div className="absolute -bottom-1 -right-1 w-3.5 h-3.5 border-b-2 border-r-2 border-primary-fixed"></div>

                  {/* Diagonal Leader Line & Callout Badge */}
                  <div className="absolute -right-32 -top-8 flex flex-col gap-0.5 p-2 rounded bg-surface-container-lowest/90 backdrop-blur shadow-xl min-w-[170px] border border-outline-variant/30 pointer-events-auto">
                    <div className="flex items-center justify-between font-label-sm text-label-sm">
                      <span className="text-error font-bold font-mono">DEF_01: LENTICEL BLOTCH</span>
                      <span className="text-primary-fixed font-bold font-mono">94.2%</span>
                    </div>
                    <span className="font-label-sm text-[9px] text-on-surface-variant font-mono">
                      AREA: 4.82 mm² • BIO-CULLED
                    </span>
                    <div className="w-full bg-surface-container h-1 rounded-full overflow-hidden mt-1">
                      <div className="bg-primary-fixed h-full w-[94.2%]"></div>
                    </div>
                  </div>
                </div>

                {/* HUD Bottom Coordinates & Sensor Status */}
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between pointer-events-none font-mono">
                  <div className="px-2.5 py-1 rounded bg-surface-container-lowest/85 backdrop-blur font-label-sm text-[9.5px] text-on-surface">
                    <span className="text-on-surface-variant">LOC:</span> X: 472.4px • Y: 418.1px • Z: 18.2mm
                  </div>
                  <div className="px-2.5 py-1 rounded bg-surface-container-lowest/85 backdrop-blur font-label-sm text-[9.5px] text-primary-fixed">
                    SPECIMEN: MALUS DOMESTICA (GALA)
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Academic Review Banner */}
          <div className="w-full my-space-md p-space-md rounded-lg bg-surface-container-high/90 backdrop-blur flex flex-col md:flex-row md:items-center justify-between gap-space-md shadow-lg border border-surface-container-highest/60">
            <div className="flex items-start md:items-center gap-space-sm">
              <span className="material-symbols-outlined text-primary-fixed text-[24px] shrink-0 mt-0.5 md:mt-0">
                school
              </span>
              <div className="flex flex-col">
                <span className="font-label-lg text-label-lg text-primary uppercase font-bold">
                  CSE AI/ML Thesis Showcase & Faculty Evaluation Mode
                </span>
                <span className="font-body-sm text-body-sm text-on-surface-variant">
                  This instance runs on pre-collected agronomic data bundles with simulated inference for real-time visualization of convolutional attention maps.
                </span>
              </div>
            </div>
            <div className="flex items-center gap-space-sm shrink-0">
              <span className="px-3 py-1 rounded bg-surface-container text-primary-fixed font-label-sm text-label-sm uppercase tracking-widest font-mono font-semibold">
                SYNTHETIC BENCHMARK
              </span>
            </div>
          </div>

          {/* 4-Tile Inspection Statistics Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-md my-space-lg">
            {/* Metric 1: Total Inspected */}
            <div className="flex flex-col justify-between p-space-lg rounded-lg bg-surface-container shadow-md transition-all hover:bg-surface-container-high border border-surface-container-highest/40">
              <div className="flex items-center justify-between">
                <span className="font-label-md text-label-md text-on-surface-variant uppercase font-semibold">
                  01 // TOTAL SPECIMENS
                </span>
                <span className="material-symbols-outlined text-secondary text-[20px]">inventory_2</span>
              </div>
              <div className="my-space-md">
                <div className="font-headline-lg text-headline-lg text-primary font-normal leading-none">
                  {totalScans}
                </div>
                <p className="font-label-sm text-label-sm text-primary-fixed mt-1 font-mono">
                  LOCAL SQLITE ARCHIVE
                </p>
              </div>
              <div className="flex items-center justify-between text-on-surface-variant font-body-sm text-body-sm pt-2 border-t border-surface-container-highest/30">
                <span>Batch throughput</span>
                <span className="text-on-surface font-label-sm text-label-sm font-mono">4.2 units/sec</span>
              </div>
            </div>

            {/* Metric 2: Healthy Grade A */}
            <div className="flex flex-col justify-between p-space-lg rounded-lg bg-surface-container shadow-md transition-all hover:bg-surface-container-high border border-surface-container-highest/40">
              <div className="flex items-center justify-between">
                <span className="font-label-md text-label-md text-on-surface-variant uppercase font-semibold">
                  02 // HEALTHY GRADE A
                </span>
                <span className="material-symbols-outlined text-primary-fixed text-[20px]">verified</span>
              </div>
              <div className="my-space-md">
                <div className="font-headline-lg text-headline-lg text-primary font-normal leading-none">
                  {healthyScans}
                </div>
                <p className="font-label-sm text-label-sm text-secondary mt-1 font-mono">
                  {healthyPct}% COMMERCIAL EXPORT
                </p>
              </div>
              <div className="w-full bg-surface-container-lowest h-1.5 rounded-full overflow-hidden">
                <div className="bg-primary-fixed h-full transition-all" style={{ width: `${healthyPct}%` }}></div>
              </div>
            </div>

            {/* Metric 3: Defect Detections */}
            <div className="flex flex-col justify-between p-space-lg rounded-lg bg-surface-container shadow-md transition-all hover:bg-surface-container-high border border-surface-container-highest/40">
              <div className="flex items-center justify-between">
                <span className="font-label-md text-label-md text-on-surface-variant uppercase font-semibold">
                  03 // DEFECT DETECTIONS
                </span>
                <span className="material-symbols-outlined text-error text-[20px]">warning</span>
              </div>
              <div className="my-space-md">
                <div className="font-headline-lg text-headline-lg text-error font-normal leading-none">
                  {defectiveScans}
                </div>
                <p className="font-label-sm text-label-sm text-on-error-container mt-1 font-mono">
                  {defectivePct}% CULLED / SUB-STANDARD
                </p>
              </div>
              <div className="w-full bg-surface-container-lowest h-1.5 rounded-full overflow-hidden">
                <div className="bg-error h-full transition-all" style={{ width: `${defectivePct}%` }}></div>
              </div>
            </div>

            {/* Metric 4: Model State */}
            <div className="flex flex-col justify-between p-space-lg rounded-lg bg-surface-container shadow-md transition-all hover:bg-surface-container-high border border-surface-container-highest/40">
              <div className="flex items-center justify-between">
                <span className="font-label-md text-label-md text-on-surface-variant uppercase font-semibold">
                  04 // NEURAL STATE
                </span>
                <span className="material-symbols-outlined text-primary-fixed text-[20px]">psychology</span>
              </div>
              <div className="my-space-md">
                <div className="font-headline-md text-headline-md text-primary-fixed font-normal leading-tight">
                  {isExternalConnected
                    ? 'MODEL CONNECTED'
                    : isExternalOffline
                      ? 'SERVICE OFFLINE'
                      : 'DEMO FALLBACK'}
                </div>
                <p className="font-label-sm text-label-sm text-on-surface-variant mt-1 font-mono">
                  {isExternalConnected
                    ? '16-CLASS FRESH / ROTTEN'
                    : isExternalOffline
                      ? 'START FASTAPI ON 127.0.0.1:8000'
                      : 'NO EXTERNAL ENDPOINT'}
                </p>
              </div>
              <div className="flex items-center justify-between text-on-surface-variant font-label-sm text-label-sm pt-2 border-t border-surface-container-highest/30 font-mono">
                <span>PROVIDER</span>
                <span className="text-secondary-fixed">
                  {isExternalConnected
                    ? 'FASTAPI + GRAD-CAM'
                    : isExternalOffline
                      ? 'UNREACHABLE'
                      : 'LOCAL HEURISTIC'}
                </span>
              </div>
            </div>
          </div>

          {/* 5-Stage Connected Attention Pipeline Ribbon */}
          <div className="flex flex-col gap-space-sm p-space-lg rounded-lg bg-surface-container-low shadow-xl my-space-md overflow-x-auto border border-surface-container-highest/50">
            <div className="flex items-center justify-between min-w-[760px] pb-2">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary-fixed text-[18px]">account_tree</span>
                <span className="font-headline-sm text-headline-sm text-primary">
                  Inference Topology: Dual-Channel Attention Pipeline
                </span>
              </div>
              <span className="font-label-sm text-label-sm text-primary-fixed uppercase tracking-wider font-mono">
                END-TO-END LATENCY: 22.4 MS
              </span>
            </div>
            <div className="grid grid-cols-5 gap-3 min-w-[760px] pt-space-xs relative">
              {/* Stage 01 */}
              <div className="p-space-md rounded bg-surface-container flex flex-col gap-1.5 relative group hover:bg-surface-container-high transition-colors border border-surface-container-highest/30">
                <div className="flex items-center justify-between">
                  <span className="font-label-sm text-label-sm text-primary-fixed font-bold font-mono">01 // INGESTION</span>
                  <span className="material-symbols-outlined text-[16px] text-on-surface-variant">photo_camera</span>
                </div>
                <span className="font-label-md text-label-md text-on-surface font-semibold">RGB Capture</span>
                <span className="font-body-sm text-body-sm text-on-surface-variant">3840×2160 @ 60fps RAW bayer stream</span>
              </div>

              {/* Stage 02 */}
              <div className="p-space-md rounded bg-surface-container flex flex-col gap-1.5 relative group hover:bg-surface-container-high transition-colors border border-surface-container-highest/30">
                <div className="flex items-center justify-between">
                  <span className="font-label-sm text-label-sm text-primary-fixed font-bold font-mono">02 // PREPROCESS</span>
                  <span className="material-symbols-outlined text-[16px] text-on-surface-variant">contrast</span>
                </div>
                <span className="font-label-md text-label-md text-on-surface font-semibold">CLAHE Contrast</span>
                <span className="font-body-sm text-body-sm text-on-surface-variant">Adaptive histogram equalization</span>
              </div>

              {/* Stage 03 */}
              <div className="p-space-md rounded bg-surface-container flex flex-col gap-1.5 relative group hover:bg-surface-container-high transition-colors border border-primary-fixed/30 bg-surface-container-high">
                <div className="flex items-center justify-between">
                  <span className="font-label-sm text-label-sm text-primary-fixed font-bold font-mono">03 // EXTRACTION</span>
                  <span className="material-symbols-outlined text-[16px] text-primary-fixed">neurology</span>
                </div>
                <span className="font-label-md text-label-md text-primary font-semibold">CBAM ResNet-50</span>
                <span className="font-body-sm text-body-sm text-on-surface-variant">Channel & Spatial dual attention maps</span>
              </div>

              {/* Stage 04 */}
              <div className="p-space-md rounded bg-surface-container flex flex-col gap-1.5 relative group hover:bg-surface-container-high transition-colors border border-surface-container-highest/30">
                <div className="flex items-center justify-between">
                  <span className="font-label-sm text-label-sm text-primary-fixed font-bold font-mono">04 // INFERENCE</span>
                  <span className="material-symbols-outlined text-[16px] text-on-surface-variant">analytics</span>
                </div>
                <span className="font-label-md text-label-md text-on-surface font-semibold">Softmax Triage</span>
                <span className="font-body-sm text-body-sm text-on-surface-variant">Confidence calibration & temperature</span>
              </div>

              {/* Stage 05 */}
              <div className="p-space-md rounded bg-surface-container flex flex-col gap-1.5 relative group hover:bg-surface-container-high transition-colors border border-surface-container-highest/30">
                <div className="flex items-center justify-between">
                  <span className="font-label-sm text-label-sm text-primary-fixed font-bold font-mono">05 // EXPLAINABLE</span>
                  <span className="material-symbols-outlined text-[16px] text-primary-fixed">radar</span>
                </div>
                <span className="font-label-md text-label-md text-on-surface font-semibold">Grad-CAM Map</span>
                <span className="font-body-sm text-body-sm text-on-surface-variant">Class activation heat attribution</span>
              </div>
            </div>
          </div>

          {/* Dual Analytics Split: 7-Day Curve Chart & Recent Specimen Pipeline */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg my-space-lg">
            {/* Left Column: Throughput Waveform SVG (6 Columns) */}
            <div className="lg:col-span-6 flex flex-col p-space-lg rounded-lg bg-surface-container shadow-md border border-surface-container-highest/40">
              <div className="flex items-center justify-between pb-space-sm">
                <div>
                  <div className="font-label-md text-label-md text-on-surface-variant uppercase font-semibold">
                    CHRONOLOGICAL DYNAMICS
                  </div>
                  <h3 className="font-headline-sm text-headline-sm text-primary font-normal">
                    7-Day Inspection Trajectory
                  </h3>
                </div>
                <div className="flex items-center gap-space-sm font-label-sm text-label-sm font-mono">
                  <span className="flex items-center gap-1.5 text-primary-fixed">
                    <span className="w-2.5 h-1 bg-primary-fixed rounded"></span> HEALTHY
                  </span>
                  <span className="flex items-center gap-1.5 text-error">
                    <span className="w-2.5 h-1 bg-error rounded"></span> DEFECTIVE
                  </span>
                </div>
              </div>

              {/* Vector Waveform Visualization */}
              <div className="relative w-full h-64 pt-4">
                <svg className="w-full h-full overflow-visible" fill="none" viewBox="0 0 500 200">
                  <defs>
                    <linearGradient id="gradHealthy" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0%" stopColor="#c8f169" stopOpacity="0.35" />
                      <stop offset="100%" stopColor="#c8f169" stopOpacity="0.0" />
                    </linearGradient>
                    <linearGradient id="gradDefect" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0%" stopColor="#ffb4ab" stopOpacity="0.25" />
                      <stop offset="100%" stopColor="#ffb4ab" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>
                  {/* Grid Lines */}
                  <line stroke="#202d26" strokeDasharray="3 3" strokeWidth="1" x1="0" x2="500" y1="40" y2="40" />
                  <line stroke="#202d26" strokeDasharray="3 3" strokeWidth="1" x1="0" x2="500" y1="90" y2="90" />
                  <line stroke="#202d26" strokeDasharray="3 3" strokeWidth="1" x1="0" x2="500" y1="140" y2="140" />

                  {/* Healthy Area Fill & Stroke */}
                  <path d="M 0 140 Q 80 70, 160 85 T 320 50 T 500 35 L 500 190 L 0 190 Z" fill="url(#gradHealthy)" />
                  <path d="M 0 140 Q 80 70, 160 85 T 320 50 T 500 35" stroke="#c8f169" strokeWidth="2.5" />

                  {/* Defective Area Fill & Stroke */}
                  <path d="M 0 165 Q 80 150, 160 140 T 320 120 T 500 135 L 500 190 L 0 190 Z" fill="url(#gradDefect)" />
                  <path d="M 0 165 Q 80 150, 160 140 T 320 120 T 500 135" stroke="#ffb4ab" strokeWidth="2" />

                  {/* Highlight Nodes */}
                  <circle cx="160" cy="85" fill="#0a1610" r="4.5" stroke="#c8f169" strokeWidth="2" />
                  <circle cx="320" cy="50" fill="#0a1610" r="4.5" stroke="#c8f169" strokeWidth="2" />
                  <circle cx="500" cy="35" fill="#c8f169" r="5" />
                  <circle cx="320" cy="120" fill="#0a1610" r="4" stroke="#ffb4ab" strokeWidth="2" />
                  <circle cx="500" cy="135" fill="#ffb4ab" r="4" />
                </svg>

                {/* Day Labels */}
                <div className="flex justify-between items-center text-on-surface-variant font-label-sm text-label-sm pt-2 font-mono">
                  <span>OCT 18</span>
                  <span>OCT 19</span>
                  <span>OCT 20</span>
                  <span>OCT 21</span>
                  <span>OCT 22</span>
                  <span>OCT 23</span>
                  <span className="text-primary-fixed font-bold">TODAY (OCT 24)</span>
                </div>
              </div>

              <div className="p-space-sm rounded bg-surface-container-high mt-4 flex items-center justify-between text-on-surface font-body-sm text-body-sm">
                <span>Weekly Peak Volume: <strong>34 Units/hr</strong></span>
                <span className="text-primary-fixed font-label-sm text-label-sm font-mono">+14.2% SPECIMEN CAPTURE RATE</span>
              </div>
            </div>

            {/* Right Column: Recent Specimen Pipeline (6 Columns) */}
            <div className="lg:col-span-6 flex flex-col p-space-lg rounded-lg bg-surface-container shadow-md border border-surface-container-highest/40">
              <div className="flex items-center justify-between pb-space-sm">
                <div>
                  <div className="font-label-md text-label-md text-on-surface-variant uppercase font-semibold">
                    EVALUATION LOG
                  </div>
                  <h3 className="font-headline-sm text-headline-sm text-primary font-normal">
                    Recent Specimen Pipeline
                  </h3>
                </div>
                <button
                  onClick={handleExportCSV}
                  className="font-label-sm text-label-sm text-primary-fixed uppercase tracking-wider hover:underline flex items-center gap-1 font-mono font-bold cursor-pointer"
                >
                  <span>EXPORT CSV</span>
                  <span className="material-symbols-outlined text-[14px]">download</span>
                </button>
              </div>

              <div className="flex flex-col divide-y-0 gap-2 mt-2">
                {records.slice(0, 4).map((item) => (
                  <div
                    key={item.id}
                    onClick={() => handleSelectRecord(item)}
                    className="flex items-center justify-between p-2.5 rounded bg-surface-container-high hover:bg-surface-variant transition-colors cursor-pointer group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded overflow-hidden shrink-0 bg-surface-container-lowest relative border border-outline-variant/30">
                        <img
                          src={item.imageUrl}
                          alt={item.cultivar}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform"
                        />
                      </div>
                      <div className="flex flex-col">
                        <span className="font-label-md text-label-md text-on-surface font-semibold">
                          {item.cultivar} {item.specimenId}
                        </span>
                        <span className="font-body-sm text-body-sm text-on-surface-variant">
                          {item.defectType}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 font-mono">
                      <div className="flex flex-col text-right">
                        <span className={`font-label-sm text-label-sm font-semibold uppercase ${item.status === 'culled' ? 'text-error' : item.status === 'passed' ? 'text-primary-fixed' : 'text-primary-fixed-dim'
                          }`}>
                          {item.status === 'culled' ? 'CULLED' : item.status === 'passed' ? 'PASSED' : 'GRADE B'}
                        </span>
                        <span className="font-label-sm text-[9px] text-on-surface-variant">
                          {(item.confidence * 100).toFixed(1)}% Conf
                        </span>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectRecord(item);
                        }}
                        className="px-2 py-1 rounded bg-surface-container text-primary-fixed font-label-sm text-label-sm hover:bg-primary-fixed hover:text-on-primary-fixed transition-colors font-bold cursor-pointer"
                      >
                        XAI
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Shell>
  );
}
