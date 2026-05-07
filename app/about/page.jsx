'use client';
import { useEffect, useState } from 'react';
import AppLayout from '@/components/AppLayout';

export default function AboutPage() {
  const [user,    setUser]    = useState(null);
  const [showPdf, setShowPdf] = useState(false);

  useEffect(() => {
    fetch('/api/auth/me').then(r => r.json()).then(d => setUser(d.user)).catch(() => {});
  }, []);

  const Tag = ({ c, children }) => (
    <span style={{ padding:'3px 10px', background:`${c}15`, border:`1px solid ${c}35`, borderRadius:'20px', fontSize:'12px', color:c, marginRight:'6px', marginBottom:'4px', display:'inline-block' }}>
      {children}
    </span>
  );

  const Section = ({ title, color, children }) => (
    <div style={{ background:'#111118', border:'1px solid #25253a', borderRadius:'12px', padding:'20px', marginBottom:'14px' }}>
      <h3 style={{ fontSize:'13px', fontWeight:'700', color, marginBottom:'14px', paddingBottom:'8px', borderBottom:'1px solid #1e1e28' }}>
        {title}
      </h3>
      {children}
    </div>
  );

  const Bar = ({ label, pct, color }) => (
    <div style={{ marginBottom:'8px' }}>
      <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'4px' }}>
        <span style={{ fontSize:'12px', color:'#eaeaf5' }}>{label}</span>
        <span style={{ fontSize:'11px', color }}>{pct}%</span>
      </div>
      <div style={{ height:'4px', background:'#25253a', borderRadius:'2px' }}>
        <div style={{ height:'100%', width:`${pct}%`, background:`linear-gradient(90deg,${color},${color}aa)`, borderRadius:'2px', transition:'width 1s ease' }} />
      </div>
    </div>
  );

  return (
    <AppLayout title="About me">

      {/* Modal PDF Viewer */}
      {showPdf && (
        <div onClick={() => setShowPdf(false)} style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.88)', zIndex:1000, display:'flex', alignItems:'center', justifyContent:'center', padding:'20px' }}>
          <div onClick={e => e.stopPropagation()} style={{ background:'#111118', border:'1px solid #25253a', borderRadius:'14px', overflow:'hidden', width:'100%', maxWidth:'820px', maxHeight:'90vh', display:'flex', flexDirection:'column' }}>
            <div style={{ padding:'14px 20px', borderBottom:'1px solid #25253a', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
              <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
                <span style={{ fontSize:'18px' }}>📄</span>
                <span style={{ fontSize:'14px', fontWeight:'600', color:'#eaeaf5' }}>Mon CV</span>
                <span style={{ fontSize:'12px', color:'#80809a' }}>cv.pdf</span>
              </div>
              <div style={{ display:'flex', gap:'8px' }}>
                <a href="/cv.pdf" download="cv.pdf" style={{ padding:'7px 14px', background:'linear-gradient(135deg,#7c6fff,#9c8fff)', borderRadius:'7px', color:'#fff', fontWeight:'600', fontSize:'12px', textDecoration:'none', display:'flex', alignItems:'center', gap:'6px' }}>
                  ⬇ Télécharger
                </a>
                <button onClick={() => setShowPdf(false)} style={{ padding:'7px 12px', background:'rgba(255,107,138,0.12)', border:'1px solid rgba(255,107,138,0.3)', borderRadius:'7px', color:'#ff6b8a', cursor:'pointer', fontSize:'13px', fontFamily:'Inter,sans-serif' }}>
                  ✕ Fermer
                </button>
              </div>
            </div>
            <iframe src="/cv.pdf" style={{ flex:1, border:'none', minHeight:'70vh', background:'#fff' }} title="CV PDF" />
          </div>
        </div>
      )}

      <div style={{ maxWidth:'820px', margin:'0 auto' }}>

        {/* Header avec photo */}
        <div style={{ background:'linear-gradient(135deg,rgba(124,111,255,0.12),rgba(255,107,138,0.08))', border:'1px solid rgba(124,111,255,0.2)', borderRadius:'14px', padding:'28px', marginBottom:'20px', display:'flex', gap:'24px', alignItems:'center' }}>

          {/* Photo depuis public/1.png */}
          <div style={{ width:'100px', height:'100px', borderRadius:'50%', flexShrink:0, border:'3px solid rgba(124,111,255,0.5)', boxShadow:'0 0 30px rgba(124,111,255,0.3)', overflow:'hidden', background:'linear-gradient(135deg,#7c6fff,#ff6b8a)' }}>
            <img
              src="/1.png"
              alt="Photo de profil"
              style={{ width:'100%', height:'100%', objectFit:'cover', display:'block' }}
            />
          </div>

          <div style={{ flex:1 }}>
            <div style={{ fontSize:'11px', color:'#7c6fff', textTransform:'uppercase', letterSpacing:'0.1em', fontWeight:'600', marginBottom:'5px' }}>Curriculum Vitae</div>
            <h1 style={{ fontFamily:'Syne,sans-serif', fontSize:'24px', fontWeight:'800', color:'#eaeaf5' }}>
              {user ? user.nom : '…'}
            </h1>
            <p style={{ color:'#80809a', marginTop:'4px', fontSize:'13px' }}>
              Étudiant en Master RSI —  FSTS Settat
            </p>
            <div style={{ marginTop:'10px', flexWrap:'wrap', display:'flex' }}>
              {['Next.js','laravel','MySQL','JavaScript','React.js','Réseaux'].map(t => (
                <Tag key={t} c="#7c6fff">{t}</Tag>
              ))}
            </div>

            {/* Boutons CV */}
            <div style={{ display:'flex', gap:'10px', marginTop:'16px', flexWrap:'wrap' }}>
              <button
                onClick={() => setShowPdf(true)}
                style={{ padding:'9px 18px', background:'linear-gradient(135deg,#7c6fff,#9c8fff)', border:'none', borderRadius:'8px', color:'#fff', fontWeight:'600', fontSize:'13px', cursor:'pointer', fontFamily:'Inter,sans-serif', display:'flex', alignItems:'center', gap:'7px', boxShadow:'0 4px 16px rgba(124,111,255,0.35)' }}
              >
                📄 Voir mon CV
              </button>
              <a
                href="/cv.pdf"
                download="cv.pdf"
                style={{ padding:'9px 18px', background:'rgba(61,219,164,0.12)', border:'1px solid rgba(61,219,164,0.35)', borderRadius:'8px', color:'#3ddba4', fontWeight:'600', fontSize:'13px', textDecoration:'none', fontFamily:'Inter,sans-serif', display:'flex', alignItems:'center', gap:'7px' }}
              >
                ⬇ Télécharger CV
              </a>
            </div>
          </div>
        </div>

        {/* Deux colonnes */}
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'14px' }}>
          <div>
            <Section title="📍 Coordonnées" color="#7c6fff">
              {[
                ['Email',      `${user?.login || '?'}@gmail.com`],
                ['Téléphone',  '+212 777036260'],
                ['Ville',      'Settat, Maroc'],
                ['Université', 'Hassan 1er — FSTS'],
              ].map(([l,v]) => (
                <div key={l} style={{ display:'flex', justifyContent:'space-between', marginBottom:'6px', fontSize:'13px' }}>
                  <span style={{ color:'#80809a' }}>{l}</span>
                  <span style={{ color:'#eaeaf5', maxWidth:'180px', textAlign:'right', fontSize:'12px' }}>{v}</span>
                </div>
              ))}
            </Section>

            <Section title="🎓 Formation" color="#3ddba4">
              {[
                { d:'Master RSI', s:'Réseaux & Systèmes Informatiques', y:'2026 – Présent ' },
                { d:'Licence SITD', s:'Systéme d information et transformation digitale', y:'2024 — 2025' },
                 { d:'Deust MIP', s:'Diplome des Etudes Universitaires en Mathématiques,  lnformatique et physique ', y:'2022 — 2024' },
              ].map(f => (
                <div key={f.d} style={{ marginBottom:'12px' }}>
                  <div style={{ fontWeight:'600', color:'#eaeaf5', fontSize:'13px' }}>{f.d}</div>
                  <div style={{ color:'#80809a', fontSize:'12px' }}>{f.s}</div>
                  <div style={{ color:'#3ddba4', fontSize:'11px', marginTop:'2px' }}>{f.y}</div>
                </div>
              ))}
            </Section>

            <Section title="🌍 Langues" color="#f5c542">
              {[['Arabe',100],['Français',85],['Anglais',65]].map(([l,p]) => (
                <Bar key={l} label={l} pct={p} color="#f5c542" />
              ))}
            </Section>
          </div>

          <div>
            <Section title="💼 Projets Académiques" color="#ff6b8a">
              {[
                { t:'Projet web — Application web  de gestion académique ', s:'Next.js ', y:'2025-2026' },
                { t:'Projet web — Application de gestion de facturation pour PME  ',  s:'Java/ Swimg',        y:'2024-2025' },
                { t:'Projet mobile — Student House (Flutter) ',            s:'Flutter / Laravel',     y:'2026' },
              ].map(p => (
                <div key={p.t} style={{ marginBottom:'12px' }}>
                  <div style={{ fontWeight:'600', color:'#eaeaf5', fontSize:'13px' }}>{p.t}</div>
                  <div style={{ color:'#ff6b8a', fontSize:'12px' }}>{p.s}</div>
                  <div style={{ color:'#80809a', fontSize:'11px' }}>{p.y}</div>
                </div>
              ))}
            </Section>

            <Section title="⚡ Compétences Techniques" color="#42a5f5">
              {[
                ['JavaScript / TypeScript', 80],
                ['Laravel & MySQL',             75],
                ['React / Next.js',         70],
                ['Réseaux (TCP/IP, VLAN)',  85],
                ['Linux / Bash',            70],
              ].map(([s,p]) => <Bar key={s} label={s} pct={p} color="#42a5f5" />)}
            </Section>

            <Section title="🏆 Certifications" color="#fd9644">
              {['Cisco CCNA (en cours)','PHP Certification','Google IT Support'].map(c => (
                <div key={c} style={{ display:'flex', alignItems:'center', gap:'8px', marginBottom:'6px', fontSize:'13px', color:'#eaeaf5' }}>
                  <span style={{ color:'#fd9644' }}>✓</span> {c}
                </div>
              ))}
            </Section>
          </div>
        </div>

    
      </div>
    </AppLayout>
  );
}
