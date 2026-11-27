import { NextResponse, type NextRequest } from 'next/server';
import { readUploadedImage } from '@/lib/storage/localStorage';

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ filename: string }> }
) {
  const { filename } = await context.params;
  const file = await readUploadedImage(filename);

  if (!file) {
    return NextResponse.json({ error: 'Uploaded image not found.' }, { status: 404 });
  }

  return new NextResponse(new Uint8Array(file.buffer), {
    status: 200,
    headers: {
      'Content-Type': file.mimeType,
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
}
