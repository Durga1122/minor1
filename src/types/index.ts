export type CultivarTaxon =
  | 'auto'
  | 'apple'
  | 'banana'
  | 'grape'
  | 'guava'
  | 'jujube'
  | 'orange'
  | 'pomegranate'
  | 'strawberry'
  | 'stone';
export type InspectionMode = 'full' | 'fast';

export type InspectionGrade =
  | 'Extra Fancy (Grade A)'
  | 'Culled (Grade B)'
  | 'Processing (Grade C)'
  | 'Pending Review';

export type InspectionStatus = 'passed' | 'culled' | 'processing' | 'pending';

export interface ClassProbability {
  label: string;
  probability: number;
}

export interface InspectionRecord {
  id: string;
  specimenId: string;
  cultivar: string;
  taxon: string;
  scientificName: string;
  imageUrl: string;
  gradcamUrl?: string | null;
  grade: InspectionGrade;
  status: InspectionStatus;
  defectType: string;
  confidence: number;
  timestamp: string;
  createdAt?: string;
  centroid?: string | null;
  layerHook: string;
  iou?: number | null;
  areaMm2?: number | null;
  saliencyPeak?: number | null;
  notes?: string;
  isCustomUpload?: boolean;
  isDemo?: boolean;
  analysisProvider?: string;
  modelLabel?: string;
  predictedClass?: string | null;
  taxonIgnored?: boolean;
  latencyMs?: number;
  fileName?: string;
  fileSizeBytes?: number;
  imageDimensions?: string;
  inspectionMode?: InspectionMode;
  sensitivityThreshold?: number;
  classProbabilities?: ClassProbability[];
}

export interface ScanCounts {
  total: number;
  passed: number;
  culled: number;
  processing: number;
  pending: number;
}
