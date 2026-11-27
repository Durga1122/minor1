import type {
  ClassProbability,
  CultivarTaxon,
  InspectionGrade,
  InspectionMode,
  InspectionStatus,
} from '@/types';

export interface FruitAnalysisRequest {
  imageBuffer: Buffer;
  mimeType: string;
  fileName: string;
  width: number;
  height: number;
  taxon: CultivarTaxon;
  inspectionMode: InspectionMode;
  sensitivityThreshold: number;
  layerHook: string;
}

export interface FruitAnalysisResult {
  cultivar: string;
  scientificName: string;
  predictedTaxon?: CultivarTaxon | null;
  predictedClass?: string | null;
  taxonIgnored?: boolean;
  grade: InspectionGrade;
  status: InspectionStatus;
  defectType: string;
  confidence: number;
  centroid: string | null;
  layerHook: string;
  iou: number | null;
  areaMm2: number | null;
  saliencyPeak: number | null;
  notes: string;
  isDemo: boolean;
  analysisProvider: string;
  modelLabel: string;
  latencyMs: number;
  classProbabilities: ClassProbability[];
  gradcamBase64?: string | null;
}

export interface FruitAnalysisProvider {
  readonly name: string;
  readonly isDemo: boolean;
  analyze(request: FruitAnalysisRequest): Promise<FruitAnalysisResult>;
}

export class AnalysisServiceError extends Error {
  readonly code: string;
  readonly statusCode: number;

  constructor(code: string, message: string, statusCode = 502) {
    super(message);
    this.name = 'AnalysisServiceError';
    this.code = code;
    this.statusCode = statusCode;
  }
}
