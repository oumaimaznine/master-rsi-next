import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getServerUser } from '@/lib/auth';

// GET /api/etudiants/[id]
export async function GET(request, { params }) {
  const user = await getServerUser();
  if (!user) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });

  try {
    const [rows] = await pool.query(
      'SELECT id, login, nom, note1, note2, moyenne, longitude, latitude FROM etudiants WHERE id = ?',
      [params.id]
    );
    if (rows.length === 0) return NextResponse.json({ error: 'Étudiant non trouvé' }, { status: 404 });
    return NextResponse.json({ etudiant: rows[0] });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// PUT /api/etudiants/[id] - modifier
export async function PUT(request, { params }) {
  const user = await getServerUser();
  if (!user) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });

  try {
    const body = await request.json();
    const { nom, note1, note2, longitude, latitude } = body;
    const moyenne = ((parseFloat(note1 || 0) + parseFloat(note2 || 0)) / 2).toFixed(2);

    await pool.query(
      'UPDATE etudiants SET nom=?, note1=?, note2=?, moyenne=?, longitude=?, latitude=? WHERE id=?',
      [nom, note1, note2, moyenne, longitude, latitude, params.id]
    );
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// DELETE /api/etudiants/[id]
export async function DELETE(request, { params }) {
  const user = await getServerUser();
  if (!user) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });

  try {
    await pool.query('DELETE FROM etudiants WHERE id = ?', [params.id]);
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
