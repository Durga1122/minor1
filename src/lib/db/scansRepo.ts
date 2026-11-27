import type {
  ClassProbability,
  InspectionGrade,
  InspectionMode,
  InspectionRecord,
  InspectionStatus,
  ScanCounts,
} from '@/types';
import { getDb } from './sqlite';

interface ScanRow {
  id: string;
  specimen_id: string;
  cultivar: string;
  taxon: string;
  scientific_name: string;
  image_url: string;
  image_filename: string | null;
  gradcam_url: string | null;
  gradcam_filename: string | null;
  grade: string;
  status: string;
  defect_type: string;
  confidence: number;
  timestamp: string;
  created_at: string;
  centroid: string | null;
  layer_hook: string;
  iou: number | null;
  area_mm2: number | null;
  saliency_peak: number | null;
  notes: string | null;
  is_custom_upload: number;
  is_demo: number;
  analysis_provider: string;
  model_label: string | null;
  predicted_class: string | null;
  taxon_ignored: number | null;
  latency_ms: number | null;
  file_name: string | null;
  file_size_bytes: number | null;
  image_dimensions: string | null;
  inspection_mode: string | null;
  sensitivity_threshold: number | null;
  class_probabilities_json: string | null;
}

function mapRowToRecord(row: ScanRow): InspectionRecord {
  let classProbabilities: ClassProbability[] | undefined;
  if (row.class_probabilities_json) {
    try {
      classProbabilities = JSON.parse(row.class_probabilities_json) as ClassProbability[];
    } catch {
      classProbabilities = undefined;
    }
  }

  return {
    id: row.id,
    specimenId: row.specimen_id,
    cultivar: row.cultivar,
    taxon: row.taxon,
    scientificName: row.scientific_name,
    imageUrl: row.image_url,
    gradcamUrl: row.gradcam_url ?? null,
    grade: row.grade as InspectionGrade,
    status: row.status as InspectionStatus,
    defectType: row.defect_type,
    confidence: row.confidence,
    timestamp: row.timestamp,
    createdAt: row.created_at,
    centroid: row.centroid ?? null,
    layerHook: row.layer_hook,
    iou: row.iou ?? null,
    areaMm2: row.area_mm2 ?? null,
    saliencyPeak: row.saliency_peak ?? null,
    notes: row.notes ?? undefined,
    isCustomUpload: Boolean(row.is_custom_upload),
    isDemo: Boolean(row.is_demo),
    analysisProvider: row.analysis_provider,
    modelLabel: row.model_label ?? undefined,
    predictedClass: row.predicted_class ?? null,
    taxonIgnored: Boolean(row.taxon_ignored),
    latencyMs: row.latency_ms ?? undefined,
    fileName: row.file_name ?? undefined,
    fileSizeBytes: row.file_size_bytes ?? undefined,
    imageDimensions: row.image_dimensions ?? undefined,
    inspectionMode: (row.inspection_mode as InspectionMode | null) ?? undefined,
    sensitivityThreshold: row.sensitivity_threshold ?? undefined,
    classProbabilities,
  };
}

export interface ListScansFilter {
  search?: string;
  cultivar?: string;
  status?: string;
  limit?: number;
  offset?: number;
}

export function listScans(filter: ListScansFilter = {}): {
  scans: InspectionRecord[];
  total: number;
  counts: ScanCounts;
} {
  const db = getDb();
  const whereClauses: string[] = [];
  const params: (string | number)[] = [];

  if (filter.search && filter.search.trim()) {
    const q = `%${filter.search.trim().toLowerCase()}%`;
    whereClauses.push(
      '(LOWER(specimen_id) LIKE ? OR LOWER(cultivar) LIKE ? OR LOWER(scientific_name) LIKE ? OR LOWER(defect_type) LIKE ?)'
    );
    params.push(q, q, q, q);
  }

  if (filter.cultivar && filter.cultivar !== 'all') {
    whereClauses.push('LOWER(cultivar) LIKE ?');
    params.push(`%${filter.cultivar.trim().toLowerCase()}%`);
  }

  if (filter.status && filter.status !== 'all') {
    if (filter.status === 'defect') {
      whereClauses.push("status IN ('culled', 'processing')");
    } else if (filter.status === 'export') {
      whereClauses.push("status = 'passed'");
    } else {
      whereClauses.push('status = ?');
      params.push(filter.status);
    }
  }

  const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';
  const limit = Math.min(Math.max(filter.limit ?? 100, 1), 500);
  const offset = Math.max(filter.offset ?? 0, 0);

  const rows = db
    .prepare(`SELECT * FROM scans ${whereSql} ORDER BY created_at DESC LIMIT ? OFFSET ?`)
    .all(...params, limit, offset) as unknown as ScanRow[];

  const totalRow = db
    .prepare(`SELECT COUNT(*) AS total FROM scans ${whereSql}`)
    .get(...params) as { total: number };

  const countRows = db
    .prepare('SELECT status, COUNT(*) AS count FROM scans GROUP BY status')
    .all() as Array<{ status: string; count: number }>;

  const counts: ScanCounts = {
    total: 0,
    passed: 0,
    culled: 0,
    processing: 0,
    pending: 0,
  };

  for (const row of countRows) {
    counts.total += row.count;
    if (row.status === 'passed') counts.passed = row.count;
    else if (row.status === 'culled') counts.culled = row.count;
    else if (row.status === 'processing') counts.processing = row.count;
    else if (row.status === 'pending') counts.pending = row.count;
  }

  return {
    scans: rows.map(mapRowToRecord),
    total: totalRow.total,
    counts,
  };
}

