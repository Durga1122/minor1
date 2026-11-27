export const MAX_UPLOAD_MB = Number(process.env.FRUITSIGHT_MAX_UPLOAD_MB || 25);
export const MAX_UPLOAD_BYTES = MAX_UPLOAD_MB * 1024 * 1024;
export const ALLOWED_IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;

export type AllowedImageMime = (typeof ALLOWED_IMAGE_MIME_TYPES)[number];

export interface ValidatedImage {
  buffer: Buffer;
  mimeType: AllowedImageMime;
  extension: 'jpg' | 'png' | 'webp';
  width: number;
  height: number;
  sizeBytes: number;
}

export class ImageValidationError extends Error {
  readonly statusCode: number;
  readonly code: string;

  constructor(code: string, message: string, statusCode = 400) {
    super(message);
    this.name = 'ImageValidationError';
    this.code = code;
    this.statusCode = statusCode;
  }
}

function detectImageSignature(buffer: Buffer): { mimeType: AllowedImageMime; extension: 'jpg' | 'png' | 'webp' } | null {
  if (buffer.length < 12) return null;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { mimeType: 'image/jpeg', extension: 'jpg' };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return { mimeType: 'image/png', extension: 'png' };
  }

  // WebP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { mimeType: 'image/webp', extension: 'webp' };
  }

  return null;
}

function extractPngDimensions(buffer: Buffer): { width: number; height: number } | null {
  if (buffer.length < 24) return null;
  const chunkType = buffer.subarray(12, 16).toString('ascii');
  if (chunkType !== 'IHDR') return null;
  const width = buffer.readUInt32BE(16);
  const height = buffer.readUInt32BE(20);
  return { width, height };
}

function extractJpegDimensions(buffer: Buffer): { width: number; height: number } | null {
  let offset = 2;
  while (offset + 4 < buffer.length) {
    if (buffer[offset] !== 0xff) {
      offset += 1;
      continue;
    }
    const marker = buffer[offset + 1];
    // Skip padding bytes and standalone markers (SOI, EOI, RSTn)
    if (marker === 0xff || marker === 0x00 || (marker >= 0xd0 && marker <= 0xd9)) {
      offset += 2;
      continue;
    }
    if (offset + 4 > buffer.length) break;
    const segmentLength = buffer.readUInt16BE(offset + 2);
    if (segmentLength < 2) return null;

    // SOF0..SOF3, SOF5..SOF7, SOF9..SOF11, SOF13..SOF15
    const isSof =
      (marker >= 0xc0 && marker <= 0xc3) ||
      (marker >= 0xc5 && marker <= 0xc7) ||
      (marker >= 0xc9 && marker <= 0xcb) ||
      (marker >= 0xcd && marker <= 0xcf);

    if (isSof) {
      if (offset + 9 > buffer.length) return null;
      const height = buffer.readUInt16BE(offset + 5);
      const width = buffer.readUInt16BE(offset + 7);
      return { width, height };
    }

    offset += 2 + segmentLength;
  }
  return null;
}

function extractWebpDimensions(buffer: Buffer): { width: number; height: number } | null {
  if (buffer.length < 30) return null;
  const chunk = buffer.subarray(12, 16).toString('ascii');

  if (chunk === 'VP8X') {
    const width = 1 + buffer.readUIntLE(24, 3);
    const height = 1 + buffer.readUIntLE(27, 3);
    return { width, height };
  }

  if (chunk === 'VP8 ' && buffer.length >= 30) {
    // Keyframe start code 9D 01 2A at offset 23..25
    if (buffer[23] === 0x9d && buffer[24] === 0x01 && buffer[25] === 0x2a) {
      const width = buffer.readUInt16LE(26) & 0x3fff;
      const height = buffer.readUInt16LE(28) & 0x3fff;
      return { width, height };
    }
  }

  if (chunk === 'VP8L' && buffer.length >= 25) {
    if (buffer[20] === 0x2f) {
      const b0 = buffer[21];
      const b1 = buffer[22];
      const b2 = buffer[23];
      const b3 = buffer[24];
      const width = 1 + (((b1 & 0x3f) << 8) | b0);
      const height = 1 + (((b3 & 0x0f) << 10) | (b2 << 2) | ((b1 & 0xc0) >> 6));
      return { width, height };
    }
  }

  return null;
}

export function validateUploadedImage(
  buffer: Buffer,
  reportedMimeType?: string,
  reportedFileName?: string
): ValidatedImage {
  if (!buffer || buffer.length === 0) {
    throw new ImageValidationError('EMPTY_FILE', 'Uploaded file is empty.', 400);
  }

  if (buffer.length > MAX_UPLOAD_BYTES) {
    throw new ImageValidationError(
      'FILE_TOO_LARGE',
      `Image exceeds the ${MAX_UPLOAD_MB} MB upload limit.`,
      413
    );
  }

  if (reportedMimeType && reportedMimeType !== 'application/octet-stream') {
    const normalized = reportedMimeType.toLowerCase() === 'image/jpg' ? 'image/jpeg' : reportedMimeType.toLowerCase();
    if (!ALLOWED_IMAGE_MIME_TYPES.includes(normalized as AllowedImageMime)) {
      throw new ImageValidationError(
        'UNSUPPORTED_MIME_TYPE',
        `Unsupported file type "${reportedMimeType}". Please upload a JPG, PNG, or WebP image.`,
        415
      );
    }
  }

  const detected = detectImageSignature(buffer);
  if (!detected) {
    throw new ImageValidationError(
      'INVALID_IMAGE_SIGNATURE',
      `File "${reportedFileName || 'upload'}" is not a valid JPG, PNG, or WebP image.`,
      415
    );
  }

  let dims: { width: number; height: number } | null = null;
  if (detected.extension === 'png') dims = extractPngDimensions(buffer);
  else if (detected.extension === 'jpg') dims = extractJpegDimensions(buffer);
  else if (detected.extension === 'webp') dims = extractWebpDimensions(buffer);

  if (!dims || dims.width < 16 || dims.height < 16) {
    throw new ImageValidationError(
      'CORRUPT_IMAGE_DIMENSIONS',
      'Could not read valid image dimensions (minimum 16×16 pixels). The image may be corrupted.',
      400
    );
  }

  if (dims.width > 16384 || dims.height > 16384) {
    throw new ImageValidationError(
      'IMAGE_DIMENSIONS_TOO_LARGE',
      'Image dimensions exceed the maximum supported 16384×16384 resolution.',
      400
    );
  }

  return {
    buffer,
    mimeType: detected.mimeType,
    extension: detected.extension,
    width: dims.width,
    height: dims.height,
    sizeBytes: buffer.length,
  };
}
