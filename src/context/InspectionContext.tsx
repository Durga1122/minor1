"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { SEED_DEMO_SPECIMENS } from '@/lib/db/seedData';
import type { CultivarTaxon, InspectionMode, InspectionRecord, ScanCounts } from '@/types';

export const DEFAULT_SPECIMENS: InspectionRecord[] = SEED_DEMO_SPECIMENS;

export interface AnalysisRuntimeInfo {
  mode: 'external' | 'demo-fallback';
  isDemo: boolean;
  providerName: string;
  externalEndpointConfigured: boolean;
  externalServiceReachable?: boolean | null;
  weightsLoaded?: boolean | null;
}

interface InspectionContextType {
  records: InspectionRecord[];
  counts: ScanCounts;
  currentSpecimen: InspectionRecord;
  isLoadingRecords: boolean;
  recordsError: string | null;
  runtimeStatus: AnalysisRuntimeInfo | null;
  uploadedImage: string | null;
  uploadedFile: File | null;
  uploadedFileName: string | null;
  uploadedFileSize: string | null;
  uploadedDimensions: string | null;
  selectedTaxon: CultivarTaxon;
  inspectionMode: InspectionMode;
  sensitivityThreshold: number;
  selectedLayerHook: string;
  isAnalyzing: boolean;
  analysisProgress: number;
  analysisStage: string;
  uploadError: string | null;
  analysisError: string | null;
  setUploadError: (msg: string | null) => void;
  setAnalysisError: (msg: string | null) => void;
  setUploadedImage: (
    url: string | null,
    name?: string,
    size?: string,
    dims?: string,
    file?: File | null
  ) => void;
  setSelectedTaxon: (taxon: CultivarTaxon) => void;
  setInspectionMode: (mode: InspectionMode) => void;
  setSensitivityThreshold: (val: number) => void;
  setSelectedLayerHook: (hook: string) => void;
  setCurrentSpecimen: (specimen: InspectionRecord) => void;
  refreshRecords: () => Promise<void>;
  loadScanById: (id: string) => Promise<{ scan: InspectionRecord | null; error?: string }>;
  deleteScanById: (id: string) => Promise<boolean>;
  runAnalysis: (onComplete?: (scan: InspectionRecord) => void) => Promise<void>;
  clearImage: () => void;
}

const InspectionContext = createContext<InspectionContextType | undefined>(undefined);

