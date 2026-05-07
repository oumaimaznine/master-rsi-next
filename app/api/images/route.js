import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getServerUser } from '@/lib/auth';

// GET /api/images - liste toutes les images
export async function GET() {
  const user = await getServerUser();
  if (!user) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });

  try {
    const [rows] = await pool.query(
      'SELECT id, name, type, size, bin_img FROM images ORDER BY id DESC'
    );

    // Convertir bin_img (Buffer) en base64
    const images = rows.map(row => ({
      id: row.id,
      name: row.name,
      type: row.type,
      size: row.size,
      dataUrl: row.bin_img
        ? `data:image/${row.type};base64,${Buffer.from(row.bin_img).toString('base64')}`
        : null,
    }));

    return NextResponse.json({ images });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// POST /api/images - insérer une image
export async function POST(request) {
  const user = await getServerUser();
  if (!user) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });

  try {
    const formData = await request.formData();
    const file = formData.get('image');

    if (!file) return NextResponse.json({ error: 'Aucun fichier fourni' }, { status: 400 });

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Extraire extension
    const nameParts = file.name.split('.');
    const ext = nameParts[nameParts.length - 1].toLowerCase().substring(0, 6);

    const [result] = await pool.query(
      'INSERT INTO images (name, type, size, bin_img) VALUES (?, ?, ?, ?)',
      [file.name.substring(0, 20), ext, buffer.length, buffer]
    );

    return NextResponse.json({ success: true, id: result.insertId }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
