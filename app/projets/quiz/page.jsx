'use client';
import { useState } from 'react';
import AppLayout from '@/components/AppLayout';

const QUIZZES = [
  {
    id: 1, title: 'Quiz 1 Javascript', subtitle: 'Tester vos Connaissances en javascript',
    color: '#7c6fff', icon: '⚡',
    questions: [
      { q: '1. Dans quel élément on met le code javascript ?',             opts: ['a. <script>','b. <js>','c. <body>','d. <link>'],              ans: 0 },
      { q: '2. Quel attribut pour référencer un script externe ?',         opts: ['a. src','b. rel','c. type','d. href'],                         ans: 0 },
      { q: '3. Comment afficher "hello" sur un message alert ?',           opts: ['a. msg("hello")','b. alertbox("hello")','c. documentwrite("hello")','d. alert("hello")'], ans: 3 },
      { q: '4. Comment déclarer une variable JavaScript ?',                opts: ['a. variable x','b. var x','c. int x','d. v x'],               ans: 1 },
      { q: '5. Quelle méthode ajoute un élément à la fin d\'un tableau ?', opts: ['a. add()','b. append()','c. push()','d. insert()'],           ans: 2 },
    ],
  },
  {
    id: 2, title: 'Quiz 2 PHP', subtitle: 'Tester vos Connaissances en PHP',
    color: '#ff6b8a', icon: '🐘',
    questions: [
      { q: '1. Que signifie PHP ?',                                          opts: ['a. Page Helper Process','b. Programming Home Pages','c. PHP: Hypertext Preprocessor','d. Personal Home Page'], ans: 2 },
      { q: '2. Quelle fonction retourne la longueur d\'une chaîne ?',        opts: ['a. strlen','b. strlength','c. length','d. substr'],           ans: 0 },
      { q: '3. Sachant $num = 6. Valeur de $num += 2 ?',                     opts: ['a. 3','b. 8','c. 10','d. 12'],                               ans: 1 },
      { q: '4. Comment commenter une ligne PHP ?',                           opts: ['a. <!-- -->','b. # commentaire','c. // commentaire','d. b et c corrects'], ans: 3 },
      { q: '5. Quelle superglobale contient les données POST ?',             opts: ['a. $_GET','b. $_POST','c. $_FORM','d. $_REQUEST_POST'],       ans: 1 },
    ],
  },
];

