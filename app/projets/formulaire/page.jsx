'use client';
import { useEffect, useState } from 'react';
import AppLayout from '@/components/AppLayout';

export default function FormulairePage() {
  const [view,      setView]      = useState('form');
  const [etudiants, setEtudiants] = useState([]);
  const [loading,   setLoading]   = useState(false);
  const [success,   setSuccess]   = useState('');
  const [error,     setError]     = useState('');
  const [editId,    setEditId]    = useState(null);
  const [editData,  setEditData]  = useState({});
  const [form,      setForm]      = useState({
    nom:'', prenom:'', cne:'', module1:'', module2:'', module3:''
  });

  const fetchList = () => {
    setLoading(true);
    fetch('/api/etudiants')
      .then(r => r.json())
      .then(d => { setEtudiants(d.etudiants || []); setLoading(false); })
      .catch(() => setLoading(false));
  };

  useEffect(() => { fetchList(); }, []);

  const calcMoy = (m1, m2, m3) =>
    (((parseFloat(m1)||0) + (parseFloat(m2)||0) + (parseFloat(m3)||0)) / 3).toFixed(2);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    try {
      const res = await fetch('/api/etudiants', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          login:    form.cne,
          pass:     form.cne,
          nom:      `${form.nom} ${form.prenom}`,
          note1:    parseFloat(form.module1) || 0,
          note2:    parseFloat(form.module2) || 0,
          moyenne:  parseFloat(calcMoy(form.module1, form.module2, form.module3)),
          latitude: 0,
          longitude: 0,
        }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error); return; }
      setSuccess('Étudiant ajouté dans la BD avec succès !');
      setForm({ nom:'', prenom:'', cne:'', module1:'', module2:'', module3:'' });
      fetchList();
    } catch { setError('Erreur réseau'); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Supprimer cet étudiant ?')) return;
    await fetch(`/api/etudiants/${id}`, { method: 'DELETE' });
    fetchList();
  };

  const startEdit = (et) => {
    const parts = (et.nom || '').split(' ');
    setEditId(et.id);
    setEditData({
      nom:     parts[0] || '',
      prenom:  parts.slice(1).join(' ') || '',
      module1: et.note1 || 0,
      module2: et.note2 || 0,
      module3: et.note3 || 0,
    });
  };

  const saveEdit = async () => {
    await fetch(`/api/etudiants/${editId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nom:      `${editData.nom} ${editData.prenom}`,
        note1:    parseFloat(editData.module1) || 0,
        note2:    parseFloat(editData.module2) || 0,
        moyenne:  parseFloat(calcMoy(editData.module1, editData.module2, editData.module3)),
        latitude: 0,
        longitude: 0,
      }),
    });
    setEditId(null);
    fetchList();
  };

  const inp = {
    width:'100%', padding:'10px 12px', background:'#0d0d14',
    border:'1px solid #25253a', borderRadius:'7px', color:'#eaeaf5',
    fontFamily:'time new roman', fontSize:'13px', outline:'none',
  };
  const lbl = {
    display:'block', fontSize:'11px', color:'#80809a',
    marginBottom:'4px', textTransform:'uppercase', letterSpacing:'0.07em',
  };
  const inpFocus = e => (e.target.style.borderColor = '#7c6fff');
  const inpBlur  = e => (e.target.style.borderColor = '#25253a');

  return (
    <AppLayout title="Formulaire">
      <div>

        {/* ── Header ─────────────────────────────────────────── */}
        <div style={{ marginBottom:'22px', display:'flex', justifyContent:'space-between', alignItems:'flex-end' }}>
          <div>
            <h1 style={{ fontFamily:'Syne,sans-serif', fontSize:'20px', fontWeight:'800', color:'#eaeaf5' }}>
              ✎ Gestion de formulaire avec les fichiers
            </h1>
            <p style={{ color:'#80809a', fontSize:'13px', marginTop:'4px' }}>
              Données sauvegardées dans{' '}
              <code style={{ color:'#7c6fff', background:'#1e1e2e', padding:'1px 7px', borderRadius:'4px' }}>master_rsi2.etudiants</code>
              {' '}&amp;{' '}
              <code style={{ color:'#7c6fff', background:'#1e1e2e', padding:'1px 7px', borderRadius:'4px' }}>master_rsi2020.txt</code>
            </p>
          </div>
          <div style={{ display:'flex', gap:'8px' }}>
            {[
              ['form', '✎ Formulaire'],
              ['list', `📋 Consulter liste (${etudiants.length})`],
            ].map(([v, l]) => (
              <button key={v} onClick={() => { setView(v); if (v==='list') fetchList(); }}
                style={{ padding:'8px 14px', background: view===v ? '#7c6fff' : 'transparent', border:'1px solid '+(view===v?'#7c6fff':'#25253a'), borderRadius:'7px', color: view===v?'#fff':'#80809a', cursor:'pointer', fontSize:'13px', fontFamily:'Inter,sans-serif' }}>
                {l}
              </button>
            ))}
          </div>
        </div>

        {/* ── FORMULAIRE ─────────────────────────────────────── */}
        {view === 'form' ? (
          <div style={{ maxWidth:'540px' }}>
            <div style={{ background:'#111118', border:'1px solid #25253a', borderRadius:'12px', padding:'28px' }}>
              <h2 style={{ fontSize:'15px', fontWeight:'700', color:'#eaeaf5', marginBottom:'22px', paddingBottom:'12px', borderBottom:'1px solid #1e1e28' }}>
                Gestion de formulaire avec les fichiers
              </h2>

              {success && (
                <div style={{ background:'rgba(61,219,164,0.1)', border:'1px solid rgba(61,219,164,0.3)', borderRadius:'8px', padding:'9px 14px', marginBottom:'14px', color:'#3ddba4', fontSize:'13px' }}>
                  ✅ {success}
                </div>
              )}
              {error && (
                <div style={{ background:'rgba(255,107,138,0.1)', border:'1px solid rgba(255,107,138,0.3)', borderRadius:'8px', padding:'9px 14px', marginBottom:'14px', color:'#ff6b8a', fontSize:'13px' }}>
                  ⚠ {error}
                </div>
              )}

              <form onSubmit={handleSubmit}>

                {/* 1. Informations */}
                <div style={{ fontSize:'13px', fontWeight:'700', color:'#7c6fff', marginBottom:'14px' }}>
                  1. Informations
                </div>

                <div style={{ marginBottom:'12px' }}>
                  <label style={lbl}>Nom</label>
                  <input type="text" value={form.nom} placeholder="Nom"
                    onChange={e => setForm(p=>({...p, nom:e.target.value}))} required
                    style={inp} onFocus={inpFocus} onBlur={inpBlur} />
                </div>

                <div style={{ marginBottom:'12px' }}>
                  <label style={lbl}>Prénom</label>
                  <input type="text" value={form.prenom} placeholder="Prénom"
                    onChange={e => setForm(p=>({...p, prenom:e.target.value}))} required
                    style={inp} onFocus={inpFocus} onBlur={inpBlur} />
                </div>

                <div style={{ marginBottom:'22px' }}>
                  <label style={lbl}>CNE</label>
                  <input type="text" value={form.cne} placeholder="Code national étudiant"
                    onChange={e => setForm(p=>({...p, cne:e.target.value}))} required
                    style={inp} onFocus={inpFocus} onBlur={inpBlur} />
                </div>

                {/* 2. Notes des modules */}
                <div style={{ fontSize:'13px', fontWeight:'700', color:'#ff6b8a', marginBottom:'14px' }}>
                  2. Notes des modules
                </div>

                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:'12px', marginBottom:'16px' }}>
                  {[['Module 1','module1'],['Module 2','module2'],['Module 3','module3']].map(([l,k]) => (
                    <div key={k}>
                      <label style={lbl}>{l}</label>
                      <input type="number" min="0" max="20" value={form[k]}
                        placeholder="Note m"
                        onChange={e => setForm(p=>({...p, [k]:e.target.value}))}
                        style={inp} onFocus={inpFocus} onBlur={inpBlur} />
                    </div>
                  ))}
                </div>

                {/* Aperçu moyenne */}
                {(form.module1 || form.module2 || form.module3) && (
                  <div style={{ background:'rgba(124,111,255,0.06)', border:'1px solid rgba(124,111,255,0.2)', borderRadius:'7px', padding:'9px 14px', marginBottom:'16px', display:'flex', justifyContent:'space-between', fontSize:'13px' }}>
                    <span style={{ color:'#80809a' }}>Moyenne calculée</span>
                    <span style={{ color:'#7c6fff', fontWeight:'700' }}>
                      {calcMoy(form.module1, form.module2, form.module3)} / 20
                    </span>
                  </div>
                )}

                <button type="submit"
                  style={{ width:'100%', padding:'12px', background:'linear-gradient(135deg,#7c6fff,#9c8fff)', border:'none', borderRadius:'8px', color:'#fff', fontWeight:'700', fontSize:'14px', cursor:'pointer', fontFamily:'Inter,sans-serif', boxShadow:'0 4px 18px rgba(124,111,255,0.3)' }}>
                  Valider
                </button>
                <button type="button" onClick={() => { setView('list'); fetchList(); }}
                  style={{ width:'100%', marginTop:'8px', padding:'10px', background:'transparent', border:'1px solid #25253a', borderRadius:'8px', color:'#7c6fff', cursor:'pointer', fontSize:'13px', fontFamily:'Inter,sans-serif' }}>
                  Consulter liste
                </button>

              </form>
            </div>
          </div>

        ) : (
          /* ── LISTE ───────────────────────────────────────────── */
          <div style={{ background:'#111118', border:'1px solid #25253a', borderRadius:'12px', overflow:'hidden' }}>
            <div style={{ padding:'16px 22px', borderBottom:'1px solid #25253a', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
              <h2 style={{ fontSize:'14px', fontWeight:'700', color:'#eaeaf5' }}>
                Liste des étudiants enregistrés dans le fichier
              </h2>
              <div style={{ display:'flex', gap:'8px', alignItems:'center' }}>
                <span style={{ padding:'3px 10px', background:'rgba(124,111,255,0.12)', border:'1px solid rgba(124,111,255,0.25)', borderRadius:'20px', fontSize:'12px', color:'#7c6fff' }}>
                  {etudiants.length} enreg.
                </span>
                <button onClick={fetchList}
                  style={{ padding:'5px 12px', background:'transparent', border:'1px solid #25253a', borderRadius:'6px', color:'#80809a', cursor:'pointer', fontSize:'12px' }}>
                  ↺ Refresh
                </button>
              </div>
            </div>

            {loading ? (
              <div style={{ padding:'40px', textAlign:'center', color:'#80809a' }}>Chargement…</div>
            ) : etudiants.length === 0 ? (
              <div style={{ padding:'40px', textAlign:'center', color:'#80809a', fontSize:'13px' }}>
                Aucun étudiant enregistré.
              </div>
            ) : (
              <div style={{ overflowX:'auto' }}>
                <table style={{ width:'100%', borderCollapse:'collapse' }}>
                  <thead>
                    <tr>
                      {['CNE','Nom','Prénom','Module 1','Module 2','Module 3','Moyenne','Modifier'].map(h => (
                        <th key={h} style={{ background:'rgba(10,10,18,0.8)', color:'#80809a', fontSize:'11px', textTransform:'uppercase', letterSpacing:'0.05em', padding:'11px 14px', textAlign:'left', borderBottom:'1px solid #25253a' }}>
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {etudiants.map(et => {
                      const parts  = (et.nom || '').split(' ');
                      const nom    = parts[0] || '';
                      const prenom = parts.slice(1).join(' ') || '';
                      const inpEdit = { padding:'6px 8px', background:'#0d0d14', border:'1px solid #7c6fff', borderRadius:'5px', color:'#eaeaf5', fontSize:'12px', outline:'none' };
                      return (
                        <tr key={et.id}>
                          {editId === et.id ? (
                            <>
                              <td style={{ padding:'10px 14px', borderBottom:'1px solid #1e1e28', fontSize:'12px', color:'#80809a' }}>{et.login}</td>
                              <td style={{ padding:'10px 14px', borderBottom:'1px solid #1e1e28' }}>
                                <input value={editData.nom} onChange={e => setEditData(p=>({...p,nom:e.target.value}))} style={{...inpEdit, width:'90px'}} />
                              </td>
                              <td style={{ padding:'10px 14px', borderBottom:'1px solid #1e1e28' }}>
                                <input value={editData.prenom} onChange={e => setEditData(p=>({...p,prenom:e.target.value}))} style={{...inpEdit, width:'90px'}} />
                              </td>
                              {['module1','module2','module3'].map(k => (
                                <td key={k} style={{ padding:'10px 14px', borderBottom:'1px solid #1e1e28' }}>
                                  <input type="number" min="0" max="20" value={editData[k]}
                                    onChange={e => setEditData(p=>({...p,[k]:e.target.value}))}
                                    style={{...inpEdit, width:'55px'}} />
                                </td>
                              ))}
                              <td style={{ padding:'10px 14px', borderBottom:'1px solid #1e1e28', color:'#7c6fff', fontSize:'13px', fontWeight:'700' }}>
                                {calcMoy(editData.module1, editData.module2, editData.module3)}
                              </td>
                              <td style={{ padding:'10px 14px', borderBottom:'1px solid #1e1e28' }}>
                                <button onClick={saveEdit} style={{ padding:'4px 10px', background:'#3ddba4', border:'none', borderRadius:'5px', color:'#090910', fontWeight:'700', cursor:'pointer', fontSize:'12px', marginRight:'5px' }}>✓</button>
                                <button onClick={() => setEditId(null)} style={{ padding:'4px 10px', background:'transparent', border:'1px solid #25253a', borderRadius:'5px', color:'#80809a', cursor:'pointer', fontSize:'12px' }}>✗</button>
                              </td>
                            </>
                          ) : (
                            <>
                              <td style={{ padding:'11px 14px', borderBottom:'1px solid #1e1e28', fontSize:'13px', color:'#eaeaf5', fontFamily:'JetBrains Mono,monospace' }}>{et.login}</td>
                              <td style={{ padding:'11px 14px', borderBottom:'1px solid #1e1e28', fontSize:'13px', color:'#eaeaf5' }}>{nom}</td>
                              <td style={{ padding:'11px 14px', borderBottom:'1px solid #1e1e28', fontSize:'13px', color:'#eaeaf5' }}>{prenom}</td>
                              {[et.note1, et.note2, et.note2].map((v, i) => (
                                <td key={i} style={{ padding:'11px 14px', borderBottom:'1px solid #1e1e28', fontSize:'13px', fontWeight:'600', color: v >= 10 ? '#3ddba4' : '#ff6b8a' }}>{v}</td>
                              ))}
                              <td style={{ padding:'11px 14px', borderBottom:'1px solid #1e1e28', fontSize:'13px', fontWeight:'700', color: et.moyenne >= 10 ? '#3ddba4' : '#ff6b8a' }}>
                                {parseFloat(et.moyenne).toFixed(2)}
                              </td>
                              <td style={{ padding:'11px 14px', borderBottom:'1px solid #1e1e28' }}>
                                <button onClick={() => startEdit(et)} style={{ padding:'4px 10px', background:'rgba(124,111,255,0.12)', border:'1px solid rgba(124,111,255,0.25)', borderRadius:'5px', color:'#7c6fff', cursor:'pointer', fontSize:'12px', marginRight:'5px' }}>Modifier</button>
                                <button onClick={() => handleDelete(et.id)} style={{ padding:'4px 10px', background:'rgba(255,107,138,0.1)', border:'1px solid rgba(255,107,138,0.25)', borderRadius:'5px', color:'#ff6b8a', cursor:'pointer', fontSize:'12px' }}>✕</button>
                              </td>
                            </>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
