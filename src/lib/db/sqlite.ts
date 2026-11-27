import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { SEED_DEMO_SPECIMENS } from './seedData';

const globalForDb = globalThis as unknown as {
  __fruitSightDb?: DatabaseSync;
  __fruitSightDbPath?: string;
};

export function getDatabasePath(): string {
  return process.env.FRUITSIGHT_DB_PATH
    ? path.resolve(process.env.FRUITSIGHT_DB_PATH)
    : path.join(process.cwd(), 'data', 'fruitsight.db');
}

function initializeSchema(db: DatabaseSync): void {
  db.exec(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS meta (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS scans (
      id TEXT PRIMARY KEY,
      specimen_id TEXT NOT NULL,
      cultivar TEXT NOT NULL,
      taxon TEXT NOT NULL,
      scientific_name TEXT NOT NULL,
      image_url TEXT NOT NULL,
      image_filename TEXT,
      gradcam_url TEXT,
      gradcam_filename TEXT,
      grade TEXT NOT NULL,
      status TEXT NOT NULL,
      defect_type TEXT NOT NULL,
      confidence REAL NOT NULL,
      timestamp TEXT NOT NULL,
      created_at TEXT NOT NULL,
      centroid TEXT,
      layer_hook TEXT NOT NULL,
      iou REAL,
      area_mm2 REAL,
      saliency_peak REAL,
      notes TEXT,
      is_custom_upload INTEGER NOT NULL DEFAULT 0,
      is_demo INTEGER NOT NULL DEFAULT 1,
      analysis_provider TEXT NOT NULL DEFAULT 'demo-fallback',
      model_label TEXT,
      predicted_class TEXT,
      taxon_ignored INTEGER NOT NULL DEFAULT 0,
      latency_ms REAL,
      file_name TEXT,
      file_size_bytes INTEGER,
      image_dimensions TEXT,
      inspection_mode TEXT,
      sensitivity_threshold INTEGER,
      class_probabilities_json TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_scans_created_at ON scans (created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_scans_status ON scans (status);
    CREATE INDEX IF NOT EXISTS idx_scans_taxon ON scans (taxon);
  `);

  const existingCols = new Set(
    (db.prepare('PRAGMA table_info(scans)').all() as Array<{ name: string }>).map((c) => c.name)
  );
  const migrations: Array<[string, string]> = [
    ['gradcam_url', 'TEXT'],
    ['gradcam_filename', 'TEXT'],
    ['predicted_class', 'TEXT'],
    ['taxon_ignored', 'INTEGER NOT NULL DEFAULT 0'],
  ];
  for (const [col, def] of migrations) {
    if (!existingCols.has(col)) {
      db.exec(`ALTER TABLE scans ADD COLUMN ${col} ${def}`);
    }
  }

  const seededRow = db.prepare('SELECT value FROM meta WHERE key = ?').get('seeded_defaults_v1') as
    | { value: string }
    | undefined;

  if (!seededRow) {
    const countRow = db.prepare('SELECT COUNT(*) AS count FROM scans').get() as { count: number };
    if (countRow.count === 0) {
      const insertStmt = db.prepare(`
        INSERT INTO scans (
          id, specimen_id, cultivar, taxon, scientific_name, image_url, image_filename,
          grade, status, defect_type, confidence, timestamp, created_at, centroid,
          layer_hook, iou, area_mm2, saliency_peak, notes, is_custom_upload, is_demo,
          analysis_provider, model_label, latency_ms, file_name, file_size_bytes,
          image_dimensions, inspection_mode, sensitivity_threshold, class_probabilities_json
        ) VALUES (
          @id, @specimenId, @cultivar, @taxon, @scientificName, @imageUrl, @imageFilename,
          @grade, @status, @defectType, @confidence, @timestamp, @createdAt, @centroid,
          @layerHook, @iou, @areaMm2, @saliencyPeak, @notes, @isCustomUpload, @isDemo,
          @analysisProvider, @modelLabel, @latencyMs, @fileName, @fileSizeBytes,
          @imageDimensions, @inspectionMode, @sensitivityThreshold, @classProbabilitiesJson
        )
      `);

      for (const spec of SEED_DEMO_SPECIMENS) {
        insertStmt.run({
          id: spec.id,
          specimenId: spec.specimenId,
          cultivar: spec.cultivar,
          taxon: spec.taxon,
          scientificName: spec.scientificName,
          imageUrl: spec.imageUrl,
          imageFilename: null,
          grade: spec.grade,
          status: spec.status,
          defectType: spec.defectType,
          confidence: spec.confidence,
          timestamp: spec.timestamp,
          createdAt: spec.createdAt || new Date().toISOString(),
          centroid: spec.centroid ?? null,
          layerHook: spec.layerHook,
          iou: spec.iou ?? null,
          areaMm2: spec.areaMm2 ?? null,
          saliencyPeak: spec.saliencyPeak ?? null,
          notes: spec.notes ?? null,
          isCustomUpload: spec.isCustomUpload ? 1 : 0,
          isDemo: spec.isDemo === false ? 0 : 1,
          analysisProvider: spec.analysisProvider || 'demo-seed',
          modelLabel: spec.modelLabel || 'DEMO SEED // Preloaded Sample Record',
          latencyMs: spec.latencyMs ?? null,
          fileName: spec.fileName ?? null,
          fileSizeBytes: spec.fileSizeBytes ?? null,
          imageDimensions: spec.imageDimensions ?? null,
          inspectionMode: spec.inspectionMode ?? null,
          sensitivityThreshold: spec.sensitivityThreshold ?? null,
          classProbabilitiesJson: spec.classProbabilities ? JSON.stringify(spec.classProbabilities) : null,
        });
      }
    }

    db.prepare('INSERT OR REPLACE INTO meta (key, value) VALUES (?, ?)').run(
      'seeded_defaults_v1',
      new Date().toISOString()
    );
  }

  // Repair any previously seeded demo records that used expired external googleusercontent URLs
  const seedUrlMap: Array<[string, string]> = SEED_DEMO_SPECIMENS.map((s) => [s.id, s.imageUrl]);
  const repairStmt = db.prepare(
    "UPDATE scans SET image_url = ? WHERE id = ? AND image_url LIKE 'https://lh3.googleusercontent.com/%'"
  );
  for (const [id, localUrl] of seedUrlMap) {
    repairStmt.run(localUrl, id);
  }
}

export function getDb(): DatabaseSync {
  const dbPath = getDatabasePath();
  if (globalForDb.__fruitSightDb && globalForDb.__fruitSightDbPath === dbPath) {
    return globalForDb.__fruitSightDb;
  }

  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const db = new DatabaseSync(dbPath);
  initializeSchema(db);

  globalForDb.__fruitSightDb = db;
  globalForDb.__fruitSightDbPath = dbPath;
  return db;
}