function QuizForm({ quiz, onBack }) {
  const [answers,   setAnswers]   = useState(Array(quiz.questions.length).fill(null));
  const [submitted, setSubmitted] = useState(false);
  const [score,     setScore]     = useState(0);
  const [saving,    setSaving]    = useState(false);

  const handleSubmit = async () => {
    let s = 0;
    answers.forEach((a, i) => { if (a === quiz.questions[i].ans) s++; });
    setScore(s);
    setSubmitted(true);
    const note = Math.round((s / quiz.questions.length) * 20);
    alert(`Votre note : ${s}/${quiz.questions.length} (${note}/20)`);

    // Sauvegarder dans la BD
    setSaving(true);
    try {
      await fetch('/api/quiz-results', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quizNum: quiz.id, score: s, total: quiz.questions.length }),
      });
    } catch {}
    setSaving(false);
  };

  const note20 = Math.round((score / quiz.questions.length) * 20);

  return (
    <div style={{ maxWidth:'680px' }}>
      <button onClick={onBack} style={{ marginBottom:'14px', padding:'6px 14px', background:'transparent', border:'1px solid #25253a', borderRadius:'7px', color:'#80809a', cursor:'pointer', fontSize:'13px', fontFamily:'Inter,sans-serif' }}>
        ← Retour
      </button>

      <div style={{ background:'#111118', border:`1px solid ${quiz.color}30`, borderRadius:'12px', overflow:'hidden' }}>
        <div style={{ padding:'22px 26px', borderBottom:`1px solid ${quiz.color}20`, textAlign:'center', background:`linear-gradient(135deg,${quiz.color}0e,transparent)` }}>
          <div style={{ fontSize:'30px', marginBottom:'8px' }}>{quiz.icon}</div>
          <h2 style={{ fontFamily:'Syne,sans-serif', fontSize:'20px', fontWeight:'800', color:quiz.color }}>{quiz.title}</h2>
          <p style={{ color:'#80809a', fontSize:'13px', marginTop:'4px' }}>{quiz.subtitle}</p>
        </div>

        <div style={{ padding:'22px 26px' }}>
          {quiz.questions.map((q, qi) => (
            <div key={qi} style={{ marginBottom:'20px', padding:'18px', background:'rgba(9,9,16,0.6)', borderRadius:'9px', border:'1px solid #1e1e28' }}>
              <div style={{ fontWeight:'600', color:'#eaeaf5', marginBottom:'12px', fontSize:'14px', lineHeight:'1.5' }}>{q.q}</div>
              <div style={{ display:'flex', flexDirection:'column', gap:'7px' }}>
                {q.opts.map((opt, oi) => {
                  let bg = 'transparent', bd = '1px solid #25253a', col = '#80809a';
                  if (answers[qi] === oi && !submitted) { bg = `${quiz.color}14`; bd = `1px solid ${quiz.color}50`; col = quiz.color; }
                  if (submitted) {
                    if (oi === q.ans)          { bg = 'rgba(61,219,164,0.1)'; bd = '1px solid rgba(61,219,164,0.4)'; col = '#3ddba4'; }
                    else if (answers[qi] === oi) { bg = 'rgba(255,107,138,0.1)'; bd = '1px solid rgba(255,107,138,0.3)'; col = '#ff6b8a'; }
                  }
                  return (
                    <label key={oi} style={{ display:'flex', alignItems:'center', gap:'10px', padding:'9px 13px', background:bg, border:bd, borderRadius:'7px', cursor:submitted?'default':'pointer', color:col, fontSize:'13px', transition:'all 0.15s' }}>
                      <input type="radio" name={`q${qi}`} disabled={submitted} checked={answers[qi] === oi}
                        onChange={() => { const a = [...answers]; a[qi] = oi; setAnswers(a); }}
                        style={{ accentColor: quiz.color }} />
                      {opt}
                      {submitted && oi === q.ans && <span style={{ marginLeft:'auto' }}>✓</span>}
                    </label>
                  );
                })}
              </div>
            </div>
          ))}

          {submitted ? (
            <div style={{ textAlign:'center', padding:'18px', background:`${quiz.color}0e`, border:`1px solid ${quiz.color}30`, borderRadius:'10px' }}>
              <div style={{ fontSize:'28px', marginBottom:'8px' }}>{note20 >= 10 ? '🎉' : '📚'}</div>
              <div style={{ fontFamily:'Syne,sans-serif', fontSize:'22px', fontWeight:'800', color:quiz.color }}>Note : {note20}/20</div>
              <div style={{ color:'#80809a', fontSize:'13px', marginTop:'4px' }}>{score}/{quiz.questions.length} bonnes réponses</div>
              {saving
                ? <div style={{ color:'#80809a', fontSize:'12px', marginTop:'8px' }}>Enregistrement en BD…</div>
                : <div style={{ color:'#3ddba4', fontSize:'12px', marginTop:'8px' }}>✓ Note enregistrée dans master_rsi2.etudiants</div>
              }
            </div>
          ) : (
            <button onClick={handleSubmit}
              style={{ width:'100%', padding:'12px', background:`linear-gradient(135deg,${quiz.color},${quiz.color}cc)`, border:'none', borderRadius:'8px', color:'#fff', fontWeight:'700', fontSize:'14px', cursor:'pointer', fontFamily:'Inter,sans-serif' }}>
              Submit result
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function QuizPage() {
  const [active, setActive] = useState(null);
  const quiz = QUIZZES.find(q => q.id === active);

  return (
    <AppLayout title="Quiz">
      {quiz ? (
        <QuizForm quiz={quiz} onBack={() => setActive(null)} />
      ) : (
        <div>
          <div style={{ marginBottom:'24px' }}>
            <h1 style={{ fontFamily:'Syne,sans-serif', fontSize:'20px', fontWeight:'800', color:'#eaeaf5' }}>? Quiz interactif</h1>
            <p style={{ color:'#80809a', fontSize:'13px', marginTop:'4px' }}>
              La note est enregistrée dans <code style={{ color:'#7c6fff', background:'#1e1e2e', padding:'1px 7px', borderRadius:'4px' }}>master_rsi2.etudiants</code>
            </p>
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'20px', maxWidth:'680px' }}>
            {QUIZZES.map(q => (
              <div key={q.id} onClick={() => setActive(q.id)}
                style={{ background:'#111118', border:`1px solid ${q.color}30`, borderRadius:'14px', padding:'26px', cursor:'pointer', transition:'all 0.2s', textAlign:'center' }}
                onMouseEnter={e => { const el = e.currentTarget; el.style.transform='translateY(-3px)'; el.style.boxShadow=`0 10px 32px ${q.color}20`; }}
                onMouseLeave={e => { const el = e.currentTarget; el.style.transform='translateY(0)';   el.style.boxShadow='none'; }}>
                <div style={{ fontSize:'42px', marginBottom:'10px' }}>{q.icon}</div>
                <div style={{ fontSize:'10px', color:'#80809a', textTransform:'uppercase', letterSpacing:'0.1em', marginBottom:'5px' }}>QUIZZ : N°{q.id}</div>
                <h3 style={{ fontFamily:'Syne,sans-serif', fontSize:'15px', fontWeight:'700', color:q.color, marginBottom:'5px' }}>{q.title}</h3>
                <p style={{ fontSize:'12px', color:'#80809a', marginBottom:'14px' }}>{q.questions.length} questions</p>
                <div style={{ padding:'9px 18px', background:`${q.color}12`, border:`1px solid ${q.color}35`, borderRadius:'8px', color:q.color, fontSize:'13px', fontWeight:'600' }}>
                  Commencer →
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </AppLayout>
  );
}
