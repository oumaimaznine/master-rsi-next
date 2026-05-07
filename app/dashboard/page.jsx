'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import AppLayout from '@/components/AppLayout';

const PROJECTS = [
  { href:'/projets/matrices',        title:'Manipulation de matrices',             sub:'avec Javascript',                 icon:'⊞', color:'#7c6fff' },
  { href:'/projets/formulaire',      title:'Manipulation de formulaires',          sub:'avec les fichiers (PHP)',          icon:'✎', color:'#ff6b8a' },
  { href:'/projets/images',          title:"Insertion & affichage d'images",       sub:'dans une base de données',        icon:'⊡', color:'#3ddba4' },
  { href:'/projets/quiz',            title:'Quiz interactif',                       sub:'JavaScript & PHP',                icon:'?', color:'#f5c542' },
  { href:'/projets/stats',           title:'Statistiques',                          sub:'avec Chart.js',                   icon:'≋', color:'#42a5f5' },
  { href:'/projets/geolocalisation', title:'Géolocalisation',                       sub:'Google Maps',                     icon:'◎', color:'#fd9644' },
];

export default function DashboardPage() {
  const [stats, setStats] = useState({ etudiants: 0, images: 0 });

  useEffect(() => {
    // Compteurs dynamiques depuis la BD
    Promise.all([
      fetch('/api/etudiants').then(r => r.ok ? r.json() : { etudiants: [] }),
      fetch('/api/images').then(r => r.ok ? r.json() : { images: [] }),
    ]).then(([et, img]) => {
      setStats({
        etudiants: et.etudiants?.length ?? 0,
        images:    img.images?.length    ?? 0,
      });
    }).catch(() => {});
  }, []);

  return (
    <AppLayout title="Accueil">
      {/* Banner */}
      <div style={{
        background:'linear-gradient(135deg,rgba(124,111,255,0.12),rgba(255,107,138,0.08))',
        border:'1px solid rgba(124,111,255,0.2)', borderRadius:'14px',
        padding:'28px 32px', marginBottom:'28px',
        display:'flex', justifyContent:'space-between', alignItems:'center',
      }}>
        <div>
          <div style={{ fontSize:'11px', color:'#7c6fff', fontWeight:'600', textTransform:'uppercase', letterSpacing:'0.1em', marginBottom:'8px' }}>
            Master RSI — Année 2025/2026
          </div>
          <h1 style={{fontFamily:'time new roman', fontSize:'36px', fontWeight:'800', color:'#eaeaf5', marginBottom:'6px' }}>
            Votre page d&apos;accueil 
          </h1>
        </div>
        <div style={{ fontSize:'56px', opacity:.5 }}></div>
      </div>

      {/* KPIs */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:'14px', marginBottom:'28px' }}>
        {[
          { label:'Étudiants en BD', value: stats.etudiants, icon:'👥', color:'#7c6fff' },
          { label:'Images en BD',    value: stats.images,    icon:'🖼️', color:'#3ddba4' },
          { label:'Projets',         value: 6,               icon:'💼', color:'#ff6b8a' },
          { label:'Quiz',            value: 2,               icon:'❓', color:'#f5c542' },
        ].map(k => (
          <div key={k.label} style={{ background:'#111118', border:'1px solid #25253a', borderRadius:'12px', padding:'16px 18px' }}>
            <div style={{ fontSize:'22px', marginBottom:'8px' }}>{k.icon}</div>
            <div style={{ fontSize:'28px', fontWeight:'800', color:k.color, fontFamily:'Syne,sans-serif' }}>{k.value}</div>
            <div style={{ fontSize:'12px', color:'#80809a', marginTop:'2px' }}>{k.label}</div>
          </div>
        ))}
      </div>

      {/* Projects grid */}
      <h2 style={{ fontSize:'15px', fontWeight:'700', color:'#eaeaf5', marginBottom:'14px' }}>Mes Projets</h2>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'14px' }}>
        {PROJECTS.map(p => (
          <Link key={p.href} href={p.href} style={{ textDecoration:'none' }}>
            <div
              style={{ background:'#111118', border:'1px solid #25253a', borderRadius:'12px', padding:'18px', cursor:'pointer', transition:'all 0.2s' }}
              onMouseEnter={e => { const el = e.currentTarget; el.style.borderColor = p.color; el.style.transform = 'translateY(-2px)'; el.style.boxShadow = `0 8px 28px ${p.color}22`; }}
              onMouseLeave={e => { const el = e.currentTarget; el.style.borderColor = '#25253a'; el.style.transform = 'translateY(0)'; el.style.boxShadow = 'none'; }}
            >
              <div style={{ display:'flex', alignItems:'flex-start', gap:'12px' }}>
                <div style={{ width:'38px', height:'38px', background:`${p.color}18`, border:`1px solid ${p.color}35`, borderRadius:'9px', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'18px', flexShrink:0 }}>
                  {p.icon}
                </div>
                <div>
                  <div style={{ fontSize:'13px', fontWeight:'600', color:'#eaeaf5', lineHeight:'1.3' }}>{p.title}</div>
                  <div style={{ fontSize:'11px', color:p.color, marginTop:'2px' }}>{p.sub}</div>
                </div>
              </div>
              <div style={{ marginTop:'10px', fontSize:'12px', color:p.color, fontWeight:'600' }}>Accéder →</div>
            </div>
          </Link>
        ))}
      </div>
    </AppLayout>
  );
}
