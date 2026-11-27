import crypto from 'node:crypto';
import type { CultivarTaxon } from '@/types';
import type {
  FruitAnalysisProvider,
  FruitAnalysisRequest,
  FruitAnalysisResult,
} from './types';

const TAXON_METADATA: Record<
  CultivarTaxon,
  { cultivar: string; scientificName: string; defectCandidates: string[]; cleanLabel: string }
> = {
  auto: {
    cultivar: 'Apple (Auto Default)',
    scientificName: 'M. domestica',
    defectCandidates: ['Bitter Pit / Lenticel Blotch', 'Epidermal Puncture & Bruise'],
    cleanLabel: 'Clean USDA Extra Fancy',
  },
  apple: {
    cultivar: 'Gala Apple',
    scientificName: 'M. domestica cv. Gala',
    defectCandidates: ['Bitter Pit / Lenticel Blotch', 'Epidermal Puncture & Bruise'],
    cleanLabel: 'Clean USDA Extra Fancy',
  },
  banana: {
    cultivar: 'Cavendish Banana',
    scientificName: 'M. acuminata cv. Cavendish',
    defectCandidates: ['Crown Mold & Tip Bruising', 'Anthracnose Surface Lesion'],
    cleanLabel: 'Clean Export Cavendish',
  },
  grape: {
    cultivar: 'Table Grape',
    scientificName: 'Vitis vinifera',
    defectCandidates: ['Botrytis Bunch Rot', 'Berry Splitting & Browning'],
    cleanLabel: 'Clean Export Grape',
  },
  guava: {
    cultivar: 'Guava Specimen',
    scientificName: 'Psidium guajava',
    defectCandidates: ['Anthracnose Surface Spot', 'Pericarp Soft Bruising'],
    cleanLabel: 'Clean Fresh Guava',
  },
  jujube: {
    cultivar: 'Jujube Specimen',
    scientificName: 'Ziziphus jujuba',
    defectCandidates: ['Shrinkage & Decay Lesion', 'Epicarp Cracking'],
    cleanLabel: 'Clean Fresh Jujube',
  },
  orange: {
    cultivar: 'Valencia Orange',
    scientificName: 'C. sinensis cv. Valencia',
    defectCandidates: ['Chlorosis & Peel Scarring', 'Oleocellosis Rind Pitting'],
    cleanLabel: 'Clean Fancy Citrus',
  },
  pomegranate: {
    cultivar: 'Pomegranate Specimen',
    scientificName: 'Punica granatum',
    defectCandidates: ['Rind Husk Rot', 'Sunscald & Cracking'],
    cleanLabel: 'Clean Fresh Pomegranate',
  },
  strawberry: {
    cultivar: 'Strawberry Specimen',
    scientificName: 'Fragaria x ananassa',
    defectCandidates: ['Gray Mold (Botrytis)', 'Achene Bruising & Soft Rot'],
    cleanLabel: 'Clean Fresh Strawberry',
  },
  stone: {
    cultivar: 'Stone Fruit Specimen',
    scientificName: 'Prunus domestica',
    defectCandidates: ['Cuticular Splitting & Soft Spot', 'Brown Rot Surface Spot'],
    cleanLabel: 'Clean Grade A Stone Fruit',
  },
};

export class DemoFallbackAnalysisProvider implements FruitAnalysisProvider {
  readonly name = 'demo-fallback';
  readonly isDemo = true;

