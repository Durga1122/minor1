import type { CultivarTaxon, InspectionGrade, InspectionStatus } from '@/types';
import {
  AnalysisServiceError,
  type FruitAnalysisProvider,
  type FruitAnalysisRequest,
  type FruitAnalysisResult,
} from './types';

const VALID_GRADES = new Set<InspectionGrade>([
  'Extra Fancy (Grade A)',
  'Culled (Grade B)',
  'Processing (Grade C)',
  'Pending Review',
]);

const VALID_STATUSES = new Set<InspectionStatus>([
  'passed',
  'culled',
  'processing',
  'pending',
]);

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

export class HttpFruitAnalysisProvider implements FruitAnalysisProvider {
  readonly name = 'external-http-model';
  readonly isDemo = false;

  constructor(
    private readonly endpointUrl: string,
    private readonly apiKey?: string,
    private readonly timeoutMs = 15000
  ) {}

  async analyze(request: FruitAnalysisRequest): Promise<FruitAnalysisResult> {
    const start = performance.now();
    const formData = new FormData();
    const blob = new Blob([new Uint8Array(request.imageBuffer)], { type: request.mimeType });
    formData.append('image', blob, request.fileName);
    formData.append('taxon', request.taxon);
    formData.append('inspectionMode', request.inspectionMode);
    formData.append('sensitivityThreshold', String(request.sensitivityThreshold));
    formData.append('layerHook', request.layerHook);

    const headers: Record<string, string> = {};
    if (this.apiKey) {
      headers['Authorization'] = `Bearer ${this.apiKey}`;
    }

    let response: Response;
    try {
      response = await fetch(this.endpointUrl, {
        method: 'POST',
        headers,
        body: formData,
        signal: AbortSignal.timeout(this.timeoutMs),
      });
    } catch (error) {
      const reason = error instanceof Error ? error.message : 'Network error';
      throw new AnalysisServiceError(
        'MODEL_SERVICE_UNREACHABLE',
        `External fruit-quality model service is unavailable (${reason}). Ensure the Python FastAPI service is running.`,
        502
      );
    }

    if (!response.ok) {
      const errBody = await response.text().catch(() => '');
      let detail = errBody.slice(0, 200);
      try {
        const parsedErr = JSON.parse(errBody) as { detail?: unknown; error?: unknown };
        if (typeof parsedErr.detail === 'string') detail = parsedErr.detail;
        else if (typeof parsedErr.error === 'string') detail = parsedErr.error;
      } catch {
        // Use raw text slice
      }
      throw new AnalysisServiceError(
        response.status === 503 ? 'MODEL_SERVICE_UNAVAILABLE' : 'MODEL_SERVICE_ERROR',
        `External model service returned HTTP ${response.status}${detail ? `: ${detail}` : '.'}`,
        response.status === 503 ? 503 : 502
      );
    }

    let payload: Record<string, unknown>;
    try {
      payload = (await response.json()) as Record<string, unknown>;
    } catch {
      throw new AnalysisServiceError(
        'MODEL_INVALID_RESPONSE',
        'External model service returned invalid JSON.',
        502
      );
    }

    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
      throw new AnalysisServiceError(
        'MODEL_INVALID_RESPONSE',
        'External model service returned a non-object JSON payload.',
        502
      );
    }

    const grade = payload.grade as InspectionGrade;
    const status = payload.status as InspectionStatus;
    const confidence = Number(payload.confidence);

    if (
      !VALID_GRADES.has(grade) ||
      !VALID_STATUSES.has(status) ||
      typeof payload.defectType !== 'string' ||
      !payload.defectType.trim() ||
      Number.isNaN(confidence) ||
      confidence < 0 ||
      confidence > 1
    ) {
      throw new AnalysisServiceError(
        'MODEL_SCHEMA_MISMATCH',
        'External model response did not match the expected FruitAnalysisResult contract.',
        502
      );
    }

    const latencyMs = Number(payload.latencyMs ?? (performance.now() - start).toFixed(1));
    const classProbabilities = Array.isArray(payload.classProbabilities)
      ? payload.classProbabilities
          .filter(
            (item): item is { label: string; probability: number } =>
              typeof item === 'object' &&
              item !== null &&
              typeof (item as { label?: unknown }).label === 'string' &&
              typeof (item as { probability?: unknown }).probability === 'number' &&
              Number.isFinite((item as { probability: number }).probability) &&
              (item as { probability: number }).probability >= 0 &&
              (item as { probability: number }).probability <= 1
          )
          .slice(0, 6)
      : [
          { label: payload.defectType, probability: confidence },
          { label: 'Other Classes', probability: Number((1 - confidence).toFixed(3)) },
        ];

    const rawPredictedTaxon = typeof payload.taxon === 'string' ? (payload.taxon.toLowerCase() as CultivarTaxon) : null;
    const predictedTaxon = rawPredictedTaxon && VALID_TAXONS.has(rawPredictedTaxon) ? rawPredictedTaxon : null;

    return {
      cultivar:
        typeof payload.cultivar === 'string' && payload.cultivar.trim()
          ? payload.cultivar
          : request.taxon === 'auto'
            ? 'Auto-Detected Fruit'
            : request.taxon,
      scientificName:
        typeof payload.scientificName === 'string' && payload.scientificName.trim()
          ? payload.scientificName
          : 'Botanical Specimen',
      predictedTaxon,
      predictedClass: typeof payload.predictedClass === 'string' ? payload.predictedClass : null,
      taxonIgnored: typeof payload.taxonIgnored === 'boolean' ? payload.taxonIgnored : false,
      grade,
      status,
      defectType: payload.defectType,
      confidence,
      centroid: typeof payload.centroid === 'string' ? payload.centroid : null,
      layerHook: typeof payload.layerHook === 'string' ? payload.layerHook : 'unknown',
      iou: typeof payload.iou === 'number' && Number.isFinite(payload.iou) ? payload.iou : null,
      areaMm2: typeof payload.areaMm2 === 'number' && Number.isFinite(payload.areaMm2) ? payload.areaMm2 : null,
      saliencyPeak:
        typeof payload.saliencyPeak === 'number' && Number.isFinite(payload.saliencyPeak)
          ? payload.saliencyPeak
          : null,
      notes:
        typeof payload.notes === 'string'
          ? payload.notes
          : 'Prediction returned by configured external fruit-quality model service.',
      isDemo: false,
      analysisProvider: this.name,
      modelLabel:
        typeof payload.modelLabel === 'string'
          ? payload.modelLabel
          : 'External Fruit-Quality Model Service',
      latencyMs: Number.isFinite(latencyMs) ? latencyMs : 0,
      classProbabilities,
      gradcamBase64:
        typeof payload.gradcam_heatmap_base64 === 'string' && payload.gradcam_heatmap_base64.length > 0
          ? payload.gradcam_heatmap_base64
          : null,
    };
  }
}
