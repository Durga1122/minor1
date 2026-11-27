"use client";

import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Shell } from '@/components/Shell';
import { useInspection } from '@/context/InspectionContext';
import { CultivarTaxon, InspectionMode } from '@/types';

export default function InspectFruitPage() {
  const router = useRouter();
  const {
    uploadedImage,
    uploadedFile,
    uploadedFileName,
    uploadedFileSize,
    uploadedDimensions,
    setUploadedImage,
    clearImage,
    selectedTaxon,
    setSelectedTaxon,
    inspectionMode,
    setInspectionMode,
    sensitivityThreshold,
    setSensitivityThreshold,
    selectedLayerHook,
    setSelectedLayerHook,
    isAnalyzing,
    runtimeStatus,
    uploadError,
    analysisError,
    setUploadError,
    setAnalysisError,
    runAnalysis,
  } = useInspection();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [reticlesVisible, setReticlesVisible] = useState(true);
  const [dragActive, setDragActive] = useState(false);
  const [imageFlash, setImageFlash] = useState(false);

  const isExternalMode = runtimeStatus?.mode === 'external';
  const isExternalConnected =
    isExternalMode &&
    runtimeStatus?.externalServiceReachable === true &&
    runtimeStatus?.weightsLoaded !== false;
  const isExternalOffline =
    isExternalMode && runtimeStatus?.externalServiceReachable === false;

  // File drop & picker handlers
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
      e.target.value = '';
    }
  };

  const processFile = (file: File) => {
    setUploadError(null);
    setAnalysisError(null);

    const hasAllowedMime = /^image\/(jpeg|jpg|png|webp)$/i.test(file.type);
    const hasAllowedExt = /\.(jpe?g|png|webp)$/i.test(file.name);
    if (file.type ? !hasAllowedMime : !hasAllowedExt) {
      setUploadError(
        `Unsupported file type "${file.type || file.name}". Please upload a JPG, PNG, or WebP image.`
      );
      return;
    }

    if (file.size === 0) {
      setUploadError('The selected file is empty (0 bytes).');
      return;
    }

    if (file.size > 25 * 1024 * 1024) {
      setUploadError('Image exceeds the 25.0 MB maximum file size limit.');
      return;
    }

    const sizeInMB = (file.size / (1024 * 1024)).toFixed(2) + ' MB';
    const reader = new FileReader();
    reader.onerror = () => {
      setUploadError('Failed to read the selected image file from disk.');
    };
    reader.onload = (loadEvent) => {
      const result = loadEvent.target?.result as string;
      const img = new Image();
      img.onerror = () => {
        setUploadError('Could not decode image preview. The file may be corrupted.');
      };
      img.onload = () => {
        const dims = `${img.naturalWidth}×${img.naturalHeight}`;
        setUploadedImage(result, file.name, sizeInMB, dims, file);
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  };

  const handleLoadSampleImage = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Dark studio backdrop
    ctx.fillStyle = '#0a1610';
    ctx.fillRect(0, 0, 512, 512);

    // Fruit sphere gradient
    const grad = ctx.createRadialGradient(220, 210, 24, 256, 260, 170);
    grad.addColorStop(0, '#f47b5b');
    grad.addColorStop(0.55, '#c9342b');
    grad.addColorStop(1, '#5d1414');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(256, 265, 155, 0, Math.PI * 2);
    ctx.fill();

    // Stem + calyx hint
    ctx.strokeStyle = '#6f4e37';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(256, 115);
    ctx.quadraticCurveTo(266, 82, 282, 74);
    ctx.stroke();

    // Sample surface spot
    ctx.fillStyle = 'rgba(65, 34, 20, 0.72)';
    ctx.beginPath();
    ctx.ellipse(230, 228, 18, 13, 0.3, 0, Math.PI * 2);
    ctx.fill();

    canvas.toBlob((blob) => {
      if (!blob) {
        setUploadError('Unable to synthesize demo sample image.');
        return;
      }
      const sampleFile = new File([blob], 'demo-gala-sample.png', { type: 'image/png' });
      processFile(sampleFile);
    }, 'image/png');
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleResetImage = () => {
    setImageFlash(true);
    clearImage();
    setTimeout(() => {
      setImageFlash(false);
    }, 250);
  };

  const handleStartAnalysis = () => {
    void runAnalysis((scan) => {
      router.push(`/analysis-results?id=${encodeURIComponent(scan.id)}`);
    });
  };

  // Slider tag label
  const getSliderTag = () => {
    const val = (sensitivityThreshold / 100).toFixed(2);
    if (sensitivityThreshold >= 85) return `τ = ${val} (High Precision)`;
    if (sensitivityThreshold <= 65) return `τ = ${val} (High Recall)`;
    return `τ = ${val} (Balanced)`;
  };

  return (
    <Shell>
      <div className="relative w-full px-space-lg py-space-lg min-h-screen">
        <div className="flex flex-col w-full">
          {/* Academic Diagnostic Banner */}
          <div className="w-full bg-surface-container-lowest px-space-md py-space-xs rounded-sm mb-space-md flex flex-wrap items-center justify-between gap-space-sm shadow-sm border border-surface-container-highest/40">
            <div className="flex items-center gap-space-sm">
              <span className="w-2 h-2 rounded-full bg-primary-container animate-pulse"></span>
              <span className="font-label-sm text-label-sm text-primary-container uppercase tracking-widest font-semibold font-mono">
                FruitSight Inspection
              </span>
              <span className="font-label-sm text-label-sm text-on-surface-variant opacity-50">/</span>
              <span className="font-label-sm text-[9.5px] text-on-surface-variant uppercase tracking-wider font-mono">
                {isExternalConnected
                  ? 'PyTorch ResNet-50 + CBAM Service'
                  : isExternalOffline
                    ? 'External Model Service Offline'
                    : 'Demo Fallback Environment'}
              </span>
            </div>
            <div className="flex items-center gap-space-md">
              <span
                className={`font-label-sm text-[9.5px] px-space-xs py-[2px] rounded-sm font-medium font-mono ${
                  isExternalOffline
                    ? 'bg-error-container text-on-error-container'
                    : 'text-secondary bg-surface-container-high'
                }`}
              >
                {isExternalConnected
                  ? 'EXTERNAL MODEL CONNECTED'
                  : isExternalOffline
                    ? 'MODEL SERVICE OFFLINE (127.0.0.1:8000)'
                    : 'DEMO FALLBACK ACTIVE (NOT REAL AI)'}
              </span>
              <span className="font-label-sm text-[9px] text-on-surface-variant font-mono">
                {isExternalMode ? `PROVIDER: ${runtimeStatus?.providerName}` : 'STORAGE: LOCAL SQLITE + DISK'}
              </span>
            </div>
          </div>

          {/* Screen Header Section */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-space-sm mb-space-lg">
            <div>
              <div className="flex items-center gap-space-xs mb-space-xs">
                <span className="font-label-sm text-label-sm text-primary-container uppercase tracking-widest font-medium font-mono">
                  STAGE 02 // SPECIMEN UPLOAD &amp; INFERENCE
                </span>
              </div>
              <h1 className="font-headline-lg text-headline-lg text-primary tracking-tight">
                Inspect the surface.
              </h1>
              <p className="font-body-md text-body-md text-on-surface-variant mt-space-xs max-w-2xl">
                Upload a local JPG, PNG, or WebP fruit image to classify fruit type and Fresh/Rotten status with a Grad-CAM attention explanation.
              </p>
            </div>
            <div className="flex items-center gap-space-xs">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-space-xs bg-primary-container hover:bg-primary-fixed-dim text-on-primary px-space-md py-space-xs rounded-sm font-label-md font-bold uppercase tracking-wider shadow-md transition-all cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">upload_file</span>
                <span>{uploadedFile ? 'Replace Fruit Image' : 'Upload Fruit Image'}</span>
              </button>
            </div>
          </div>

          {/* Asymmetric 2-Column Split */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
            {/* LEFT / MAIN STAGE (8 cols of 12) */}
            <div className="lg:col-span-8 flex flex-col gap-space-md">
              {/* Sensor Viewport / Dropzone Pane */}
              <div
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                className={`relative bg-surface-container-lowest rounded-sm overflow-hidden shadow-2xl group border transition-colors ${
                  dragActive
                    ? 'border-primary-container ring-1 ring-primary-container'
                    : 'border-surface-container-highest/60'
                }`}
              >
                {/* Top HUD Telemetry Bar */}
                <div className="relative z-20 flex flex-wrap items-center justify-between gap-space-xs px-space-md py-space-xs bg-surface-container-lowest/90 backdrop-blur-md border-b border-surface-container-highest/40 font-mono">
                  <div className="flex items-center gap-space-sm">
                    <span className="inline-flex items-center gap-space-xs px-space-xs py-[2px] bg-secondary-container/60 text-secondary-fixed rounded-sm font-label-sm text-[9.5px] uppercase tracking-wider font-semibold">
                      <span className="w-1.5 h-1.5 rounded-full bg-primary-container animate-pulse"></span>
                      {uploadedFile
                        ? 'IMAGE READY FOR ANALYSIS'
                        : isExternalConnected
                          ? 'EXTERNAL MODEL READY'
                          : isExternalOffline
                            ? 'MODEL OFFLINE'
                            : 'DEMO SCAN READY'}
                    </span>
                    <span className="font-label-sm text-[9.5px] text-on-surface-variant truncate max-w-[260px]">
                      {uploadedFileName ? `${uploadedFileName} (${uploadedFileSize})` : 'NO FILE SELECTED'}
                    </span>
                  </div>
                  <div className="font-label-sm text-[9px] text-on-surface-variant tracking-wider flex items-center gap-space-sm">
                    <span>{uploadedDimensions || 'AWAITING IMAGE'}</span>
                    <span className="opacity-30">•</span>
                    <span className="text-primary-container font-semibold">JPG / PNG / WEBP</span>
                  </div>
                </div>

                {/* Image Preview or Upload Prompt */}
                <div className="relative w-full aspect-[16/10] bg-surface-container-lowest flex items-center justify-center overflow-hidden">
                  {/* Background Micro-Grid Overlay */}
                  <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-20" xmlns="http://www.w3.org/2000/svg">
                    <defs>
                      <pattern id="hud-grid" width="32" height="32" patternUnits="userSpaceOnUse">
                        <path d="M 32 0 L 0 0 0 32" fill="none" stroke="currentColor" strokeWidth="0.5" className="text-secondary" />
                        <circle cx="16" cy="16" r="0.75" fill="currentColor" className="text-primary-container" />
                      </pattern>
                    </defs>
                    <rect width="100%" height="100%" fill="url(#hud-grid)" />
                  </svg>

                  {uploadedImage && uploadedFile ? (
                    <>
                      <img
                        id="specimenImage"
                        src={uploadedImage}
                        alt={uploadedFileName || 'Selected fruit preview'}
                        className={`w-full h-full object-contain p-space-md transition-all duration-300 ${
                          imageFlash ? 'brightness-150' : ''
                        }`}
                      />
                      {reticlesVisible && (
                        <div className="absolute inset-4 pointer-events-none border border-dashed border-primary-container/25 rounded-sm">
                          <span className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-primary-container/70"></span>
                          <span className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-primary-container/70"></span>
                          <span className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-primary-container/70"></span>
                          <span className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-primary-container/70"></span>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="relative z-10 flex flex-col items-center justify-center text-center px-space-lg py-space-xl max-w-md gap-space-md">
                      <div className="w-16 h-16 rounded-full bg-surface-container-high border border-primary-container/40 flex items-center justify-center text-primary-container shadow-inner">
                        <span className="material-symbols-outlined text-[32px]">add_photo_alternate</span>
                      </div>
                      <div className="flex flex-col gap-space-xs">
                        <h2 className="font-headline-md text-headline-md text-primary">
                          Select a fruit image to analyze
                        </h2>
                        <p className="font-body-sm text-body-sm text-on-surface-variant">
                          Drag and drop a JPG, PNG, or WebP photo here (max 25 MB), or click the upload button below.
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center justify-center gap-space-sm">
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="inline-flex items-center gap-space-xs bg-primary-container hover:bg-primary-fixed-dim text-on-primary px-space-md py-space-xs rounded-sm font-label-md font-bold uppercase tracking-wider shadow-[0_0_16px_rgba(200,241,105,0.35)] transition-all cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[18px]">cloud_upload</span>
                          <span>Upload Fruit Image</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleLoadSampleImage}
                          className="inline-flex items-center gap-space-xs bg-surface-container-high hover:bg-surface-bright text-on-surface px-space-md py-space-xs rounded-sm font-label-md uppercase tracking-wider border border-surface-container-highest/60 transition-all cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[16px] text-secondary">science</span>
                          <span>Load Sample Image</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Viewport Bottom Status Strip */}
                <div className="relative z-20 flex flex-wrap items-center justify-between gap-space-xs px-space-md py-space-xs bg-surface-container-lowest/90 backdrop-blur-md border-t border-surface-container-highest/40 font-mono">
                  <div className="font-label-sm text-[9.5px] text-primary flex flex-wrap items-center gap-space-sm">
                    <span className="text-primary-container font-semibold">FILE:</span>
                    <span className="text-on-surface">
                      {uploadedFileName ? uploadedFileName.substring(0, 32) : 'NONE SELECTED'}
                    </span>
                    <span className="text-on-surface-variant opacity-40">|</span>
                    <span className="text-on-surface-variant">MODEL INPUT: 224×224 RGB</span>
                  </div>
                  <div className="flex items-center gap-space-xs">
                    {uploadedFile && (
                      <>
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="px-space-xs py-[2px] rounded-sm bg-primary-container/20 hover:bg-primary-container/30 text-primary-container font-label-sm text-[9.5px] uppercase font-semibold cursor-pointer"
                        >
                          Replace Image
                        </button>
                        <button
                          type="button"
                          onClick={handleResetImage}
                          className="px-space-xs py-[2px] rounded-sm bg-error-container/40 hover:bg-error-container/70 text-error font-label-sm text-[9.5px] uppercase font-semibold cursor-pointer"
                        >
                          Clear
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Ingestion & Action Zone */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-space-md items-stretch">
                {/* Drag & Drop Specimen Ingest Zone (8 cols) */}
                <div
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`md:col-span-8 bg-surface-container-low hover:bg-surface-container p-space-md rounded-sm transition-all flex flex-col justify-between group cursor-pointer relative overflow-hidden shadow-sm border ${
                    dragActive
                      ? "border-primary-container bg-surface-container-high"
                      : "border-surface-container-highest/40"
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleFileChange}
                    className="hidden"
                  />

                  <div className="flex items-start justify-between gap-space-sm mb-space-sm">
                    <div className="flex items-center gap-space-sm">
                      <div className="w-10 h-10 rounded-sm bg-surface-container-high flex items-center justify-center text-primary-container group-hover:scale-105 transition-transform shadow-inner">
                        <span className="material-symbols-outlined text-[24px]">cloud_upload</span>
                      </div>
                      <div>
                        <div className="font-headline-sm text-headline-sm text-primary leading-snug">
                          {uploadedFileName ? (
                            <span className="text-primary-fixed">{uploadedFileName}</span>
                          ) : (
                            "Upload Fruit Image (Drag & drop or click)"
                          )}
                        </div>
                        <div className="font-body-sm text-body-sm text-on-surface-variant">
                          {uploadedFileSize ? `Size: ${uploadedFileSize} • ${uploadedDimensions}` : "Choose a local JPG, PNG, or WebP fruit photo"}
                        </div>
                      </div>
                    </div>
                    <span className="font-label-sm text-label-sm text-on-primary-container bg-primary-container px-space-xs py-[2px] rounded-sm font-bold uppercase tracking-wider font-mono shrink-0">
                      {uploadedFile ? 'Replace File' : 'Upload Fruit Image'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-space-xs mt-space-xs text-on-surface-variant border-t border-surface-container-highest/30">
                    <div className="flex items-center gap-space-sm font-mono text-[9px]">
                      <span className="bg-surface-container-lowest px-space-xs py-[2px] rounded-sm text-secondary">JPG</span>
                      <span className="bg-surface-container-lowest px-space-xs py-[2px] rounded-sm text-secondary">PNG</span>
                      <span className="bg-surface-container-lowest px-space-xs py-[2px] rounded-sm text-secondary">WEBP</span>
                      <span className="text-on-surface-variant">MAX: 25.0 MB</span>
                    </div>
                    <div className="font-label-sm text-[9px] text-primary-container font-mono flex items-center gap-space-xs">
                      <span className="material-symbols-outlined text-[14px]">tune</span>
                      {uploadedFile ? 'READY FOR UPLOAD' : 'AWAITING FRUIT IMAGE'}
                    </div>
                  </div>
                </div>

                {/* Quick Viewport Actions (4 cols) */}
                <div className="md:col-span-4 bg-surface-container-low p-space-md rounded-sm flex flex-col justify-between gap-space-sm shadow-sm border border-surface-container-highest/40">
                  <div className="font-label-sm text-label-sm text-secondary uppercase tracking-widest font-semibold flex items-center justify-between font-mono">
                    <span>Image Actions</span>
                    <span className="material-symbols-outlined text-[16px] text-on-surface-variant">app_registration</span>
                  </div>
                  <div className="flex flex-col gap-space-xs">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full flex items-center justify-between px-space-sm py-space-xs bg-surface-container-high hover:bg-surface-bright text-on-surface text-label-md font-label-md rounded-sm transition-all text-left cursor-pointer"
                    >
                      <span className="flex items-center gap-space-xs">
                        <span className="material-symbols-outlined text-primary-container text-[16px]">upload_file</span>
                        {uploadedFile ? 'Replace Image' : 'Upload Fruit Image'}
                      </span>
                      <span className="text-primary-container font-mono text-[10px]">FILE</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setReticlesVisible(!reticlesVisible)}
                      className="w-full flex items-center justify-between px-space-sm py-space-xs bg-surface-container-high hover:bg-surface-bright text-on-surface text-label-md font-label-md rounded-sm transition-all text-left cursor-pointer"
                    >
                      <span className="flex items-center gap-space-xs">
                        <span className="material-symbols-outlined text-secondary text-[16px]">crop_free</span>
                        Framing Guide
                      </span>
                      <span className={`font-mono text-[10px] ${reticlesVisible ? "text-primary-container font-bold" : "text-on-surface-variant"}`}>
                        {reticlesVisible ? "ON" : "OFF"}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={handleLoadSampleImage}
                      className="w-full flex items-center justify-between px-space-sm py-space-xs bg-surface-container-high hover:bg-surface-bright text-on-surface text-label-md font-label-md rounded-sm transition-all text-left cursor-pointer"
                    >
                      <span className="flex items-center gap-space-xs">
                        <span className="material-symbols-outlined text-primary-container text-[16px]">science</span>
                        Load Sample Image
                      </span>
                      <span className="text-primary-container font-mono text-[10px]">PNG</span>
                    </button>
                    <button
                      type="button"
                      disabled={!uploadedFile}
                      onClick={handleResetImage}
                      className="w-full flex items-center justify-between px-space-sm py-space-xs bg-surface-container-high hover:bg-surface-bright disabled:opacity-40 disabled:cursor-not-allowed text-on-surface text-label-md font-label-md rounded-sm transition-all text-left cursor-pointer"
                    >
                      <span className="flex items-center gap-space-xs">
                        <span className="material-symbols-outlined text-error text-[16px]">delete</span>
                        Clear Image
                      </span>
                      <span className="text-on-surface-variant font-mono text-[10px]">RESET</span>
                    </button>
                  </div>
                </div>
              </div>

              {(uploadError || analysisError) && (
                <div
                  role="alert"
                  className="bg-error-container/70 border border-error/50 text-on-error-container px-space-md py-space-sm rounded-sm flex items-start justify-between gap-space-sm"
                >
                  <div className="flex items-start gap-space-xs">
                    <span className="material-symbols-outlined text-error text-[18px] mt-0.5">error</span>
                    <div className="flex flex-col">
                      <span className="font-label-sm text-label-sm font-bold uppercase tracking-wider text-error">
                        {uploadError ? 'Upload Validation Error' : 'Analysis Failed'}
                      </span>
                      <span className="font-body-sm text-body-sm">
                        {uploadError || analysisError}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setUploadError(null);
                      setAnalysisError(null);
                    }}
                    className="font-label-sm text-[10px] uppercase tracking-wider text-on-error-container/80 hover:text-on-error-container cursor-pointer"
                  >
                    Dismiss
                  </button>
                </div>
              )}
            </div>

            {/* RIGHT CONTROL PANEL (4 cols of 12) */}
            <div className="lg:col-span-4 flex flex-col gap-space-md">
              {/* Primary Configuration Container */}
              <div className="bg-surface-container-low p-space-lg rounded-sm shadow-xl flex flex-col gap-space-md border border-surface-container-highest/50">
                {/* Header Section */}
                <div className="flex items-center justify-between pb-space-xs border-b border-surface-container-highest/40">
                  <div className="flex items-center gap-space-xs">
                    <span className="material-symbols-outlined text-primary-container text-[20px]">psychology</span>
                    <span className="font-headline-sm text-headline-sm text-primary">Inference Parameters</span>
                  </div>
                  <span className="font-label-sm text-label-sm text-primary-container font-mono">CFG_REV_04</span>
                </div>

                {/* 1. Fruit Selector (Reconciled with Model's 8 Trained Fruit Classes) */}
                <div className="flex flex-col gap-space-xs">
                  <label className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider flex items-center justify-between">
                    <span>
                      {runtimeStatus?.isDemo === false
                        ? '01 // Trained Fruit Classes (8 Labels)'
                        : '01 // Target Cultivar Taxon'}
                    </span>
                    <span className="text-secondary font-mono">
                      {runtimeStatus?.isDemo === false ? 'AUTO-DETECTED BY CNN' : 'DEMO TAG'}
                    </span>
                  </label>
                  <div className="grid grid-cols-2 gap-space-xs">
                    {[
                      { key: 'apple', label: 'Apple' },
                      { key: 'banana', label: 'Banana' },
                      { key: 'grape', label: 'Grape' },
                      { key: 'guava', label: 'Guava' },
                      { key: 'jujube', label: 'Jujube' },
                      { key: 'orange', label: 'Orange' },
                      { key: 'pomegranate', label: 'Pomegranate' },
                      { key: 'strawberry', label: 'Strawberry' },
                    ].map((tax) => {
                      const isSel = selectedTaxon === tax.key;
                      return (
                        <button
                          key={tax.key}
                          type="button"
                          onClick={() => setSelectedTaxon(tax.key as CultivarTaxon)}
                          className={`flex items-center justify-between px-space-sm py-space-xs rounded-sm font-label-md transition-all cursor-pointer ${
                            isSel
                              ? "bg-primary-container text-on-primary font-semibold shadow-[0_0_12px_rgba(200,241,105,0.35)]"
                              : "bg-surface-container text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high font-medium"
                          }`}
                        >
                          <span>{tax.label}</span>
                          <span className={`material-symbols-outlined text-[16px] ${isSel ? "opacity-100" : "opacity-0"}`}>
                            check_circle
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <p className="font-body-sm text-[11px] text-on-surface-variant leading-snug">
                    {isExternalMode
                      ? 'The 16-class CNN classifies fruit type (across these 8 fruits) and Fresh/Rotten status directly from the image; this selector is not used by the model.'
                      : 'Select the specimen fruit label for Demo Fallback scoring.'}
                  </p>
                </div>

                {/* 2. Inspection Mode Toggle */}
                <div className="flex flex-col gap-space-xs">
                  <label className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider flex items-center justify-between">
                    <span>02 // Neural Inspection Mode</span>
                    <span className="text-primary-container font-mono">XAI_ENRICHED</span>
                  </label>
                  <div className="flex flex-col gap-space-xs">
                    <label
                      onClick={() => setInspectionMode('full')}
                      className={`flex items-start gap-space-sm p-space-sm rounded-sm cursor-pointer transition-all border ${
                        inspectionMode === 'full'
                          ? "bg-surface-container-high border-primary-container/40"
                          : "bg-surface-container border-transparent hover:bg-surface-container-high"
                      }`}
                    >
                      <input
                        type="radio"
                        name="inspectionMode"
                        checked={inspectionMode === 'full'}
                        onChange={() => setInspectionMode('full')}
                        className="mt-1 accent-primary-container"
                      />
                      <div className="flex flex-col">
                        <span className="font-label-md text-label-md text-primary font-semibold">
                          Full Spatial Attention + Grad-CAM
                        </span>
                        <span className="font-body-sm text-body-sm text-on-surface-variant">
                          Dual-channel CBAM ResNet backbone with class activation map overlay (Recommended).
                        </span>
                      </div>
                    </label>

                    <label
                      onClick={() => setInspectionMode('fast')}
                      className={`flex items-start gap-space-sm p-space-sm rounded-sm cursor-pointer transition-all border ${
                        inspectionMode === 'fast'
                          ? "bg-surface-container-high border-primary-container/40"
                          : "bg-surface-container border-transparent hover:bg-surface-container-high"
                      }`}
                    >
                      <input
                        type="radio"
                        name="inspectionMode"
                        checked={inspectionMode === 'fast'}
                        onChange={() => setInspectionMode('fast')}
                        className="mt-1 accent-primary-container"
                      />
                      <div className="flex flex-col">
                        <span className="font-label-md text-label-md text-on-surface font-medium">
                          Fast Edge Screening (~42ms)
                        </span>
                        <span className="font-body-sm text-body-sm text-on-surface-variant">
                          Pruned lightweight convolutional pass optimized for conveyor throughput.
                        </span>
                      </div>
                    </label>
                  </div>
                </div>

                {/* 3. Defect Sensitivity Slider */}
                <div className="flex flex-col gap-space-xs">
                  <div className="flex items-center justify-between">
                    <label className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">
                      03 // Sensitivity Threshold (τ)
                    </label>
                    <span className="font-label-md text-label-md text-primary-container font-mono font-bold bg-surface-container-lowest px-space-xs py-[1px] rounded-sm">
                      {getSliderTag()}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="50"
                    max="98"
                    value={sensitivityThreshold}
                    onChange={(e) => setSensitivityThreshold(Number(e.target.value))}
                    className="w-full h-1 bg-surface-container-highest rounded-lg appearance-none cursor-pointer accent-primary-container"
                  />
                  <div className="flex justify-between text-on-surface-variant font-mono text-[9px] uppercase tracking-wider px-space-xs">
                    <span>Recall Favored (0.50)</span>
                    <span>Balanced (0.75)</span>
                    <span className="text-primary-container font-bold">Ultra Precision (0.98)</span>
                  </div>
                </div>

                {/* 4. Attention Layer Hook Dropdown */}
                <div className="flex flex-col gap-space-xs">
                  <label className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">
                    04 // Saliency Attention Hook
                  </label>
                  <div className="relative">
                    <select
                      value={selectedLayerHook}
                      onChange={(e) => setSelectedLayerHook(e.target.value)}
                      className="w-full bg-surface-container-lowest text-on-surface px-space-sm py-space-xs rounded-sm font-label-md text-label-md focus:outline-none focus:ring-1 focus:ring-primary-container appearance-none font-mono cursor-pointer border border-surface-container-highest/50"
                    >
                      <option value="conv5_block3_out">conv5_block3_out (Spatial Attention Gate)</option>
                      <option value="conv4_block6_out">conv4_block6_out (Mid-Level Textural Layer)</option>
                      <option value="cbam_module.channel_gate">cbam_module.channel_gate (Spectral Squeeze)</option>
                      <option value="cbam_module.spatial_gate">cbam_module.spatial_gate (Focal Anomaly)</option>
                    </select>
                    <span className="material-symbols-outlined text-on-surface-variant absolute right-space-sm top-1/2 -translate-y-1/2 pointer-events-none text-[18px]">
                      expand_more
                    </span>
                  </div>
                  {isExternalMode && (
                    <span className="font-mono text-[10px] text-on-surface-variant">
                      External service always runs <span className="text-primary-container">FruitAttentionCNN</span> (0.50 Rotten cutoff) with <span className="text-primary-container">layer4[-1]</span> Grad-CAM.
                    </span>
                  )}
                </div>

                {/* 5. Primary CTA Button */}
                <button
                  type="button"
                  disabled={!uploadedFile || isAnalyzing}
                  onClick={handleStartAnalysis}
                  className="w-full bg-primary-container hover:bg-primary-fixed-dim disabled:opacity-50 disabled:cursor-not-allowed text-on-primary py-space-sm px-space-md font-label-lg text-label-lg font-bold uppercase tracking-wider flex items-center justify-center gap-space-sm transition-all shadow-[0_0_16px_rgba(200,241,105,0.4)] disabled:shadow-none group cursor-pointer"
                >
                  <span>
                    {isAnalyzing
                      ? 'Analyzing Fruit Image...'
                      : 'Analyze Fruit Image'}
                  </span>
                  <span className="material-symbols-outlined text-[20px] transition-transform group-hover:translate-x-1">
                    arrow_forward
                  </span>
                </button>
                {!uploadedFile && (
                  <p className="font-mono text-[10px] text-on-surface-variant text-center">
                    Upload a JPG, PNG, or WebP fruit image above to enable analysis.
                  </p>
                )}
                {isExternalOffline && (
                  <p className="font-mono text-[10px] text-error text-center">
                    External model service is unreachable at 127.0.0.1:8000. Start FastAPI (`backend_api.py`) before analyzing.
                  </p>
                )}
              </div>

              {/* Compact Proposed Pipeline Visualizer Card */}
              <div className="bg-surface-container-low p-space-md rounded-sm shadow-md flex flex-col gap-space-sm border border-surface-container-highest/40">
                <div className="flex items-center justify-between pb-space-xs border-b border-surface-container-highest/30">
                  <span className="font-label-sm text-label-sm text-secondary uppercase tracking-widest font-semibold font-mono">
                    Architectural Telemetry Pipeline
                  </span>
                  <span className="font-label-sm text-label-sm text-on-surface-variant font-mono">5 STAGES</span>
                </div>

                {/* 5-Step Pipeline Progression Icons */}
                <div className="grid grid-cols-5 gap-space-xs items-center text-center">
                  <div className="flex flex-col items-center gap-[2px]">
                    <div className="w-9 h-9 rounded-sm bg-surface-container-high flex items-center justify-center text-primary-container shadow-inner">
                      <span className="material-symbols-outlined text-[18px]">camera_enhance</span>
                    </div>
                    <span className="font-label-sm text-[8px] text-on-surface font-semibold leading-tight">INPUT</span>
                    <span className="text-on-surface-variant font-mono text-[7px] leading-none">RGB 224²</span>
                  </div>
                  <div className="flex flex-col items-center gap-[2px]">
                    <div className="w-9 h-9 rounded-sm bg-surface-container-high flex items-center justify-center text-secondary shadow-inner">
                      <span className="material-symbols-outlined text-[18px]">crop</span>
                    </div>
                    <span className="font-label-sm text-[8px] text-on-surface font-semibold leading-tight">CROP/TTA</span>
                    <span className="text-on-surface-variant font-mono text-[7px] leading-none">Norm RGB</span>
                  </div>
                  <div className="flex flex-col items-center gap-[2px]">
                    <div className="w-9 h-9 rounded-sm bg-surface-container-highest flex items-center justify-center text-primary-container shadow-inner border border-primary-fixed/40">
                      <span className="material-symbols-outlined text-[18px]">memory</span>
                    </div>
                    <span className="font-label-sm text-[8px] text-primary font-semibold leading-tight">CBAM-RES</span>
                    <span className="text-primary-container font-mono text-[7px] leading-none">50 Backbone</span>
                  </div>
                  <div className="flex flex-col items-center gap-[2px]">
                    <div className="w-9 h-9 rounded-sm bg-surface-container-high flex items-center justify-center text-secondary shadow-inner">
                      <span className="material-symbols-outlined text-[18px]">calculate</span>
                    </div>
                    <span className="font-label-sm text-[8px] text-on-surface font-semibold leading-tight">SOFTMAX</span>
                    <span className="text-on-surface-variant font-mono text-[7px] leading-none">16 Classes</span>
                  </div>
                  <div className="flex flex-col items-center gap-[2px]">
                    <div className="w-9 h-9 rounded-sm bg-surface-container-high flex items-center justify-center text-primary-container shadow-inner">
                      <span className="material-symbols-outlined text-[18px]">radar</span>
                    </div>
                    <span className="font-label-sm text-[8px] text-on-surface font-semibold leading-tight">GRAD-CAM</span>
                    <span className="text-on-surface-variant font-mono text-[7px] leading-none">Attention</span>
                  </div>
                </div>

                <div className="pt-space-xs mt-space-xs flex items-center justify-between text-on-surface-variant font-mono text-[10px]">
                  <span>HOOK: layer4[-1]</span>
                  <span className="text-primary-container">16-CLASS FRESH / ROTTEN</span>
                </div>
              </div>

              {/* Academic Prototype Disclosure Card */}
              <div className="bg-surface-container-lowest p-space-md rounded-sm flex flex-col gap-space-xs shadow-sm border border-surface-container-highest/40">
                <div className="flex items-center gap-space-xs text-secondary">
                  <span className="material-symbols-outlined text-[16px]">info</span>
                  <span className="font-label-sm text-label-sm uppercase tracking-widest font-semibold font-mono">
                    Model Scope Notice
                  </span>
                </div>
                <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                  {isExternalConnected ? (
                    <>
                      Connected to the local PyTorch <span className="text-primary font-mono font-medium">FruitAttentionCNN</span> (ResNet-50 + CBAM) service. It classifies Fresh/Rotten status across 8 fruit types and generates Grad-CAM attention overlays (not pixel defect masks).
                    </>
                  ) : isExternalOffline ? (
                    <>
                      External mode is configured in <span className="text-primary font-mono font-medium">.env.local</span>, but <span className="text-error font-mono">127.0.0.1:8000</span> is currently unreachable.
                    </>
                  ) : (
                    <>
                      Demo Fallback mode is active because no external model endpoint is configured. Scans are scored deterministically from image bytes and clearly tagged as demo fallback telemetry.
                    </>
                  )}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Shell>
  );
}
