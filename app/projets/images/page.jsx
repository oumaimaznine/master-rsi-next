'use client';
import { useEffect, useState, useRef } from 'react';
import AppLayout from '@/components/AppLayout';

export default function ImagesPage() {
  const [images,   setImages]   = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [uploading, setUploading] = useState(false);
  const [view,     setView]     = useState('insert');
  const [success,  setSuccess]  = useState('');
  const [error,    setError]    = useState('');
  const [preview,  setPreview]  = useState('');
  const [file,     setFile]     = useState(null);
  const [lightbox, setLightbox] = useState(null);
  const fileRef = useRef(null);

  const fetchImages = () => {
    setLoading(true);
    fetch('/api/images')
      .then(r => r.json())
      .then(d => { setImages(d.images || []); setLoading(false); })
      .catch(() => setLoading(false));
  };

  useEffect(() => { fetchImages(); }, []);

  const handleFile = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    const reader = new FileReader();
    reader.onload = ev => setPreview(ev.target.result);
    reader.readAsDataURL(f);
  };

  const handleInsert = async () => {
    if (!file) return;
    setUploading(true); setError(''); setSuccess('');
    try {
      const fd = new FormData();
      fd.append('image', file);
      const res  = await fetch('/api/images', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) { setError(data.error); setUploading(false); return; }
      setSuccess('Image insérée dans la base de données master_rsi2 !');
      setFile(null); setPreview('');
      if (fileRef.current) fileRef.current.value = '';
      fetchImages();
    } catch { setError('Erreur réseau'); }
    setUploading(false);
  };

  const handleDelete = async (id) => {
    await fetch(`/api/images/${id}`, { method: 'DELETE' });
    fetchImages();
    if (lightbox?.id === id) setLightbox(null);
  };

  const fmt = (n) => n < 1024 ? n+'B' : n < 1048576 ? (n/1024).toFixed(1)+'KB' : (n/1048576).toFixed(1)+'MB';

  return (
    <AppLayout title="Images BD">
      {/* Lightbox */}
      {lightbox && (
        <div onClick={() => setLightbox(null)} style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.88)', zIndex:1000, display:'flex', alignItems:'center', justifyContent:'center', cursor:'zoom-out' }}>
          <div onClick={e => e.stopPropagation()} style={{ maxWidth:'80vw' }}>
            <img src={lightbox.dataUrl} alt={lightbox.name} style={{ maxWidth:'100%', maxHeight:'78vh', borderRadius:'10px', boxShadow:'0 0 60px rgba(0,0,0,0.6)' }} />
            <div style={{ textAlign:'center', marginTop:'10px', color:'#eaeaf5', fontSize:'13px' }}>{lightbox.name} — {fmt(lightbox.size)}</div>
            <div style={{ textAlign:'center', marginTop:'8px' }}>
              <button onClick={() => { handleDelete(lightbox.id); setLightbox(null); }} style={{ padding:'6px 16px', background:'rgba(255,107,138,0.15)', border:'1px solid rgba(255,107,138,0.35)', borderRadius:'7px', color:'#ff6b8a', cursor:'pointer', fontSize:'13px' }}>Supprimer</button>
            </div>
          </div>
        </div>
      )}

      <div>
        <div style={{ marginBottom:'22px', display:'flex', justifyContent:'space-between', alignItems:'flex-end' }}>
          <div>
            <h1 style={{ fontFamily:'Syne,sans-serif', fontSize:'20px', fontWeight:'800', color:'#eaeaf5' }}>
              ⊡ Manipulation d&apos;images avec les bases de données
            </h1>
            <p style={{ color:'#80809a', fontSize:'13px', marginTop:'4px' }}>
              Table <code style={{ color:'#7c6fff', background:'#1e1e2e', padding:'1px 7px', borderRadius:'4px' }}>master_rsi2.images</code> (id, name, type, size, bin_img LONGBLOB)
            </p>
          </div>
          <div style={{ display:'flex', gap:'8px' }}>
            {[['insert','📤 Insérer image'],['gallery',`🖼️ Afficher toutes (${images.length})`]].map(([v,l]) => (
              <button key={v} onClick={() => setView(v)} style={{ padding:'8px 14px', background: view===v ? '#7c6fff' : 'transparent', border:'1px solid ' + (view===v ? '#7c6fff' : '#25253a'), borderRadius:'7px', color: view===v ? '#fff' : '#80809a', cursor:'pointer', fontSize:'13px', fontFamily:'Inter,sans-serif' }}>
                {l}
              </button>
            ))}
          </div>
        </div>

        {view === 'insert' ? (
          <div style={{ maxWidth:'500px' }}>
            <div style={{ background:'#111118', border:'1px solid #25253a', borderRadius:'12px', padding:'26px' }}>
              <h2 style={{ fontSize:'14px', fontWeight:'700', color:'#eaeaf5', marginBottom:'18px', paddingBottom:'12px', borderBottom:'1px solid #1e1e28' }}>
                Manipulation d&apos;images avec les bases de données
              </h2>

              {success && <div style={{ background:'rgba(61,219,164,0.1)', border:'1px solid rgba(61,219,164,0.3)', borderRadius:'8px', padding:'9px 14px', marginBottom:'14px', color:'#3ddba4', fontSize:'13px' }}>✅ {success}</div>}
              {error   && <div style={{ background:'rgba(255,107,138,0.1)', border:'1px solid rgba(255,107,138,0.3)', borderRadius:'8px', padding:'9px 14px', marginBottom:'14px', color:'#ff6b8a',  fontSize:'13px' }}>⚠ {error}</div>}

              <div style={{ fontSize:'13px', color:'#80809a', marginBottom:'10px' }}>Choix d&apos;une image à insérer :</div>

              <div onClick={() => fileRef.current?.click()}
                style={{ border:'2px dashed #25253a', borderRadius:'10px', padding:'28px', textAlign:'center', cursor:'pointer', transition:'border-color 0.2s', marginBottom:'14px' }}
                onMouseEnter={e => (e.currentTarget.style.borderColor='#7c6fff')}
                onMouseLeave={e => (e.currentTarget.style.borderColor='#25253a')}
              >
                {preview ? (
                  <div>
                    <img src={preview} alt="preview" style={{ maxHeight:'180px', maxWidth:'100%', borderRadius:'7px', marginBottom:'8px' }} />
                    <div style={{ fontSize:'12px', color:'#3ddba4' }}>✓ {file?.name}</div>
                    <div style={{ fontSize:'11px', color:'#80809a' }}>{file && fmt(file.size)}</div>
                  </div>
                ) : (
                  <div>
                    <div style={{ fontSize:'28px', marginBottom:'8px' }}>📁</div>
                    <div style={{ fontSize:'13px', color:'#80809a' }}>Choisir un fichier</div>
                    <div style={{ fontSize:'11px', color:'#40405a', marginTop:'4px' }}>PNG, JPG, GIF, WEBP</div>
                  </div>
                )}
              </div>

              <input ref={fileRef} type="file" accept="image/*" onChange={handleFile} style={{ display:'none' }} />

              <div style={{ display:'flex', gap:'8px' }}>
                <button onClick={() => fileRef.current?.click()} style={{ flex:1, padding:'10px', background:'transparent', border:'1px solid #25253a', borderRadius:'8px', color:'#80809a', cursor:'pointer', fontSize:'13px', fontFamily:'Inter,sans-serif' }}>
                  Choisir un fichier {file ? '✓' : ''}
                </button>
              </div>
              <button onClick={handleInsert} disabled={!file || uploading}
                style={{ width:'100%', marginTop:'10px', padding:'11px', background: file && !uploading ? 'linear-gradient(135deg,#7c6fff,#9c8fff)' : '#1e1e2e', border:'none', borderRadius:'8px', color: file && !uploading ? '#fff' : '#40405a', fontWeight:'600', fontSize:'14px', cursor: file && !uploading ? 'pointer' : 'not-allowed', fontFamily:'Inter,sans-serif' }}>
                {uploading ? 'Insertion en cours…' : 'Insérer Image'}
              </button>
              <button onClick={() => setView('gallery')} style={{ width:'100%', marginTop:'8px', padding:'10px', background:'transparent', border:'1px solid #25253a', borderRadius:'8px', color:'#7c6fff', cursor:'pointer', fontSize:'13px', fontFamily:'Inter,sans-serif' }}>
                Afficher toutes les images
              </button>
            </div>
          </div>
        ) : (
          <div>
            {loading ? (
              <div style={{ textAlign:'center', padding:'50px', color:'#80809a' }}>Chargement depuis la BD…</div>
            ) : images.length === 0 ? (
              <div style={{ textAlign:'center', padding:'60px', background:'#111118', border:'1px solid #25253a', borderRadius:'12px' }}>
                <div style={{ fontSize:'40px', marginBottom:'14px' }}>🖼️</div>
                <div style={{ color:'#80809a', marginBottom:'12px' }}>Aucune image dans la base de données</div>
                <button onClick={() => setView('insert')} style={{ padding:'9px 18px', background:'#7c6fff', border:'none', borderRadius:'8px', color:'#fff', cursor:'pointer', fontSize:'13px' }}>Insérer une image</button>
              </div>
            ) : (
              <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(200px,1fr))', gap:'14px' }}>
                {images.map(img => (
                  <div key={img.id} style={{ background:'#111118', border:'1px solid #25253a', borderRadius:'10px', overflow:'hidden' }}>
                    <div style={{ height:'155px', overflow:'hidden', cursor:'zoom-in' }} onClick={() => setLightbox(img)}>
                      {img.dataUrl
                        ? <img src={img.dataUrl} alt={img.name} style={{ width:'100%', height:'100%', objectFit:'cover', transition:'transform 0.25s' }}
                            onMouseEnter={e => (e.target.style.transform='scale(1.06)')}
                            onMouseLeave={e => (e.target.style.transform='scale(1)')} />
                        : <div style={{ width:'100%', height:'100%', display:'flex', alignItems:'center', justifyContent:'center', color:'#40405a', fontSize:'28px' }}>🖼️</div>
                      }
                    </div>
                    <div style={{ padding:'10px 12px' }}>
                      <div style={{ fontSize:'12px', color:'#eaeaf5', fontWeight:'600', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{img.name}</div>
                      <div style={{ fontSize:'11px', color:'#80809a', marginTop:'2px' }}>{img.type} · {fmt(img.size)}</div>
                      <div style={{ display:'flex', gap:'6px', marginTop:'8px' }}>
                        <button onClick={() => setLightbox(img)} style={{ flex:1, padding:'5px', background:'rgba(124,111,255,0.12)', border:'1px solid rgba(124,111,255,0.25)', borderRadius:'5px', color:'#7c6fff', cursor:'pointer', fontSize:'11px' }}>
                          Voir
                        </button>
                        <button onClick={() => handleDelete(img.id)} style={{ flex:1, padding:'5px', background:'rgba(255,107,138,0.1)', border:'1px solid rgba(255,107,138,0.25)', borderRadius:'5px', color:'#ff6b8a', cursor:'pointer', fontSize:'11px' }}>
                          Suppr.
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
