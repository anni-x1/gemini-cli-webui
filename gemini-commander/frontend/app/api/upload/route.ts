/**
 * @file route.ts
 * @description API route handler for uploading dropped files to temporary storage.
 * @module uploadRoute
 */

import { mkdir, writeFile } from 'fs/promises';
import path from 'path';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file');

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'Missing file' }, { status: 400 });
    }

    const uploadDir = '/tmp/gemini-commander';
    await mkdir(uploadDir, { recursive: true });

    const buffer = Buffer.from(await file.arrayBuffer());
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const targetPath = path.join(uploadDir, `${Date.now()}-${safeName}`);

    await writeFile(targetPath, buffer);

    return NextResponse.json({ path: targetPath });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown upload error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