export function getScanById(idOrSpecimenId: string): InspectionRecord | null {
  const db = getDb();
  const row = db
    .prepare('SELECT * FROM scans WHERE id = ? OR specimen_id = ? LIMIT 1')
    .get(idOrSpecimenId, idOrSpecimenId) as unknown as ScanRow | undefined;
  return row ? mapRowToRecord(row) : null;
}

export function createScan(
  record: InspectionRecord,
  imageFilename?: string | null,
  gradcamFilename?: string | null
): InspectionRecord {
  const db = getDb();
  const createdAt = record.createdAt || new Date().toISOString();

  db.prepare(`
    INSERT INTO scans (
      id, specimen_id, cultivar, taxon, scientific_name, image_url, image_filename,
      gradcam_url, gradcam_filename, grade, status, defect_type, confidence, timestamp,
      created_at, centroid, layer_hook, iou, area_mm2, saliency_peak, notes,
      is_custom_upload, is_demo, analysis_provider, model_label, predicted_class,
      taxon_ignored, latency_ms, file_name, file_size_bytes, image_dimensions,
      inspection_mode, sensitivity_threshold, class_probabilities_json
    ) VALUES (
      @id, @specimenId, @cultivar, @taxon, @scientificName, @imageUrl, @imageFilename,
      @gradcamUrl, @gradcamFilename, @grade, @status, @defectType, @confidence, @timestamp,
      @createdAt, @centroid, @layerHook, @iou, @areaMm2, @saliencyPeak, @notes,
      @isCustomUpload, @isDemo, @analysisProvider, @modelLabel, @predictedClass,
      @taxonIgnored, @latencyMs, @fileName, @fileSizeBytes, @imageDimensions,
      @inspectionMode, @sensitivityThreshold, @classProbabilitiesJson
    )
  `).run({
    id: record.id,
    specimenId: record.specimenId,
    cultivar: record.cultivar,
    taxon: record.taxon,
    scientificName: record.scientificName,
    imageUrl: record.imageUrl,
    imageFilename: imageFilename ?? null,
    gradcamUrl: record.gradcamUrl ?? null,
    gradcamFilename: gradcamFilename ?? null,
    grade: record.grade,
    status: record.status,
    defectType: record.defectType,
    confidence: record.confidence,
    timestamp: record.timestamp,
    createdAt,
    centroid: record.centroid ?? null,
    layerHook: record.layerHook,
    iou: record.iou ?? null,
    areaMm2: record.areaMm2 ?? null,
    saliencyPeak: record.saliencyPeak ?? null,
    notes: record.notes ?? null,
    isCustomUpload: record.isCustomUpload ? 1 : 0,
    isDemo: record.isDemo ? 1 : 0,
    analysisProvider: record.analysisProvider || 'demo-fallback',
    modelLabel: record.modelLabel ?? null,
    predictedClass: record.predictedClass ?? null,
    taxonIgnored: record.taxonIgnored ? 1 : 0,
    latencyMs: record.latencyMs ?? null,
    fileName: record.fileName ?? null,
    fileSizeBytes: record.fileSizeBytes ?? null,
    imageDimensions: record.imageDimensions ?? null,
    inspectionMode: record.inspectionMode ?? null,
    sensitivityThreshold: record.sensitivityThreshold ?? null,
    classProbabilitiesJson: record.classProbabilities ? JSON.stringify(record.classProbabilities) : null,
  });

  return {
    ...record,
    createdAt,
  };
}

export function deleteScan(
  id: string
): { deleted: boolean; imageFilename: string | null; gradcamFilename: string | null } {
  const db = getDb();
  const row = db
    .prepare('SELECT image_filename, gradcam_filename FROM scans WHERE id = ?')
    .get(id) as { image_filename: string | null; gradcam_filename: string | null } | undefined;

  if (!row) {
    return { deleted: false, imageFilename: null, gradcamFilename: null };
  }

  db.prepare('DELETE FROM scans WHERE id = ?').run(id);
  return {
    deleted: true,
    imageFilename: row.image_filename,
    gradcamFilename: row.gradcam_filename,
  };
}