export const InspectionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [records, setRecords] = useState<InspectionRecord[]>(DEFAULT_SPECIMENS);
  const [counts, setCounts] = useState<ScanCounts>({
    total: DEFAULT_SPECIMENS.length,
    passed: DEFAULT_SPECIMENS.filter((r) => r.status === 'passed').length,
    culled: DEFAULT_SPECIMENS.filter((r) => r.status === 'culled').length,
    processing: DEFAULT_SPECIMENS.filter((r) => r.status === 'processing').length,
    pending: DEFAULT_SPECIMENS.filter((r) => r.status === 'pending').length,
  });
  const [currentSpecimen, setCurrentSpecimen] = useState<InspectionRecord>(DEFAULT_SPECIMENS[0]);
  const [isLoadingRecords, setIsLoadingRecords] = useState<boolean>(true);
  const [recordsError, setRecordsError] = useState<string | null>(null);
  const [runtimeStatus, setRuntimeStatus] = useState<AnalysisRuntimeInfo | null>(null);

  const [uploadedImage, setUploadedImageState] = useState<string | null>(null);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [uploadedFileSize, setUploadedFileSize] = useState<string | null>(null);
  const [uploadedDimensions, setUploadedDimensions] = useState<string | null>(null);

  const [selectedTaxon, setSelectedTaxon] = useState<CultivarTaxon>('apple');
  const [inspectionMode, setInspectionMode] = useState<InspectionMode>('full');
  const [sensitivityThreshold, setSensitivityThreshold] = useState<number>(85);
  const [selectedLayerHook, setSelectedLayerHook] = useState<string>('conv5_block3_out');

  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [analysisProgress, setAnalysisProgress] = useState<number>(0);
  const [analysisStage, setAnalysisStage] = useState<string>('');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [analysisError, setAnalysisError] = useState<string | null>(null);

  const refreshRecords = useCallback(async () => {
    setIsLoadingRecords(true);
    setRecordsError(null);
    try {
      const response = await fetch('/api/scans', { cache: 'no-store' });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to load scan history from server.');
      }
      if (Array.isArray(data.scans)) {
        setRecords(data.scans);
        if (data.counts) setCounts(data.counts);
        if (data.runtime) setRuntimeStatus(data.runtime);
        if (data.scans.length > 0) {
          setCurrentSpecimen((prev) => {
            const matched = data.scans.find((s: InspectionRecord) => s.id === prev.id);
            return matched || data.scans[0];
          });
        }
      }
    } catch (error) {
      setRecordsError(
        error instanceof Error ? error.message : 'Unable to reach scan history API.'
      );
    } finally {
      setIsLoadingRecords(false);
    }
  }, []);

  useEffect(() => {
    void refreshRecords();
  }, [refreshRecords]);

  const setUploadedImage = (
    url: string | null,
    name?: string,
    size?: string,
    dims?: string,
    file?: File | null
  ) => {
    setUploadedImageState(url);
    setUploadedFileName(name ?? null);
    setUploadedFileSize(size ?? null);
    setUploadedDimensions(dims ?? null);
    if (file !== undefined) {
      setUploadedFile(file);
    }
    setUploadError(null);
    setAnalysisError(null);
  };

  const clearImage = () => {
    setUploadedImageState(null);
    setUploadedFile(null);
    setUploadedFileName(null);
    setUploadedFileSize(null);
    setUploadedDimensions(null);
    setUploadError(null);
    setAnalysisError(null);
  };

  const loadScanById = useCallback(async (id: string) => {
    try {
      const response = await fetch(`/api/scans/${encodeURIComponent(id)}`, {
        cache: 'no-store',
      });
      const data = await response.json();
      if (!response.ok || !data.scan) {
        return { scan: null, error: data.error || `Scan "${id}" could not be found.` };
      }
      setCurrentSpecimen(data.scan);
      return { scan: data.scan as InspectionRecord };
    } catch (error) {
      return {
        scan: null,
        error: error instanceof Error ? error.message : 'Failed to retrieve saved scan.',
      };
    }
  }, []);

  const deleteScanById = useCallback(
    async (id: string) => {
      try {
        const response = await fetch(`/api/scans/${encodeURIComponent(id)}`, {
          method: 'DELETE',
        });
        if (!response.ok) {
          return false;
        }
        await refreshRecords();
        return true;
      } catch {
        return false;
      }
    },
    [refreshRecords]
  );

  const runAnalysis = async (onComplete?: (scan: InspectionRecord) => void) => {
    setAnalysisError(null);
    setUploadError(null);

    if (!uploadedFile) {
      setAnalysisError(
        'Please upload a fruit image (JPG, PNG, or WebP) or click "Load Demo Sample" before running analysis.'
      );
      return;
    }

    setIsAnalyzing(true);
    setAnalysisProgress(15);
    setAnalysisStage('01 // Uploading & Validating Image Payload');

    const stageTimer1 = setTimeout(() => {
      setAnalysisProgress(45);
      setAnalysisStage('02 // Running Surface Inspection & Feature Extraction');
    }, 250);

    const stageTimer2 = setTimeout(() => {
      setAnalysisProgress(75);
      setAnalysisStage('03 // Saving Scan Telemetry to Local SQLite');
    }, 550);

    try {
      const formData = new FormData();
      formData.append('image', uploadedFile);
      formData.append('taxon', selectedTaxon);
      formData.append('inspectionMode', inspectionMode);
      formData.append('sensitivityThreshold', String(sensitivityThreshold));
      formData.append('layerHook', selectedLayerHook);

      const response = await fetch('/api/scans', {
        method: 'POST',
        body: formData,
      });

      const payload = await response.json().catch(() => ({}));

      if (!response.ok || !payload.scan) {
        throw new Error(
          payload.error || `Analysis failed with HTTP ${response.status}.`
        );
      }

      const savedScan = payload.scan as InspectionRecord;
      if (payload.runtime) {
        setRuntimeStatus(payload.runtime);
      }

      setAnalysisProgress(100);
      setAnalysisStage('04 // Scan Saved & Ready for Inspection');

      setRecords((prev) => [savedScan, ...prev.filter((r) => r.id !== savedScan.id)]);
      setCounts((prev) => ({
        total: prev.total + 1,
        passed: prev.passed + (savedScan.status === 'passed' ? 1 : 0),
        culled: prev.culled + (savedScan.status === 'culled' ? 1 : 0),
        processing: prev.processing + (savedScan.status === 'processing' ? 1 : 0),
        pending: prev.pending + (savedScan.status === 'pending' ? 1 : 0),
      }));
      setCurrentSpecimen(savedScan);
      setIsAnalyzing(false);

      if (onComplete) {
        onComplete(savedScan);
      }
    } catch (error) {
      setIsAnalyzing(false);
      setAnalysisProgress(0);
      setAnalysisStage('');
      setAnalysisError(
        error instanceof Error
          ? error.message
          : 'Analysis request failed. Please verify the image and try again.'
      );
    } finally {
      clearTimeout(stageTimer1);
      clearTimeout(stageTimer2);
    }
  };

  return (
    <InspectionContext.Provider
      value={{
        records,
        counts,
        currentSpecimen,
        isLoadingRecords,
        recordsError,
        runtimeStatus,
        uploadedImage,
        uploadedFile,
        uploadedFileName,
        uploadedFileSize,
        uploadedDimensions,
        selectedTaxon,
        inspectionMode,
        sensitivityThreshold,
        selectedLayerHook,
        isAnalyzing,
        analysisProgress,
        analysisStage,
        uploadError,
        analysisError,
        setUploadError,
        setAnalysisError,
        setUploadedImage,
        setSelectedTaxon,
        setInspectionMode,
        setSensitivityThreshold,
        setSelectedLayerHook,
        setCurrentSpecimen,
        refreshRecords,
        loadScanById,
        deleteScanById,
        runAnalysis,
        clearImage,
      }}
    >
      {children}
    </InspectionContext.Provider>
  );
};

export const useInspection = () => {
  const context = useContext(InspectionContext);
  if (!context) {
    throw new Error('useInspection must be used within an InspectionProvider');
  }
  return context;
};
