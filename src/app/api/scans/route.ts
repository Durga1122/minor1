import crypto from 'node:crypto';
import { NextResponse, type NextRequest } from 'next/server';
import { analyzeFruitImage, checkAnalysisRuntimeStatus } from '@/lib/analysis/service';
import { AnalysisServiceError } from '@/lib/analysis/types';
import { createScan, listScans } from '@/lib/db/scansRepo';
import { deleteUploadedImage, saveGradcamImage, saveUploadedImage } from '@/lib/storage/localStorage';
import { ImageValidationError, validateUploadedImage } from '@/lib/validation/image';
import type { CultivarTaxon, InspectionMode, InspectionRecord } from '@/types';

const VALID_TAXONS = new Set<CultivarTaxon>([
  'auto',
  'apple',
  'banana',
  'grape',
  'guava',
  'jujube',
  'orange',
  'pomegranate',
  'strawberry',
  'stone',
]);
const VALID_MODES = new Set<InspectionMode>(['full', 'fast']);

const TAXON_PREFIX: Record<CultivarTaxon, string> = {
  auto: 'FS',
  apple: 'AP',
  banana: 'BN',
  grape: 'GR',
  guava: 'GV',
  jujube: 'JJ',
  orange: 'OR',
  pomegranate: 'PM',
  strawberry: 'SB',
  stone: 'ST',
};

export async function GET(request: NextRequest) {
  try {
    const sp = request.nextUrl.searchParams;
    const search = sp.get('search') || undefined;
    const cultivar = sp.get('cultivar') || undefined;
    const status = sp.get('status') || undefined;
    const limitParam = sp.get('limit');
    const offsetParam = sp.get('offset');

    const result = listScans({
      search,
      cultivar,
      status,
      limit: limitParam ? Number(limitParam) : undefined,
      offset: offsetParam ? Number(offsetParam) : undefined,
    });

    return NextResponse.json({
      ...result,
      runtime: await checkAnalysisRuntimeStatus(),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to load scan history.';
    return NextResponse.json({ error: message, code: 'DB_READ_ERROR' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  let savedFilename: string | null = null;
  let savedGradcamFilename: string | null = null;

  try {
    const contentType = request.headers.get('content-type') || '';
    if (!contentType.includes('multipart/form-data')) {
      return NextResponse.json(
        {
          error: 'Request must be multipart/form-data with an image file.',
          code: 'INVALID_CONTENT_TYPE',
        },
        { status: 400 }
      );
    }

    const formData = await request.formData();
    const imageEntry = formData.get('image');

    if (!(imageEntry instanceof File)) {
      return NextResponse.json(
        {
          error: 'No image file provided. Please select or drop a JPG, PNG, or WebP fruit image.',
          code: 'MISSING_IMAGE',
        },
        { status: 400 }
      );
    }

    const rawTaxon = String(formData.get('taxon') || 'auto') as CultivarTaxon;
    if (!VALID_TAXONS.has(rawTaxon)) {
      return NextResponse.json(
        { error: `Invalid taxon "${rawTaxon}".`, code: 'INVALID_TAXON' },
        { status: 400 }
      );
    }

    const rawMode = String(formData.get('inspectionMode') || 'full') as InspectionMode;
    const inspectionMode: InspectionMode = VALID_MODES.has(rawMode) ? rawMode : 'full';

    const rawThreshold = Number(formData.get('sensitivityThreshold') ?? 85);
    const sensitivityThreshold = Number.isFinite(rawThreshold)
      ? Math.min(98, Math.max(50, Math.round(rawThreshold)))
      : 85;

    const layerHook = String(formData.get('layerHook') || 'conv5_block3_out').slice(0, 64);

    const arrayBuffer = await imageEntry.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const validated = validateUploadedImage(buffer, imageEntry.type, imageEntry.name);

    const analysis = await analyzeFruitImage({
      imageBuffer: validated.buffer,
      mimeType: validated.mimeType,
      fileName: imageEntry.name || `specimen.${validated.extension}`,
      width: validated.width,
      height: validated.height,
      taxon: rawTaxon,
      inspectionMode,
      sensitivityThreshold,
      layerHook,
    });

    const scanId = `scan-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
    const savedFile = await saveUploadedImage(scanId, validated.buffer, validated.extension);
    savedFilename = savedFile.filename;

    let gradcamUrl: string | null = null;
    if (analysis.gradcamBase64) {
      const savedGradcam = await saveGradcamImage(scanId, analysis.gradcamBase64);
      if (savedGradcam) {
        savedGradcamFilename = savedGradcam.filename;
        gradcamUrl = savedGradcam.publicUrl;
      }
    }

    const effectiveTaxon = analysis.predictedTaxon || rawTaxon;
    const now = new Date();
    const timeStr = `${String(now.getUTCHours()).padStart(2, '0')}:${String(now.getUTCMinutes()).padStart(2, '0')}:${String(now.getUTCSeconds()).padStart(2, '0')} UTC`;
    const shortNum = String(crypto.randomInt(100, 999));
    const prefix = TAXON_PREFIX[effectiveTaxon] || 'FS';

    const record: InspectionRecord = {
      id: scanId,
      specimenId: `#${prefix}-${now.getUTCFullYear()}-${shortNum}`,
      cultivar: analysis.cultivar,
      taxon: effectiveTaxon,
      scientificName: analysis.scientificName,
      imageUrl: savedFile.publicUrl,
      gradcamUrl,
      grade: analysis.grade,
      status: analysis.status,
      defectType: analysis.defectType,
      confidence: analysis.confidence,
      timestamp: timeStr,
      createdAt: now.toISOString(),
      centroid: analysis.centroid,
      layerHook: analysis.layerHook,
      iou: analysis.iou,
      areaMm2: analysis.areaMm2,
      saliencyPeak: analysis.saliencyPeak,
      notes: analysis.notes,
      isCustomUpload: true,
      isDemo: analysis.isDemo,
      analysisProvider: analysis.analysisProvider,
      modelLabel: analysis.modelLabel,
      predictedClass: analysis.predictedClass ?? null,
      taxonIgnored: analysis.taxonIgnored ?? false,
      latencyMs: analysis.latencyMs,
      fileName: imageEntry.name,
      fileSizeBytes: validated.sizeBytes,
      imageDimensions: `${validated.width}×${validated.height}`,
      inspectionMode,
      sensitivityThreshold,
      classProbabilities: analysis.classProbabilities,
    };

    const saved = createScan(record, savedFile.filename, savedGradcamFilename);

    return NextResponse.json(
      {
        scan: saved,
        runtime: await checkAnalysisRuntimeStatus(),
      },
      { status: 201 }
    );
  } catch (error) {
    if (savedFilename) {
      await deleteUploadedImage(savedFilename);
    }
    if (savedGradcamFilename) {
      await deleteUploadedImage(savedGradcamFilename);
    }

    if (error instanceof ImageValidationError) {
      return NextResponse.json(
        { error: error.message, code: error.code },
        { status: error.statusCode }
      );
    }

    if (error instanceof AnalysisServiceError) {
      return NextResponse.json(
        { error: error.message, code: error.code },
        { status: error.statusCode }
      );
    }

    const message = error instanceof Error ? error.message : 'Unexpected server error while analyzing scan.';
    return NextResponse.json({ error: message, code: 'SCAN_FAILED' }, { status: 500 });
  }
}
