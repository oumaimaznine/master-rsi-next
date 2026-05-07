'use client';
import { useState } from 'react';
import AppLayout from '@/components/AppLayout';

function genRandom(rows, cols) {
  return Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => Math.floor(Math.random() * 9) + 1)
  );
}

function addMat(a, b) {
  if (!a || !b || a.length !== b.length || a[0].length !== b[0].length) return null;
  return a.map((row, i) => row.map((v, j) => v + b[i][j]));
}

function mulMat(a, b) {
  if (!a || !b || a[0].length !== b.length) return null;
  const res = Array.from({ length: a.length }, () => Array(b[0].length).fill(0));
  for (let i = 0; i < a.length; i++)
    for (let j = 0; j < b[0].length; j++)
      for (let k = 0; k < b.length; k++)
        res[i][j] += a[i][k] * b[k][j];
  return res;
}

function MatCard({ num, color, rows, cols, setRows, setCols, matrix, onGenerate }) {
  const inp = {
    width:'100%', padding:'9px 12px', background:'#0d0d14',
    border:'1px solid #25253a', borderRadius:'7px', color:'#eaeaf5',
    fontFamily:'time new roman', fontSize:'13px', outline:'none',
  };
  return (
    <div style={{ background:'#111118', border:`1px solid ${color}30`, borderRadius:'12px', padding:'20px' }}>
      <h3 style={{ fontSize:'13px', fontWeight:'700', color, marginBottom:'14px', paddingBottom:'8px', borderBottom:`1px solid ${color}20` }}>
        Matrice N°{num}
      </h3>
      <div style={{ fontSize:'12px', color:'#7c6fff', fontWeight:'600', marginBottom:'10px' }}>Saisie des dimensions</div>
      <div style={{ marginBottom:'10px' }}>
        <label style={{ fontSize:'11px', color:'#80809a', display:'block', marginBottom:'4px' }}>Nombres de lignes :</label>
        <input type="number" min="1" max="6" value={rows}
          onChange={e => setRows(Math.max(1, Math.min(6, parseInt(e.target.value)||1)))} style={inp} />
      </div>
      <div style={{ marginBottom:'14px' }}>
        <label style={{ fontSize:'11px', color:'#80809a', display:'block', marginBottom:'4px' }}>Nombres de colonnes :</label>
        <input type="number" min="1" max="6" value={cols}
          onChange={e => setCols(Math.max(1, Math.min(6, parseInt(e.target.value)||1)))} style={inp} />
      </div>
      <button onClick={onGenerate} style={{ padding:'8px 14px', background:color, border:'none', borderRadius:'7px', color: color === '#3ddba4' ? '#090910' : '#fff', fontWeight:'600', fontSize:'12px', cursor:'pointer', width:'100%', fontFamily:'Inter,sans-serif' }}>
        Générer des valeurs aléatoires
      </button>
      {matrix && (
        <div style={{ marginTop:'12px' }}>
          <div style={{ fontSize:'11px', color:'#80809a', marginBottom:'5px' }}>Valeurs générées :</div>
          <textarea readOnly value={matrix.map(r => r.join('  ')).join('\n')}
            style={{ width:'100%', background:'#0d0d14', border:'1px solid #25253a', borderRadius:'7px', color:'#eaeaf5', fontFamily:'JetBrains Mono,monospace', fontSize:'12px', padding:'10px', minHeight:'90px', outline:'none', resize:'vertical' }} />
        </div>
      )}
    </div>
  );
}

function ResultCard({ label, matrix, color }) {
  return (
    <div>
      <div style={{ fontSize:'12px', color:'#80809a', marginBottom:'6px', fontWeight:'600' }}>{label}</div>
      <textarea readOnly
        value={matrix ? matrix.map(r => r.join('  ')).join('\n') : ''}
        placeholder="—"
        style={{ width:'100%', background:'#0d0d14', border:`1px solid ${matrix ? color+'40' : '#25253a'}`, borderRadius:'7px', color: matrix ? '#eaeaf5' : '#40405a', fontFamily:'JetBrains Mono,monospace', fontSize:'12px', padding:'10px', minHeight:'110px', outline:'none', resize:'vertical' }}
      />
    </div>
  );
}

