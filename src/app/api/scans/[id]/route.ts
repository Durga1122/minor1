import { NextResponse, type NextRequest } from 'next/server';
import { deleteScan, getScanById } from '@/lib/db/scansRepo';
import { deleteUploadedImage } from '@/lib/storage/localStorage';

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const decodedId = decodeURIComponent(id);
    const scan = getScanById(decodedId);

    if (!scan) {
      return NextResponse.json(
        { error: `Scan "${decodedId}" not found.`, code: 'SCAN_NOT_FOUND' },
        { status: 404 }
      );
    }

    return NextResponse.json({ scan });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to retrieve scan.';
    return NextResponse.json({ error: message, code: 'DB_READ_ERROR' }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const decodedId = decodeURIComponent(id);
    const result = deleteScan(decodedId);

    if (!result.deleted) {
      return NextResponse.json(
        { error: `Scan "${decodedId}" not found.`, code: 'SCAN_NOT_FOUND' },
        { status: 404 }
      );
    }

    if (result.imageFilename) {
      await deleteUploadedImage(result.imageFilename);
    }
    if (result.gradcamFilename) {
      await deleteUploadedImage(result.gradcamFilename);
    }

    return NextResponse.json({ deleted: true, id: decodedId });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to delete scan.';
    return NextResponse.json({ error: message, code: 'DB_DELETE_ERROR' }, { status: 500 });
  }
}
