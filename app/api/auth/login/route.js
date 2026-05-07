import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import bcrypt from 'bcryptjs';
import { signToken } from '@/lib/auth';

export async function POST(request) {
  try {
    const { login, pass } = await request.json();

    if (!login || !pass) {
      return NextResponse.json({ error: 'Login et mot de passe requis' }, { status: 400 });
    }

    const [rows] = await pool.query(
      'SELECT id, login, pass, nom FROM etudiants WHERE login = ? LIMIT 1',
      [login.trim()]
    );

    if (rows.length === 0) {
      return NextResponse.json({ error: 'Identifiants incorrects' }, { status: 401 });
    }

    const user = rows[0];

    // Vérifier que le hash existe en BD
    if (!user.pass || typeof user.pass !== 'string') {
      return NextResponse.json({ error: 'Compte non configuré — mot de passe manquant en BD' }, { status: 401 });
    }

    // Supporter les deux formats : hash bcrypt ET mot de passe en clair (migration)
    let valid = false;
    if (user.pass.startsWith('$2')) {
      // Hash bcrypt
      valid = await bcrypt.compare(pass, user.pass);
    } else {
      // Mot de passe en clair (ancien format) — comparaison directe
      valid = (pass === user.pass);
    }

    if (!valid) {
      return NextResponse.json({ error: 'Identifiants incorrects' }, { status: 401 });
    }

    const token = signToken({ id: user.id, login: user.login, nom: user.nom });

    const response = NextResponse.json({
      success: true,
      user: { id: user.id, login: user.login, nom: user.nom }
    });

    response.cookies.set('rsi_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 8 * 60 * 60,
      path: '/',
      sameSite: 'lax',
    });

    return response;
  } catch (err) {
    console.error('Login error:', err);
    return NextResponse.json({ error: 'Erreur serveur: ' + err.message }, { status: 500 });
  }
}
