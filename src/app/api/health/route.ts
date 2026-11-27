import fs from 'node:fs/promises';
import { NextResponse } from 'next/server';
import { checkAnalysisRuntimeStatus } from '@/lib/analysis/service';
import { getDb, getDatabasePath } from '@/lib/db/sqlite';
import { getUploadDir } from '@/lib/storage/localStorage';

export async function GET() {
  try {
    const db = getDb();
    const row = db.prepare('SELECT COUNT(*) AS total FROM scans').get() as { total: number };
    const uploadDir = getUploadDir();
    await fs.mkdir(uploadDir, { recursive: true });

    return NextResponse.json({
      ok: true,
      database: getDatabasePath(),
      uploadDir,
      totalScans: row.total,
      analysis: await checkAnalysisRuntimeStatus(),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Health check failed.';
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
