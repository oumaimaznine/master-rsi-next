'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();
  const [form,    setForm]    = useState({ login: '', pass: '' });
  const [error,   setError]   = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res  = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || 'Erreur de connexion'); setLoading(false); return; }
      router.push('/dashboard');
    } catch {
      setError('Erreur réseau');
      setLoading(false);
    }
  };

  const inp = {
    width:'100%', padding:'11px 14px',
    background:'#0d0d14', border:'1px solid #25253a',
    borderRadius:'8px', color:'#eaeaf5',
    fontFamily:'Inter,sans-serif', fontSize:'14px', outline:'none',
    transition:'border 0.2s',
  };

  return (
    <div style={{
      minHeight:'100vh', display:'flex', flexDirection:'column',
      background:'radial-gradient(ellipse at 25% 40%,rgba(124,111,255,0.1) 0%,transparent 55%),' +
                 'radial-gradient(ellipse at 75% 70%,rgba(255,107,138,0.07) 0%,transparent 55%),#090910',
    }}>
      {/* Header */}
      <header style={{ height:'60px', background:'rgba(17,17,24,0.9)', borderBottom:'1px solid #25253a', backdropFilter:'blur(10px)', display:'flex', alignItems:'center', justifyContent:'space-between', padding:'0 32px' }}>
        <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
          <div style={{ width:'34px', height:'34px', background:'linear-gradient(135deg,#7c6fff,#ff6b8a)', borderRadius:'9px', display:'flex', alignItems:'center', justifyContent:'center', fontFamily:'Syne,sans-serif', fontWeight:'800', color:'#fff', fontSize:'16px' }}>R</div>
          <span style={{ fontFamily:'Syne,sans-serif', fontWeight:'700', fontSize:'17px', color:'#eaeaf5' }}>Master RSI</span>
        </div>
        <span style={{ fontSize:'12px', color:'#80809a' }}>Langage du Web — 2025/2026</span>
      </header>

      {/* Main */}
      <main style={{ flex:1, display:'flex', alignItems:'center', justifyContent:'center', padding:'40px 20px' }}>
        <div style={{ width:'100%', maxWidth:'410px' }}>

          {/* Icon + title */}
          <div style={{ textAlign:'center', marginBottom:'36px' }}>
            <div style={{ width:'68px', height:'68px', background:'linear-gradient(135deg,#7c6fff,#ff6b8a)', borderRadius:'18px', display:'inline-flex', alignItems:'center', justifyContent:'center', fontSize:'30px', marginBottom:'16px', boxShadow:'0 0 35px rgba(124,111,255,0.25)' }}>
              🎓
            </div>
            <h1 style={{ fontFamily:'Syne,sans-serif', fontSize:'26px', fontWeight:'800', color:'#eaeaf5', marginBottom:'6px' }}>Bienvenue</h1>
            <p style={{ color:'#80809a', fontSize:'14px' }}>Connectez-vous à votre espace Master RSI</p>
            <p style={{ color:'#7c6fff', fontSize:'12px', marginTop:'6px', background:'rgba(124,111,255,0.1)', display:'inline-block', padding:'3px 10px', borderRadius:'20px', border:'1px solid rgba(124,111,255,0.25)' }}>
              Démo : admin / password
            </p>
          </div>

          {/* Card */}
          <div style={{ background:'rgba(17,17,24,0.95)', border:'1px solid #25253a', borderRadius:'16px', padding:'30px', backdropFilter:'blur(10px)' }}>
            <h2 style={{ fontSize:'15px', fontWeight:'600', color:'#eaeaf5', marginBottom:'22px', paddingBottom:'14px', borderBottom:'1px solid #1e1e28' }}>
              Page d&apos;authentification
            </h2>

            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom:'14px' }}>
                <label style={{ display:'block', fontSize:'11px', color:'#80809a', marginBottom:'5px', textTransform:'uppercase', letterSpacing:'0.08em' }}>Login</label>
                <input
                  type="text" value={form.login} required
                  onChange={e => setForm(p => ({ ...p, login: e.target.value }))}
                  placeholder="Votre identifiant"
                  style={inp}
                  onFocus={e => (e.target.style.borderColor = '#7c6fff')}
                  onBlur={e  => (e.target.style.borderColor = '#25253a')}
                />
              </div>
              <div style={{ marginBottom:'22px' }}>
                <label style={{ display:'block', fontSize:'11px', color:'#80809a', marginBottom:'5px', textTransform:'uppercase', letterSpacing:'0.08em' }}>Mot de passe</label>
                <input
                  type="password" value={form.pass} required
                  onChange={e => setForm(p => ({ ...p, pass: e.target.value }))}
                  placeholder="••••••••"
                  style={inp}
                  onFocus={e => (e.target.style.borderColor = '#7c6fff')}
                  onBlur={e  => (e.target.style.borderColor = '#25253a')}
                />
              </div>

              {error && (
                <div style={{ background:'rgba(255,107,138,0.1)', border:'1px solid rgba(255,107,138,0.3)', borderRadius:'8px', padding:'9px 14px', marginBottom:'16px', color:'#ff6b8a', fontSize:'13px' }}>
                  ⚠ {error}
                </div>
              )}

              <button type="submit" disabled={loading} style={{
                width:'100%', padding:'12px',
                background: loading ? '#2a2a3a' : 'linear-gradient(135deg,#7c6fff,#9c8fff)',
                border:'none', borderRadius:'8px', color:'#fff',
                fontFamily:'Inter,sans-serif', fontWeight:'600', fontSize:'14px',
                cursor: loading ? 'not-allowed' : 'pointer',
                boxShadow: loading ? 'none' : '0 4px 18px rgba(124,111,255,0.35)',
                transition:'all 0.2s',
              }}>
                {loading ? 'Connexion en cours…' : 'Se connecter →'}
              </button>
            </form>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer style={{ borderTop:'1px solid #1e1e28', padding:'14px 32px', textAlign:'center', color:'#40405a', fontSize:'12px' }}>
        Université Hassan 1<sup>er</sup> — Faculté des Sciences et Techniques de Settat
      </footer>
    </div>
  );
}
