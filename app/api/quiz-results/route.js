import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getServerUser } from '@/lib/auth';

// POST /api/quiz-results - sauvegarder la note du quiz dans note1 ou note2
export async function POST(request) {
  const user = await getServerUser();
  if (!user) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });

  try {
    const { quizNum, score, total } = await request.json();
    const note = Math.round((score / total) * 20);

    // quizNum 1 → note1, quizNum 2 → note2
    const field = quizNum === 1 ? 'note1' : 'note2';

    await pool.query(
      `UPDATE etudiants SET ${field} = ?, moyenne = (note1 + note2) / 2 WHERE id = ?`,
      [note, user.id]
    );

    return NextResponse.json({ success: true, note, field });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
