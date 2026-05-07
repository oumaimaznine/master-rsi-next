'use client';
import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';

const MENU = [
  { href: '/dashboard',                label: 'Accueil',          icon: '⌂',  section: null },
  { href: '/about',                    label: 'About me',         icon: '◉',  section: null },
  { href: '/projets/matrices',         label: 'Matrices JS',      icon: '⊞',  section: 'Projets' },
  { href: '/projets/formulaire',       label: 'Formulaire',       icon: '✎',  section: 'Projets' },
  { href: '/projets/images',           label: 'Images BD',        icon: '⊡',  section: 'Projets' },
  { href: '/projets/quiz',             label: 'Quiz',             icon: '?',  section: 'Projets' },
  { href: '/projets/stats',            label: 'Statistiques',     icon: '≋',  section: 'Projets' },
  { href: '/projets/geolocalisation',  label: 'Géolocalisation',  icon: '◎',  section: 'Projets' },
];

export default function AppLayout({ children, title = '' }) {
  const router   = useRouter();
  const pathname = usePathname();
  const [user, setUser]   = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/auth/me')
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        if (!data) { router.push('/login'); return; }
        setUser(data.user);
        setLoading(false);
      })
      .catch(() => router.push('/login'));
  }, [router]);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
  };

  if (loading) return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'#090910' }}>
      <div style={{ width:'36px', height:'36px', border:'3px solid #7c6fff', borderTopColor:'transparent', borderRadius:'50%', animation:'spin 0.8s linear infinite' }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  return (
    <div style={{ display:'flex', minHeight:'100vh', background:'#090910' }}>

      {/* ── SIDEBAR ─────────────────────────────────────────── */}
      <aside style={{
        width:'230px', minWidth:'230px',
        background:'#111118',
        borderRight:'1px solid #25253a',
        display:'flex', flexDirection:'column',
        position:'sticky', top:0, height:'100vh', overflowY:'auto',
      }}>
        {/* Logo */}
        <div style={{ padding:'20px 16px', borderBottom:'1px solid #25253a' }}>
          <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
            <div style={{
              width:'38px', height:'38px', borderRadius:'10px', flexShrink:0,
              background:'linear-gradient(135deg,#7c6fff,#ff6b8a)',
              display:'flex', alignItems:'center', justifyContent:'center',
              fontSize:'18px', fontWeight:'900', color:'#fff',
              fontFamily:'Syne,sans-serif',
            }}>R</div>
            <div>
              <div style={{ fontSize:'14px', fontWeight:'700', color:'#eaeaf5', fontFamily:'Syne,sans-serif' }}>Master RSI</div>
              <div style={{ fontSize:'11px', color:'#80809a' }}>Langage du Web</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex:1, padding:'12px 8px' }}>
          {(() => {
            let lastSection = null;
            return MENU.map(item => {
              const active   = pathname === item.href;
              const showHead = item.section && item.section !== lastSection;
              if (showHead) lastSection = item.section;
              return (
                <div key={item.href}>
                  {showHead && (
                    <div style={{ fontSize:'10px', color:'#40405a', textTransform:'uppercase', letterSpacing:'0.12em', fontWeight:'700', padding:'12px 12px 4px' }}>
                      {item.section}
                    </div>
                  )}
                  <Link href={item.href} style={{
                    display:'flex', alignItems:'center', gap:'10px',
                    padding:'8px 12px', borderRadius:'8px', marginBottom:'2px',
                    textDecoration:'none', fontSize:'13px', fontWeight: active ? '600' : '400',
                    color: active ? '#eaeaf5' : '#80809a',
                    background: active ? 'rgba(124,111,255,0.14)' : 'transparent',
                    borderLeft: active ? '2px solid #7c6fff' : '2px solid transparent',
                    transition:'all 0.15s',
                  }}>
                    <span style={{ fontSize:'15px', width:'18px', textAlign:'center' }}>{item.icon}</span>
                    {item.label}
                  </Link>
                </div>
              );
            });
          })()}
        </nav>

        {/* User */}
        <div style={{ padding:'14px 16px', borderTop:'1px solid #25253a' }}>
          <div style={{ fontSize:'11px', color:'#80809a', marginBottom:'3px' }}>Connecté</div>
          <div style={{ fontSize:'13px', fontWeight:'600', color:'#eaeaf5', marginBottom:'10px' }}>{user?.nom}</div>
          <button onClick={handleLogout} style={{
            width:'100%', padding:'7px', background:'rgba(255,107,138,0.1)',
            border:'1px solid rgba(255,107,138,0.3)', borderRadius:'7px',
            color:'#ff6b8a', fontSize:'12px', cursor:'pointer',
            fontFamily:'Inter,sans-serif', fontWeight:'500',
          }}>
            Déconnexion
          </button>
        </div>
      </aside>

      {/* ── MAIN ────────────────────────────────────────────── */}
      <div style={{ flex:1, display:'flex', flexDirection:'column', minWidth:0 }}>
        {/* Topbar */}
        <div style={{
          height:'54px', background:'rgba(17,17,24,0.9)',
          borderBottom:'1px solid #25253a', backdropFilter:'blur(10px)',
          display:'flex', alignItems:'center', justifyContent:'space-between',
          padding:'0 28px', position:'sticky', top:0, zIndex:20,
        }}>
          <div style={{ fontSize:'13px', color:'#80809a' }}>
            <span style={{ color:'#7c6fff', fontWeight:'600' }}>master_rsi2</span>
            {' / '}
            <span style={{ color:'#eaeaf5' }}>
              {MENU.find(m => m.href === pathname)?.label || title || 'Dashboard'}
            </span>
          </div>
          <div style={{
            display:'flex', alignItems:'center', gap:'8px',
            padding:'5px 12px', background:'rgba(124,111,255,0.1)',
            border:'1px solid rgba(124,111,255,0.2)', borderRadius:'20px',
          }}>
            <span style={{ width:'7px', height:'7px', background:'#3ddba4', borderRadius:'50%', display:'inline-block' }} />
            <span style={{ fontSize:'13px', color:'#eaeaf5' }}>{user?.login}</span>
          </div>
        </div>

        {/* Content */}
        <main style={{ flex:1, padding:'28px 32px', maxWidth:'1200px', width:'100%' }}>
          {children}
        </main>

        {/* Footer */}
        <footer style={{ borderTop:'1px solid #25253a', padding:'12px 32px', display:'flex', justifyContent:'space-between', fontSize:'12px', color:'#40405a' }}>
          <span>© 2025-2026 Master RSI — Université Hassan 1<sup>er</sup> FSTS Settat</span>
          <span>Pr. Sofia El Amoury</span>
        </footer>
      </div>
    </div>
  );
}