  async analyze(request: FruitAnalysisRequest): Promise<FruitAnalysisResult> {
    const start = performance.now();

    // Deterministic byte signature from the uploaded image so repeated scans of the
    // same file + settings are reproducible while clearly flagged as a demo heuristic.
    const digest = crypto.createHash('sha256').update(request.imageBuffer).digest();
    const byteSignal = digest[0] / 255; // 0.0 .. 1.0
    const secondarySignal = digest[1] / 255;
    const taxonMeta = TAXON_METADATA[request.taxon] || TAXON_METADATA.apple;

    // Higher sensitivityThreshold lowers the bar for flagging a defect in demo mode
    const defectLikelihood = Number((0.35 + byteSignal * 0.55 + (request.sensitivityThreshold - 50) / 220).toFixed(3));
    const clampedScore = Math.min(0.97, Math.max(0.55, defectLikelihood));

    let status: FruitAnalysisResult['status'];
    let grade: FruitAnalysisResult['grade'];
    let defectType: string;
    let areaMm2: number;
    let saliencyPeak: number;
    let centroid: string;

    if (clampedScore >= 0.8) {
      status = 'culled';
      grade = 'Culled (Grade B)';
      defectType = taxonMeta.defectCandidates[digest[2] % taxonMeta.defectCandidates.length];
      areaMm2 = Number((2.4 + secondarySignal * 6.2).toFixed(2));
      saliencyPeak = Number((0.76 + secondarySignal * 0.19).toFixed(3));
      const cx = Math.round(request.width * (0.35 + byteSignal * 0.3));
      const cy = Math.round(request.height * (0.32 + secondarySignal * 0.35));
      centroid = `X: ${cx}px, Y: ${cy}px`;
    } else if (clampedScore >= 0.68) {
      status = 'processing';
      grade = 'Processing (Grade C)';
      defectType = taxonMeta.defectCandidates[1] || taxonMeta.defectCandidates[0];
      areaMm2 = Number((1.1 + secondarySignal * 3.1).toFixed(2));
      saliencyPeak = Number((0.58 + secondarySignal * 0.18).toFixed(3));
      const cx = Math.round(request.width * (0.38 + byteSignal * 0.25));
      const cy = Math.round(request.height * (0.38 + secondarySignal * 0.25));
      centroid = `X: ${cx}px, Y: ${cy}px`;
    } else {
      status = 'passed';
      grade = 'Extra Fancy (Grade A)';
      defectType = 'None (Demo Clean Pass)';
      areaMm2 = 0;
      saliencyPeak = Number((0.12 + secondarySignal * 0.14).toFixed(3));
      centroid = 'Nominal Uniform';
    }

    const pPrimary = Number(clampedScore.toFixed(3));
    const pSecondary = Number(((1 - pPrimary) * 0.72).toFixed(3));
    const pTertiary = Number(Math.max(0, 1 - pPrimary - pSecondary).toFixed(3));

    const classProbabilities =
      status === 'passed'
        ? [
            { label: taxonMeta.cleanLabel, probability: pPrimary },
            { label: 'Benign Natural Surface Texture', probability: pSecondary },
            { label: taxonMeta.defectCandidates[0], probability: pTertiary },
          ]
        : [
            { label: defectType, probability: pPrimary },
            { label: 'Benign Natural Surface Texture', probability: pSecondary },
            { label: taxonMeta.cleanLabel, probability: pTertiary },
          ];

    const latencyMs = Number(Math.max(1.2, performance.now() - start).toFixed(1));

    return {
      cultivar: taxonMeta.cultivar,
      scientificName: taxonMeta.scientificName,
      grade,
      status,
      defectType,
      confidence: pPrimary,
      centroid,
      layerHook: request.layerHook,
      iou: Number(Math.min(0.96, pPrimary - 0.01 + secondarySignal * 0.02).toFixed(3)),
      areaMm2,
      saliencyPeak,
      notes:
        `[DEMO FALLBACK - NOT REAL AI ANALYSIS] No trained fruit-quality model is connected ` +
        `(FRUITSIGHT_MODEL_API_URL is not configured). Result generated deterministically from ` +
        `${request.width}×${request.height} image bytes (${request.inspectionMode} mode, τ=${(request.sensitivityThreshold / 100).toFixed(2)}).`,
      isDemo: true,
      analysisProvider: this.name,
      modelLabel: 'DEMO FALLBACK // Deterministic Heuristic (Not Trained AI)',
      latencyMs,
      classProbabilities,
    };
  }
}
