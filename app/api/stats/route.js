import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getServerUser } from '@/lib/auth';

export async function GET() {
  const user = await getServerUser();
  if (!user) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });

  try {
    const [rows] = await pool.query(
      'SELECT nom, note1, note2, moyenne FROM etudiants ORDER BY moyenne DESC'
    );
    return NextResponse.json({ stats: rows });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