export default function MatricesPage() {
  const [r1,setR1] = useState(3); const [c1,setC1] = useState(3);
  const [r2,setR2] = useState(3); const [c2,setC2] = useState(3);
  const [m1,setM1] = useState(null);
  const [m2,setM2] = useState(null);
  const [sumR,setSumR] = useState(null);
  const [mulR,setMulR] = useState(null);
  const [err,setErr] = useState('');

  const clear = () => { setSumR(null); setMulR(null); setErr(''); };

  const calcSum = () => {
    if (!m1||!m2) { setErr('Générez d\'abord les deux matrices'); return; }
    const r = addMat(m1,m2);
    if (!r) { setErr('Somme impossible : dimensions différentes'); setSumR(null); return; }
    setSumR(r); setErr('');
  };

  const calcMul = () => {
    if (!m1||!m2) { setErr('Générez d\'abord les deux matrices'); return; }
    const r = mulMat(m1,m2);
    if (!r) { setErr(`Produit impossible : colonnes(M1)=${c1} ≠ lignes(M2)=${r2}`); setMulR(null); return; }
    setMulR(r); setErr('');
  };

  return (
    <AppLayout title="Matrices JS">
      <div>
        <div style={{ marginBottom:'22px' }}>
          <h1 style={{ fontFamily:'time new roman', fontSize:'20px', fontWeight:'800', color:'#eaeaf5' }}>⊞ Manipulation de matrices avec Javascript</h1>
          <p style={{ color:'#80809a', fontSize:'13px', marginTop:'4px' }}>Génération aléatoire, somme et produit matriciel — max 6×6</p>
        </div>

        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'14px', marginBottom:'16px' }}>
          <MatCard num={1} color="#7c6fff" rows={r1} cols={c1} setRows={setR1} setCols={setC1}
            matrix={m1} onGenerate={() => { setM1(genRandom(r1,c1)); clear(); }} />
          <MatCard num={2} color="#3ddba4" rows={r2} cols={c2} setRows={setR2} setCols={setC2}
            matrix={m2} onGenerate={() => { setM2(genRandom(r2,c2)); clear(); }} />
        </div>

        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'14px', marginBottom:'16px' }}>
          <button onClick={calcSum} style={{ padding:'11px', background:'rgba(124,111,255,0.14)', border:'1px solid rgba(124,111,255,0.35)', borderRadius:'8px', color:'#7c6fff', fontWeight:'600', fontSize:'13px', cursor:'pointer', fontFamily:'Inter,sans-serif' }}>
            Calculer Somme
          </button>
          <button onClick={calcMul} style={{ padding:'11px', background:'rgba(61,219,164,0.1)', border:'1px solid rgba(61,219,164,0.3)', borderRadius:'8px', color:'#3ddba4', fontWeight:'600', fontSize:'13px', cursor:'pointer', fontFamily:'Inter,sans-serif' }}>
            Calculer Produit
          </button>
        </div>

        {err && (
          <div style={{ background:'rgba(255,107,138,0.1)', border:'1px solid rgba(255,107,138,0.3)', borderRadius:'8px', padding:'9px 14px', marginBottom:'14px', color:'#ff6b8a', fontSize:'13px' }}>
            ⚠ {err}
          </div>
        )}

        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'14px' }}>
          <ResultCard label="Résultat de la Somme :" matrix={sumR} color="#7c6fff" />
          <ResultCard label="Résultat du Produit :"  matrix={mulR} color="#3ddba4" />
        </div>

        <div style={{ marginTop:'16px', background:'rgba(124,111,255,0.05)', border:'1px solid rgba(124,111,255,0.15)', borderRadius:'8px', padding:'10px 14px', fontSize:'12px', color:'#80809a' }}>
          💡 Somme : dimensions identiques requises. Produit : colonnes(M1) = lignes(M2).
        </div>
      </div>
    </AppLayout>
  );
}
