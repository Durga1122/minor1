import fs from 'node:fs/promises';
import path from 'node:path';

export function getUploadDir(): string {
  return process.env.FRUITSIGHT_UPLOAD_DIR
    ? path.resolve(/*turbopackIgnore: true*/ process.env.FRUITSIGHT_UPLOAD_DIR)
    : path.join(/*turbopackIgnore: true*/ process.cwd(), 'data', 'uploads');
}

const SAFE_FILENAME_RE = /^[a-zA-Z0-9._-]+$/;

export async function saveUploadedImage(
  scanId: string,
  buffer: Buffer,
  extension: 'jpg' | 'png' | 'webp'
): Promise<{ filename: string; filePath: string; publicUrl: string }> {
  const uploadDir = getUploadDir();
  await fs.mkdir(uploadDir, { recursive: true });

  const safeId = scanId.replace(/[^a-zA-Z0-9_-]/g, '');
  const filename = `${safeId}.${extension}`;
  const filePath = path.join(/*turbopackIgnore: true*/ uploadDir, filename);

  await fs.writeFile(filePath, buffer);

  return {
    filename,
    filePath,
    publicUrl: `/api/uploads/${filename}`,
  };
}

const MAX_GRADCAM_BYTES = 5 * 1024 * 1024;

export async function saveGradcamImage(
  scanId: string,
  base64Png: string
): Promise<{ filename: string; filePath: string; publicUrl: string } | null> {
  const cleaned = base64Png.replace(/^data:image\/png;base64,/, '').trim();
  if (!cleaned) return null;

  const buffer = Buffer.from(cleaned, 'base64');
  if (buffer.length < 24 || buffer.length > MAX_GRADCAM_BYTES) {
    return null;
  }

  // Verify PNG magic signature before saving to disk
  const isPng =
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a;
  if (!isPng) {
    return null;
  }

  const uploadDir = getUploadDir();
  await fs.mkdir(uploadDir, { recursive: true });

  const safeId = scanId.replace(/[^a-zA-Z0-9_-]/g, '');
  const filename = `${safeId}-gradcam.png`;
  const filePath = path.join(/*turbopackIgnore: true*/ uploadDir, filename);

  await fs.writeFile(filePath, buffer);

  return {
    filename,
    filePath,
    publicUrl: `/api/uploads/${filename}`,
  };
}

export async function readUploadedImage(
  filename: string
): Promise<{ buffer: Buffer; mimeType: string } | null> {
  if (!filename || !SAFE_FILENAME_RE.test(filename) || filename.includes('..')) {
    return null;
  }

  const uploadDir = getUploadDir();
  const filePath = path.join(/*turbopackIgnore: true*/ uploadDir, filename);

  try {
    const buffer = await fs.readFile(filePath);
    const ext = path.extname(filename).toLowerCase();
    const mimeType =
      ext === '.png'
        ? 'image/png'
        : ext === '.webp'
          ? 'image/webp'
          : 'image/jpeg';
    return { buffer, mimeType };
  } catch {
    return null;
  }
}

export async function deleteUploadedImage(filename: string | null | undefined): Promise<void> {
  if (!filename || !SAFE_FILENAME_RE.test(filename) || filename.includes('..')) {
    return;
  }
  const filePath = path.join(/*turbopackIgnore: true*/ getUploadDir(), filename);
  try {
    await fs.unlink(filePath);
  } catch {
    // Ignore missing file on cleanup
  }
}
