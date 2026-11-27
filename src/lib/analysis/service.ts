import { DemoFallbackAnalysisProvider } from './demoFallbackProvider';
import { HttpFruitAnalysisProvider } from './externalProvider';
import {
  AnalysisServiceError,
  type FruitAnalysisProvider,
  type FruitAnalysisRequest,
  type FruitAnalysisResult,
} from './types';

export function resolveAnalysisProvider(): FruitAnalysisProvider {
  const modelUrl = process.env.FRUITSIGHT_MODEL_API_URL?.trim();
  const mode = process.env.FRUITSIGHT_ANALYSIS_MODE?.trim().toLowerCase();

  if (mode === 'demo') {
    return new DemoFallbackAnalysisProvider();
  }

  if (modelUrl) {
    const apiKey = process.env.FRUITSIGHT_MODEL_API_KEY?.trim() || undefined;
    const timeoutMs = Number(process.env.FRUITSIGHT_MODEL_TIMEOUT_MS || 15000);
    return new HttpFruitAnalysisProvider(modelUrl, apiKey, timeoutMs);
  }

  if (mode === 'external') {
    throw new AnalysisServiceError(
      'MODEL_UNCONFIGURED',
      'FRUITSIGHT_ANALYSIS_MODE is set to "external", but FRUITSIGHT_MODEL_API_URL is not configured.',
      503
    );
  }

  return new DemoFallbackAnalysisProvider();
}

export async function analyzeFruitImage(
  request: FruitAnalysisRequest
): Promise<FruitAnalysisResult> {
  const provider = resolveAnalysisProvider();
  return provider.analyze(request);
}

export interface AnalysisRuntimeStatus {
  mode: 'external' | 'demo-fallback';
  isDemo: boolean;
  providerName: string;
  externalEndpointConfigured: boolean;
  externalServiceReachable: boolean | null;
  weightsLoaded: boolean | null;
}

export function getAnalysisRuntimeStatus(): AnalysisRuntimeStatus {
  const modelUrl = process.env.FRUITSIGHT_MODEL_API_URL?.trim();
  const mode = process.env.FRUITSIGHT_ANALYSIS_MODE?.trim().toLowerCase();

  if (mode === 'external' || (mode !== 'demo' && modelUrl)) {
    return {
      mode: 'external',
      isDemo: false,
      providerName: 'external-http-model',
      externalEndpointConfigured: Boolean(modelUrl),
      externalServiceReachable: null,
      weightsLoaded: null,
    };
  }

  return {
    mode: 'demo-fallback',
    isDemo: true,
    providerName: 'demo-fallback',
    externalEndpointConfigured: Boolean(modelUrl),
    externalServiceReachable: null,
    weightsLoaded: null,
  };
}

export async function checkAnalysisRuntimeStatus(): Promise<AnalysisRuntimeStatus> {
  const base = getAnalysisRuntimeStatus();
  const modelUrl = process.env.FRUITSIGHT_MODEL_API_URL?.trim();
  if (base.mode !== 'external' || !modelUrl) {
    return base;
  }

  try {
    const healthUrl = new URL('health', modelUrl).toString();
    const headers: Record<string, string> = {};
    const apiKey = process.env.FRUITSIGHT_MODEL_API_KEY?.trim();
    if (apiKey) {
      headers['Authorization'] = `Bearer ${apiKey}`;
    }

    const res = await fetch(healthUrl, {
      method: 'GET',
      headers,
      cache: 'no-store',
      signal: AbortSignal.timeout(1500),
    });
    if (!res.ok) {
      return { ...base, externalServiceReachable: false, weightsLoaded: null };
    }
    const data = (await res.json().catch(() => null)) as { weights_loaded?: unknown } | null;
    const weightsLoaded = typeof data?.weights_loaded === 'boolean' ? data.weights_loaded : true;
    return {
      ...base,
      externalServiceReachable: true,
      weightsLoaded,
    };
  } catch {
    return {
      ...base,
      externalServiceReachable: false,
      weightsLoaded: null,
    };
  }
}
