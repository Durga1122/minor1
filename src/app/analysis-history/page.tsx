"use client";

import React, { useState, useEffect, useMemo, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Shell } from '@/components/Shell';
import { useInspection } from '@/context/InspectionContext';
import { InspectionRecord } from '@/types';

function AnalysisHistoryContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialSearch = searchParams.get('search') || '';

  const {
    records,
    currentSpecimen,
    setCurrentSpecimen,
    isLoadingRecords,
    recordsError,
    deleteScanById,
    refreshRecords,
  } = useInspection();

  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [selectedCultivar, setSelectedCultivar] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [selectedRow, setSelectedRow] = useState<InspectionRecord | null>(
    currentSpecimen || records[0] || null
  );
  const [currentPage, setCurrentPage] = useState(1);
  const [clockTime, setClockTime] = useState("2024-10-24 14:32:09 UTC");
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const yr = now.getUTCFullYear();
      const mo = String(now.getUTCMonth() + 1).padStart(2, '0');
      const da = String(now.getUTCDate()).padStart(2, '0');
      const hr = String(now.getUTCHours()).padStart(2, '0');
      const mi = String(now.getUTCMinutes()).padStart(2, '0');
      const se = String(now.getUTCSeconds()).padStart(2, '0');
      setClockTime(`${yr}-${mo}-${da} ${hr}:${mi}:${se} UTC`);
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Filter records
  const filteredRecords = useMemo(() => {
    return records.filter((item) => {
      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesQ =
          item.specimenId.toLowerCase().includes(q) ||
          item.cultivar.toLowerCase().includes(q) ||
          item.scientificName.toLowerCase().includes(q) ||
          item.defectType.toLowerCase().includes(q);
        if (!matchesQ) return false;
      }
      // Cultivar / Fruit filter
      if (selectedCultivar !== 'all') {
        const needle = selectedCultivar.toLowerCase();
        if (
          !item.cultivar.toLowerCase().includes(needle) &&
          !item.taxon.toLowerCase().includes(needle)
        ) {
          return false;
        }
      }
      // Status filter
      if (selectedStatus !== 'all') {
        if (selectedStatus === 'defect' && item.status !== 'culled') return false;
        if (selectedStatus === 'export' && item.status !== 'passed') return false;
        if (selectedStatus === 'pending' && item.status !== 'pending') return false;
      }
      return true;
    });
  }, [records, searchQuery, selectedCultivar, selectedStatus]);

  const handleExportCSV = () => {
    const headers = "SpecimenID,Cultivar,ScientificName,Grade,Status,DefectType,Confidence,Timestamp,IoU\n";
    const rows = filteredRecords
      .map(
        (r) =>
          `"${r.specimenId}","${r.cultivar}","${r.scientificName}","${r.grade}","${r.status}","${r.defectType}",${(r.confidence * 100).toFixed(1)}%,"${r.timestamp}",${r.iou ?? 'N/A'}`
      )
      .join("\n");
    const blob = new Blob([headers + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `fruitsight_archive_export_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleInspectRow = (item: InspectionRecord) => {
    setCurrentSpecimen(item);
    router.push(`/analysis-results?id=${encodeURIComponent(item.id)}`);
  };

  const activeSelectedRow = useMemo(() => {
    if (selectedRow) {
      const updated = records.find((r) => r.id === selectedRow.id);
      if (updated) return updated;
    }
    return filteredRecords[0] || records[0] || null;
  }, [selectedRow, records, filteredRecords]);

  const handleDeleteSelected = async () => {
    if (!activeSelectedRow || isDeleting) return;
    setIsDeleting(true);
    await deleteScanById(activeSelectedRow.id);
    setSelectedRow(null);
    setIsDeleting(false);
  };

  const passedCount = records.filter((r) => r.status === 'passed').length;
  const culledCount = records.filter((r) => r.status === 'culled' || r.status === 'processing').length;
  const pendingCount = records.filter((r) => r.status === 'pending').length;
  const passedPct = records.length > 0 ? ((passedCount / records.length) * 100).toFixed(1) : '0.0';
  const culledPct = records.length > 0 ? ((culledCount / records.length) * 100).toFixed(1) : '0.0';

  return (
    <Shell>
      <div className="relative w-full px-space-lg py-space-lg min-h-screen">
        <div className="flex flex-col w-full gap-space-lg">
          {/* Top Academic Diagnostic Strip */}
          <div className="flex items-center justify-between px-space-md py-space-xs bg-surface-container-lowest rounded-sm shadow-sm border border-surface-container-highest/40 font-mono">
            <div className="flex items-center gap-space-sm">
              <span className="w-2 h-2 rounded-full bg-primary-container shadow-[0_0_8px_rgba(200,241,105,0.8)] animate-pulse"></span>
              <span className="font-label-sm text-label-sm text-primary-container uppercase tracking-widest font-semibold">
                Repository Archive
              </span>
              <span className="text-outline-variant font-label-sm">//</span>
              <span className="font-label-sm text-[9.5px] text-on-surface-variant uppercase tracking-wider">
                Synthetic Inference Cache • Demo Batch #GA-2024-09B
              </span>
            </div>
            <div className="flex items-center gap-space-md font-label-sm text-[9px]">
              <span className="text-on-surface-variant uppercase">
                Index Node: <strong className="text-secondary font-mono">LOD-FS-EU-08</strong>
              </span>
              <span className="text-outline-variant">|</span>
              <span className="text-on-surface-variant uppercase">
                Buffer State: <span className="text-secondary-fixed">Synchronized</span>
              </span>
            </div>
          </div>

          {/* Header & Taxonomy Block */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-space-md">
            <div className="flex flex-col gap-space-xs">
              <div className="flex items-center gap-space-xs font-mono">
                <span className="font-label-sm text-label-sm text-secondary tracking-widest uppercase font-semibold">
                  Telemetry Log
                </span>
                <span className="font-label-sm text-label-sm text-on-surface-variant">•</span>
                <span className="font-label-sm text-[9.5px] text-on-surface-variant uppercase">
                  Historical Evaluations
                </span>
              </div>
              <h1 className="font-headline-xl text-headline-xl text-primary tracking-tight">
                Every inspection. One archive.
              </h1>
              <p className="font-body-md text-body-md text-on-surface-variant max-w-2xl">
                Explore fruit inspection records, cross-examine neural attention activations, and audit algorithmic grade classification telemetry across demonstration batches.
              </p>
            </div>
            <div className="flex items-center gap-space-sm self-start md:self-auto font-mono">
              <div className="px-space-sm py-space-xs bg-surface-container-low rounded-sm text-right border border-surface-container-highest/40">
                <div className="font-label-sm text-[8.5px] text-on-surface-variant uppercase">Evaluation Clock</div>
                <div className="font-label-md text-label-md text-primary font-mono">{clockTime}</div>
              </div>
            </div>
          </div>

          {recordsError && (
            <div className="bg-error-container/60 border border-error/40 text-on-error-container px-space-md py-space-xs rounded-sm flex items-center justify-between font-mono text-[11px]">
              <span>Failed to sync scan archive: {recordsError}</span>
              <button
                type="button"
                onClick={() => void refreshRecords()}
                className="underline uppercase font-bold cursor-pointer"
              >
                Retry
              </button>
            </div>
          )}

          {/* Summary Telemetry Row: 4 Metric Bento Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-md">
            {/* Card 1 */}
            <div className="bg-surface-container-low p-space-md rounded-sm relative flex flex-col justify-between shadow-sm border border-surface-container-highest/40">
              <div className="flex items-center justify-between mb-space-sm font-mono">
                <span className="font-label-sm text-[9.5px] text-on-surface-variant uppercase tracking-wider font-semibold">
                  Total Inspections
                </span>
                <span className="material-symbols-outlined text-secondary text-[18px]">inventory_2</span>
              </div>
              <div className="flex items-baseline gap-space-xs">
                <span className="font-headline-lg text-headline-lg text-primary">{records.length}</span>
                <span className="font-label-sm text-label-sm text-secondary uppercase font-mono">Specimens</span>
              </div>
              <div className="mt-space-sm flex items-center justify-between pt-space-xs bg-surface-container-lowest/60 px-space-xs py-[2px] rounded-sm font-mono text-[9px]">
                <span className="text-on-surface-variant">Inference Pool</span>
                <span className="text-primary-container font-semibold">Synthetic Set #09</span>
              </div>
            </div>

            {/* Card 2 */}
            <div className="bg-surface-container-low p-space-md rounded-sm relative flex flex-col justify-between shadow-sm border border-surface-container-highest/40">
              <div className="flex items-center justify-between mb-space-sm font-mono">
                <span className="font-label-sm text-[9.5px] text-on-surface-variant uppercase tracking-wider font-semibold">
                  Healthy Grade A
                </span>
                <span className="material-symbols-outlined text-primary-container text-[18px]">verified</span>
              </div>
              <div className="flex items-baseline gap-space-xs">
                <span className="font-headline-lg text-headline-lg text-primary-container">
                  {passedCount}
                </span>
                <span className="font-label-sm text-label-sm text-primary-container/80 uppercase font-mono">Units</span>
              </div>
              <div className="mt-space-sm flex items-center justify-between pt-space-xs bg-surface-container-lowest/60 px-space-xs py-[2px] rounded-sm font-mono text-[9px]">
                <span className="text-on-surface-variant">Export Grade</span>
                <span className="text-secondary-fixed font-semibold">
                  {passedPct}% Commercial
                </span>
              </div>
            </div>

            {/* Card 3 */}
            <div className="bg-surface-container-low p-space-md rounded-sm relative flex flex-col justify-between shadow-sm border border-surface-container-highest/40">
              <div className="flex items-center justify-between mb-space-sm font-mono">
                <span className="font-label-sm text-[9.5px] text-on-surface-variant uppercase tracking-wider font-semibold">
                  Defect Detections
                </span>
                <span className="material-symbols-outlined text-error text-[18px]">warning</span>
              </div>
              <div className="flex items-baseline gap-space-xs">
                <span className="font-headline-lg text-headline-lg text-error">
                  {culledCount}
                </span>
                <span className="font-label-sm text-label-sm text-error/80 uppercase font-mono">Culled</span>
              </div>
              <div className="mt-space-sm flex items-center justify-between pt-space-xs bg-surface-container-lowest/60 px-space-xs py-[2px] rounded-sm font-mono text-[9px]">
                <span className="text-on-surface-variant">Rejection Ratio</span>
                <span className="text-error font-semibold">
                  {culledPct}% Sub-standard
                </span>
              </div>
            </div>

            {/* Card 4 */}
            <div className="bg-surface-container-low p-space-md rounded-sm relative flex flex-col justify-between shadow-sm border border-surface-container-highest/40">
              <div className="flex items-center justify-between mb-space-sm font-mono">
                <span className="font-label-sm text-[9.5px] text-on-surface-variant uppercase tracking-wider font-semibold">
                  Pending Review
                </span>
                <span className="material-symbols-outlined text-secondary text-[18px]">pending_actions</span>
              </div>
              <div className="flex items-baseline gap-space-xs">
                <span className="font-headline-lg text-headline-lg text-secondary">
                  {String(pendingCount).padStart(2, '0')}
                </span>
                <span className="font-label-sm text-label-sm text-secondary/80 uppercase font-mono">Queued</span>
              </div>
              <div className="mt-space-sm flex items-center justify-between pt-space-xs bg-surface-container-lowest/60 px-space-xs py-[2px] rounded-sm font-mono text-[9px]">
                <span className="text-on-surface-variant">Agronomist Triage</span>
                <span className="text-secondary font-medium">Audit Mandatory</span>
              </div>
            </div>
          </div>

          {/* Interactive Query, Filter & Action Bar */}
          <div className="bg-surface-container-low p-space-md rounded-sm shadow-sm flex flex-col lg:flex-row gap-space-md items-stretch lg:items-center justify-between border border-surface-container-highest/40 font-mono">
            {/* Search Input */}
            <div className="flex flex-1 items-center gap-space-sm bg-surface-container-lowest px-space-sm py-space-xs rounded-sm border border-outline-variant/30">
              <span className="material-symbols-outlined text-on-surface-variant text-[18px]">search</span>
              <input
                id="archive-search"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search specimen ID (#GA-2024...), taxon, cultivar, or defect signature..."
                className="bg-transparent w-full text-on-surface font-body-sm text-body-sm placeholder:text-on-surface-variant/40 focus:outline-none"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="font-label-sm text-[8px] text-on-surface-variant/60 uppercase hover:text-on-surface cursor-pointer"
                >
                  ESC TO CLEAR
                </button>
              )}
            </div>

            {/* Filter controls */}
            <div className="flex flex-wrap items-center gap-space-sm">
              {/* Filter 1: Cultivar */}
              <div className="flex items-center gap-space-xs bg-surface-container-lowest px-space-sm py-space-xs rounded-sm border border-outline-variant/30">
                <span className="font-label-sm text-[9px] text-on-surface-variant uppercase">Cultivar:</span>
                <select
                  value={selectedCultivar}
                  onChange={(e) => setSelectedCultivar(e.target.value)}
                  className="bg-transparent text-secondary font-label-sm text-label-sm focus:outline-none cursor-pointer"
                >
                  <option className="bg-surface-container-low text-on-surface" value="all">All Fruits & Cultivars</option>
                  <option className="bg-surface-container-low text-on-surface" value="apple">Apple (Malus)</option>
                  <option className="bg-surface-container-low text-on-surface" value="banana">Banana (Musa)</option>
                  <option className="bg-surface-container-low text-on-surface" value="grape">Grape (Vitis)</option>
                  <option className="bg-surface-container-low text-on-surface" value="guava">Guava (Psidium)</option>
                  <option className="bg-surface-container-low text-on-surface" value="jujube">Jujube (Ziziphus)</option>
                  <option className="bg-surface-container-low text-on-surface" value="orange">Orange (Citrus)</option>
                  <option className="bg-surface-container-low text-on-surface" value="pomegranate">Pomegranate (Punica)</option>
                  <option className="bg-surface-container-low text-on-surface" value="strawberry">Strawberry (Fragaria)</option>
                </select>
              </div>

              {/* Filter 2: Grade Status */}
              <div className="flex items-center gap-space-xs bg-surface-container-lowest px-space-sm py-space-xs rounded-sm border border-outline-variant/30">
                <span className="font-label-sm text-[9px] text-on-surface-variant uppercase">Status:</span>
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="bg-transparent text-secondary font-label-sm text-label-sm focus:outline-none cursor-pointer"
                >
                  <option className="bg-surface-container-low text-on-surface" value="all">All Statuses</option>
                  <option className="bg-surface-container-low text-on-surface" value="defect">Flagged Defect (Grade B/C)</option>
                  <option className="bg-surface-container-low text-on-surface" value="export">Grade A Commercial Export</option>
                  <option className="bg-surface-container-low text-on-surface" value="pending">Pending Agronomic Review</option>
                </select>
              </div>

              {/* Filter 3: Date Range */}
              <div className="flex items-center gap-space-xs bg-surface-container-lowest px-space-sm py-space-xs rounded-sm border border-outline-variant/30">
                <span className="material-symbols-outlined text-secondary text-[16px]">calendar_today</span>
                <span className="font-label-sm text-[9px] text-on-surface">Today (Oct 24)</span>
              </div>

              {/* Action: Export CSV */}
              <button
                onClick={handleExportCSV}
                className="flex items-center gap-space-xs px-space-sm py-space-xs bg-surface-container hover:bg-surface-container-high transition-colors text-primary rounded-sm text-label-sm font-label-sm uppercase font-semibold cursor-pointer border border-surface-container-highest/60"
              >
                <span className="material-symbols-outlined text-[16px] text-primary-container">file_download</span>
                Export CSV
              </button>
            </div>
          </div>

          {/* Main Grid: Rich Inspection Table (8 cols) + Side Preview Drawer (4 cols) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
            {/* Table Container (8 Cols) */}
            <div className="lg:col-span-8 bg-surface-container-low rounded-sm shadow-sm overflow-hidden flex flex-col border border-surface-container-highest/40">
              <div className="px-space-md py-space-sm bg-surface-container-lowest flex items-center justify-between border-b border-surface-container-highest/30 font-mono">
                <div className="flex items-center gap-space-xs">
                  <span className="font-headline-sm text-headline-sm text-primary">Inference Stream Archive</span>
                  <span className="px-space-xs py-[2px] bg-surface-container text-label-sm font-label-sm text-secondary-fixed rounded-sm uppercase tracking-wider">
                    {filteredRecords.length} Records Rendered
                  </span>
                </div>
                <div className="flex items-center gap-space-sm">
                  <span className="font-label-sm text-[9.5px] text-on-surface-variant uppercase">
                    Resolution: <strong>2048×2048 Hyperspec</strong>
                  </span>
                </div>
              </div>

              {/* Table Component */}
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-surface-container-lowest/80 text-on-surface-variant font-label-sm text-[9.5px] uppercase tracking-wider font-mono border-b border-surface-container-highest/30">
                      <th className="py-space-xs px-space-sm">01 // Specimen ID</th>
                      <th className="py-space-xs px-space-sm">02 // RGB Crop</th>
                      <th className="py-space-xs px-space-sm">03 // Taxon & Cultivar</th>
                      <th className="py-space-xs px-space-sm">04 // Pred. Grade</th>
                      <th className="py-space-xs px-space-sm">05 // Saliency / Subtype</th>
                      <th className="py-space-xs px-space-sm">06 // Timestamp (UTC)</th>
                      <th className="py-space-xs px-space-sm text-right">07 // Action</th>
                    </tr>
                  </thead>
                  <tbody className="font-body-sm text-body-sm divide-y-0" id="inspection-table-body">
                    {filteredRecords.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-space-lg px-space-md text-center text-on-surface-variant font-mono">
                          {isLoadingRecords ? 'Loading saved scans from SQLite...' : 'No saved scans match the active filters.'}
                        </td>
                      </tr>
                    ) : (
                      filteredRecords.map((item) => {
                        const isSelected = activeSelectedRow?.id === item.id;
                        return (
                          <tr
                            key={item.id}
                            onClick={() => setSelectedRow(item)}
                            className={`transition-colors cursor-pointer border-b border-surface-container-highest/20 ${
                              isSelected
                                ? "bg-surface-container-high/80 border-l-2 border-l-primary-fixed"
                                : "bg-surface-container-low hover:bg-surface-container-high/40"
                            }`}
                          >
                            {/* 01 Specimen ID */}
                            <td className="py-space-sm px-space-sm font-mono font-medium text-primary-container">
                              <div className="flex items-center gap-space-xs">
                                <span className={`w-1.5 h-1.5 rounded-full ${
                                  item.status === 'culled' ? 'bg-error' : 'bg-primary-container'
                                }`}></span>
                                <span>{item.specimenId}</span>
                                <span className="text-[8px] px-1 py-[1px] rounded bg-surface-container-lowest text-on-surface-variant">
                                  {item.isDemo === false ? 'MODEL' : 'DEMO'}
                                </span>
                              </div>
                            </td>

                            {/* 02 RGB Crop */}
                            <td className="py-space-sm px-space-sm">
                              <div className="w-10 h-10 rounded-sm bg-surface-container-lowest overflow-hidden relative shadow-inner border border-outline-variant/30">
                                <img
                                  src={item.imageUrl}
                                  alt={item.cultivar}
                                  className="w-full h-full object-cover"
                                />
                                <div className="absolute inset-0 bg-primary-container/10 pointer-events-none"></div>
                              </div>
                            </td>

                            {/* 03 Taxon & Cultivar */}
                            <td className="py-space-sm px-space-sm">
                              <div className="font-label-md text-label-md text-primary font-sans">{item.cultivar}</div>
                              <div className="font-label-sm text-[9px] text-on-surface-variant italic font-serif">
                                {item.scientificName}
                              </div>
                            </td>

                            {/* 04 Pred Grade */}
                            <td className="py-space-sm px-space-sm font-mono">
                              <span className={`inline-flex items-center gap-space-xs px-space-xs py-[2px] rounded-sm font-label-sm text-[9px] uppercase font-semibold ${
                                item.status === 'culled'
                                  ? "bg-error-container/60 text-error"
                                  : "bg-secondary-container/60 text-secondary-fixed"
                              }`}>
                                <span className={`w-1 h-1 rounded-full ${item.status === 'culled' ? 'bg-error' : 'bg-secondary-fixed'}`}></span>
                                {item.grade}
                              </span>
                            </td>

                            {/* 05 Saliency / Subtype */}
                            <td className="py-space-sm px-space-sm">
                              <div className="font-label-sm text-label-sm text-on-surface font-sans">{item.defectType}</div>
                              <div className="font-mono text-[9px] text-secondary">
                                {item.centroid || (item.gradcamUrl ? 'Grad-CAM Saved' : 'Classifier Only')} • {(item.confidence * 100).toFixed(1)}%
                              </div>
                            </td>

                            {/* 06 Timestamp */}
                            <td className="py-space-sm px-space-sm font-mono text-on-surface-variant text-[9.5px]">
                              {item.timestamp}
                            </td>

                            {/* 07 Action */}
                            <td className="py-space-sm px-space-sm text-right font-mono">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleInspectRow(item);
                                }}
                                className="inline-flex items-center gap-[2px] font-label-sm text-label-sm text-primary-container hover:underline uppercase font-semibold cursor-pointer"
                              >
                                Inspect <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination & Storage Telemetry Strip */}
              <div className="p-space-sm bg-surface-container-lowest flex flex-col sm:flex-row items-center justify-between gap-space-sm border-t border-surface-container-highest/30 font-mono">
                <div className="flex items-center gap-space-xs font-label-sm text-[9.5px] text-on-surface-variant">
                  <span>
                    Showing <strong className="text-on-surface">1–{filteredRecords.length}</strong> of{" "}
                    <strong className="text-on-surface">{records.length}</strong> records
                  </span>
                  <span className="text-outline-variant">|</span>
                  <span className="text-secondary">Demo Cache Allocated 48.2 MB</span>
                </div>
                <div className="flex items-center gap-space-xs font-label-sm text-label-sm">
                  <button
                    onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                    className="px-space-xs py-1 bg-surface-container rounded-sm text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer border border-surface-container-highest/40"
                  >
                    Prev
                  </button>
                  <button className="px-space-sm py-1 bg-primary-container text-on-primary font-semibold rounded-sm">
                    {currentPage}
                  </button>
                  <button
                    onClick={() => setCurrentPage(currentPage + 1)}
                    className="px-space-xs py-1 bg-surface-container rounded-sm text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer border border-surface-container-highest/40"
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>

            {/* Side Preview Drawer / Telemetry Dock (4 Cols) */}
            <div className="lg:col-span-4 flex flex-col gap-space-md">
              {/* Primary Inspection Dossier Card */}
              {activeSelectedRow ? (
                <div className="bg-surface-container-low p-space-md rounded-sm shadow-xl flex flex-col gap-space-md border border-surface-container-highest/50">
                  <div className="flex items-center justify-between pb-space-xs border-b border-surface-container-highest/30 font-mono">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-primary-container text-[18px]">dvr</span>
                      <span className="font-headline-sm text-headline-sm text-primary font-sans">Inspection Dossier</span>
                    </div>
                    <span className="font-label-sm text-label-sm text-primary-container font-bold">
                      {activeSelectedRow.specimenId}
                    </span>
                  </div>

                  {/* Preview Image with Scan Line */}
                  <div className="relative w-full aspect-[4/3] rounded bg-surface-container-lowest overflow-hidden border border-outline-variant/30 flex items-center justify-center">
                    <img
                      src={activeSelectedRow.imageUrl}
                      alt={activeSelectedRow.cultivar}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-surface-container-lowest/80 via-transparent to-surface-container-lowest/30 pointer-events-none"></div>

                    {/* Corner Brackets */}
                    <div className="absolute inset-2 pointer-events-none">
                      <span className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-primary-container"></span>
                      <span className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-primary-container"></span>
                      <span className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-primary-container"></span>
                      <span className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-primary-container"></span>
                    </div>

                    {/* Status Overlay Badge */}
                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between font-mono">
                      <span className={`px-2 py-0.5 rounded font-label-sm text-[9px] uppercase font-bold ${
                        activeSelectedRow.status === 'culled'
                          ? 'bg-error-container text-error'
                          : 'bg-secondary-container text-primary-fixed'
                      }`}>
                        {activeSelectedRow.grade}
                      </span>
                      <span className="font-label-sm text-[9px] text-on-surface bg-surface-container-lowest/80 px-1.5 py-0.5 rounded">
                        {activeSelectedRow.isDemo === false ? 'External AI' : 'Demo Fallback'}
                      </span>
                    </div>
                  </div>

                  {/* Telemetry Grid */}
                  <div className="grid grid-cols-2 gap-space-xs font-mono text-[9px]">
                    <div className="bg-surface-container p-2 rounded flex flex-col gap-0.5">
                      <span className="text-on-surface-variant uppercase">Confidence</span>
                      <span className="font-label-md text-label-md text-primary-container font-bold">
                        {(activeSelectedRow.confidence * 100).toFixed(1)}%
                      </span>
                    </div>
                    <div className="bg-surface-container p-2 rounded flex flex-col gap-0.5">
                      <span className="text-on-surface-variant uppercase">Centroid Coord</span>
                      <span className="font-label-md text-label-md text-secondary font-bold">
                        {activeSelectedRow.centroid || 'N/A (Classifier)'}
                      </span>
                    </div>
                    <div className="bg-surface-container p-2 rounded flex flex-col gap-0.5">
                      <span className="text-on-surface-variant uppercase">Layer Hook</span>
                      <span className="font-label-md text-label-md text-on-surface font-bold">
                        {activeSelectedRow.layerHook}
                      </span>
                    </div>
                    <div className="bg-surface-container p-2 rounded flex flex-col gap-0.5">
                      <span className="text-on-surface-variant uppercase">
                        {activeSelectedRow.saliencyPeak != null ? 'Saliency Peak' : 'Grad-CAM Map'}
                      </span>
                      <span className="font-label-md text-label-md text-primary-fixed font-bold">
                        {activeSelectedRow.saliencyPeak != null
                          ? `${activeSelectedRow.saliencyPeak} λ`
                          : activeSelectedRow.gradcamUrl
                            ? 'Saved Overlay'
                            : 'N/A'}
                      </span>
                    </div>
                  </div>

                  {/* Pathology Summary Notes */}
                  <div className="p-space-sm bg-surface-container-lowest rounded flex flex-col gap-1 border border-surface-container-highest/40 font-mono">
                    <span className="font-label-sm text-[9px] text-secondary font-bold uppercase">
                      Agronomic Pathology Notes
                    </span>
                    <p className="font-body-sm text-[11px] text-on-surface-variant font-sans leading-relaxed">
                      {activeSelectedRow.notes || "Specimen passed multi-angle convolutional attention filter with no anomalous surface lesion detected."}
                    </p>
                  </div>

                  {/* Action CTA */}
                  <div className="flex gap-space-xs font-mono">
                    <button
                      onClick={() => handleInspectRow(activeSelectedRow)}
                      className="flex-1 bg-primary-container hover:bg-primary-fixed-dim text-on-primary py-space-xs px-space-md font-label-md text-label-md font-bold uppercase tracking-wider flex items-center justify-center gap-space-xs transition-all shadow-md group cursor-pointer"
                    >
                      <span>Open Full Analysis</span>
                      <span className="material-symbols-outlined text-[16px] transition-transform group-hover:translate-x-1">
                        arrow_forward
                      </span>
                    </button>
                    <button
                      type="button"
                      disabled={isDeleting}
                      onClick={() => void handleDeleteSelected()}
                      title="Delete saved scan"
                      className="px-space-sm py-space-xs bg-surface-container-high hover:bg-error-container text-on-surface-variant hover:text-error font-label-sm uppercase rounded transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <span className="material-symbols-outlined text-[16px]">delete</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bg-surface-container-low p-space-md rounded-sm border border-surface-container-highest/50 text-on-surface-variant font-mono text-[11px]">
                  Select a saved scan to inspect its dossier, or upload a new fruit image.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Shell>
  );
}

export default function AnalysisHistoryPage() {
  return (
    <Suspense fallback={<div className="p-8 text-on-surface">Loading archive...</div>}>
      <AnalysisHistoryContent />
    </Suspense>
  );
}
