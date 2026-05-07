import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import bcrypt from 'bcryptjs';
import { getServerUser } from '@/lib/auth';

// GET /api/etudiants - liste tous les étudiants
export async function GET() {
  const user = await getServerUser();
  if (!user) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });

  try {
    const [rows] = await pool.query(
      'SELECT id, login, nom, note1, note2, moyenne, longitude, latitude FROM etudiants ORDER BY id'
    );
    return NextResponse.json({ etudiants: rows });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// POST /api/etudiants - créer un étudiant
export async function POST(request) {
  const user = await getServerUser();
  if (!user) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });

  try {
    const body = await request.json();
    const { login, pass, nom, note1 = 0, note2 = 0, longitude = 0, latitude = 0 } = body;

    if (!login || !pass || !nom) {
      return NextResponse.json({ error: 'Champs obligatoires: login, pass, nom' }, { status: 400 });
    }

    const moyenne = ((parseFloat(note1) + parseFloat(note2)) / 2).toFixed(2);
    const hashedPass = await bcrypt.hash(pass, 10);

    const [result] = await pool.query(
      'INSERT INTO etudiants (login, pass, nom, note1, note2, moyenne, longitude, latitude) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [login, hashedPass, nom, note1, note2, moyenne, longitude, latitude]
    );

    return NextResponse.json({ success: true, id: result.insertId }, { status: 201 });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return NextResponse.json({ error: 'Ce login existe déjà' }, { status: 409 });
    }
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
