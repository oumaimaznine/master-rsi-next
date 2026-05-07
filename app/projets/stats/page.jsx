'use client';
import { useEffect, useRef, useState } from 'react';
import AppLayout from '@/components/AppLayout';

const PALETTE = ['#7c6fff','#ff6b8a','#3ddba4','#f5c542','#42a5f5','#fd9644','#a55eea'];

export default function StatsPage() {
  const canvasRef  = useRef(null);
  const chartRef   = useRef(null);
  const [stats,    setStats]    = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState('');
  const [type,     setType]     = useState('bar');

  const fetchStats = () => {
    setLoading(true);
    fetch('/api/stats')
      .then(r => r.json())
      .then(d => { setStats(d.stats || []); setLoading(false); })
      .catch(() => { setError('Erreur de connexion à la BD'); setLoading(false); });
  };

  useEffect(() => { fetchStats(); }, []);

  useEffect(() => {
    if (!canvasRef.current || stats.length === 0) return;

    const build = async () => {
      const { Chart, registerables } = await import('chart.js');
      Chart.register(...registerables);
      if (chartRef.current) chartRef.current.destroy();

      const ctx = canvasRef.current.getContext('2d');
      const labels = stats.map(s => s.nom);
      const moyennes = stats.map(s => parseFloat(s.moyenne) || 0);
      const note1s   = stats.map(s => parseFloat(s.note1)   || 0);
      const note2s   = stats.map(s => parseFloat(s.note2)   || 0);

      const datasets = type === 'radar'
        ? [
            { label:'Note 1',   data:note1s,   backgroundColor:'rgba(124,111,255,0.15)', borderColor:'#7c6fff', borderWidth:2, pointBackgroundColor:'#7c6fff' },
            { label:'Note 2',   data:note2s,   backgroundColor:'rgba(255,107,138,0.15)', borderColor:'#ff6b8a', borderWidth:2, pointBackgroundColor:'#ff6b8a' },
            { label:'Moyenne',  data:moyennes, backgroundColor:'rgba(61,219,164,0.15)',  borderColor:'#3ddba4', borderWidth:2, pointBackgroundColor:'#3ddba4' },
          ]
        : [{
            label:'Moyenne des étudiants du Master RSI',
            data:  moyennes,
            backgroundColor: stats.map((_,i) => PALETTE[i % PALETTE.length] + 'cc'),
            borderColor:     stats.map((_,i) => PALETTE[i % PALETTE.length]),
            borderWidth: type === 'line' ? 2 : 1,
            borderRadius: type === 'bar' ? 7 : 0,
            tension: 0.4,
            fill:  type === 'line',
            pointRadius: 6,
          }];

      chartRef.current = new Chart(ctx, {
        type,
        data: { labels, datasets },
        options: {
          responsive: true,
          plugins: {
            legend: { labels: { color:'#eaeaf5', font:{ family:'Inter,sans-serif', size:12 } } },
            title:  { display:true, text:'Moyenne des étudiants du Master RSI', color:'#eaeaf5', font:{ size:14, weight:'bold' } },
          },
          scales: type !== 'radar' ? {
            x: { ticks:{ color:'#80809a' }, grid:{ color:'rgba(255,255,255,0.05)' } },
            y: { ticks:{ color:'#80809a' }, grid:{ color:'rgba(255,255,255,0.05)' }, min:0, max:20 },
          } : {
            r: { ticks:{ color:'#80809a', backdropColor:'transparent' }, grid:{ color:'rgba(255,255,255,0.08)' }, pointLabels:{ color:'#eaeaf5' }, min:0, max:20 },
          },
        },
      });
    };

    build();
    return () => { if (chartRef.current) chartRef.current.destroy(); };
  }, [stats, type]);

  return (
    <AppLayout title="Statistiques">
      <div>
        <div style={{ marginBottom:'22px' }}>
          <h1 style={{ fontFamily:'Syne,sans-serif', fontSize:'20px', fontWeight:'800', color:'#eaeaf5' }}>≋ Statistiques avec chartJS</h1>
          <p style={{ color:'#80809a', fontSize:'13px', marginTop:'4px' }}>
            Données depuis <code style={{ color:'#7c6fff', background:'#1e1e2e', padding:'1px 7px', borderRadius:'4px' }}>master_rsi2.etudiants</code>
          </p>
        </div>

        {/* Controls */}
        <div style={{ display:'flex', gap:'8px', marginBottom:'18px', alignItems:'center' }}>
          {[['bar','📊 Barres'],['line','📈 Lignes'],['radar','🕸️ Radar']].map(([t,l]) => (
            <button key={t} onClick={() => setType(t)} style={{ padding:'8px 14px', background: type===t ? '#7c6fff' : 'transparent', border:'1px solid '+(type===t?'#7c6fff':'#25253a'), borderRadius:'7px', color:type===t?'#fff':'#80809a', cursor:'pointer', fontSize:'13px', fontFamily:'Inter,sans-serif' }}>
              {l}
            </button>
          ))}
          <button onClick={fetchStats} style={{ marginLeft:'auto', padding:'8px 14px', background:'transparent', border:'1px solid #25253a', borderRadius:'7px', color:'#80809a', cursor:'pointer', fontSize:'13px', fontFamily:'Inter,sans-serif' }}>
            ↺ Rafraîchir
          </button>
        </div>

        {error && <div style={{ background:'rgba(255,107,138,0.1)', border:'1px solid rgba(255,107,138,0.3)', borderRadius:'8px', padding:'9px 14px', marginBottom:'14px', color:'#ff6b8a', fontSize:'13px' }}>⚠ {error}</div>}

        {/* Chart */}
        <div style={{ background:'#111118', border:'1px solid #25253a', borderRadius:'12px', padding:'22px', marginBottom:'18px' }}>
          {loading ? (
            <div style={{ height:'300px', display:'flex', alignItems:'center', justifyContent:'center', color:'#80809a', fontSize:'13px' }}>
              Chargement des données depuis la BD…
            </div>
          ) : (
            <canvas ref={canvasRef} style={{ maxHeight:'380px' }} />
          )}
        </div>

        {/* Table */}
        {!loading && stats.length > 0 && (
          <div style={{ background:'#111118', border:'1px solid #25253a', borderRadius:'12px', overflow:'hidden' }}>
            <div style={{ padding:'14px 20px', borderBottom:'1px solid #25253a', fontSize:'13px', fontWeight:'700', color:'#eaeaf5' }}>
              Données des étudiants — master_rsi2.etudiants
            </div>
            <table style={{ width:'100%', borderCollapse:'collapse' }}>
              <thead>
                <tr>
                  {['Nom','Note 1 /20','Note 2 /20','Moyenne /20','Statut'].map(h => (
                    <th key={h} style={{ background:'rgba(9,9,16,0.7)', color:'#80809a', fontSize:'11px', textTransform:'uppercase', letterSpacing:'0.05em', padding:'10px 16px', textAlign:'left', borderBottom:'1px solid #25253a' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {stats.map((s, i) => {
                  const moy = parseFloat(s.moyenne) || 0;
                  const col = PALETTE[i % PALETTE.length];
                  return (
                    <tr key={s.nom}>
                      <td style={{ padding:'10px 16px', borderBottom:'1px solid #1e1e28', fontSize:'13px', display:'flex', alignItems:'center', gap:'8px' }}>
                        <span style={{ width:'9px', height:'9px', borderRadius:'50%', background:col, display:'inline-block', flexShrink:0 }} />
                        {s.nom}
                      </td>
                      <td style={{ padding:'10px 16px', borderBottom:'1px solid #1e1e28', fontSize:'13px', color: s.note1 >= 10 ? '#3ddba4' : '#ff6b8a', fontWeight:'600' }}>{s.note1}</td>
                      <td style={{ padding:'10px 16px', borderBottom:'1px solid #1e1e28', fontSize:'13px', color: s.note2 >= 10 ? '#3ddba4' : '#ff6b8a', fontWeight:'600' }}>{s.note2}</td>
                      <td style={{ padding:'10px 16px', borderBottom:'1px solid #1e1e28', fontSize:'13px', fontWeight:'700', color: moy >= 10 ? '#3ddba4' : '#ff6b8a' }}>{moy.toFixed(2)}</td>
                      <td style={{ padding:'10px 16px', borderBottom:'1px solid #1e1e28' }}>
                        <span style={{ padding:'3px 10px', borderRadius:'20px', fontSize:'11px', fontWeight:'600', background: moy>=10?'rgba(61,219,164,0.12)':'rgba(255,107,138,0.12)', color: moy>=10?'#3ddba4':'#ff6b8a', border:`1px solid ${moy>=10?'rgba(61,219,164,0.3)':'rgba(255,107,138,0.3)'}` }}>
                          {moy >= 10 ? 'Admis' : 'Ajourné'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
