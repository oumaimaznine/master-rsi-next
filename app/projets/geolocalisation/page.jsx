'use client';
import { useEffect, useState, useRef } from 'react';
import AppLayout from '@/components/AppLayout';

const PAL = ['#7c6fff','#ff6b8a','#3ddba4','#f5c542','#42a5f5','#fd9644'];

export default function GeoPage() {
  const mapRef      = useRef(null);   // div container
  const leafletRef  = useRef(null);   // Leaflet map instance
  const markersRef  = useRef([]);     // liste des marqueurs

  const [etudiants, setEtudiants] = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [selected,  setSelected]  = useState(null);
  const [geoStatus, setGeoStatus] = useState('idle');
  const [myPos,     setMyPos]     = useState(null);

  // ── 1. Charger les étudiants depuis la BD ─────────────────
  useEffect(() => {
    fetch('/api/etudiants')
      .then(r => r.json())
      .then(d => {
        const withGeo = (d.etudiants || []).filter(e => e.latitude && e.longitude);
        setEtudiants(withGeo);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  // ── 2. Initialiser la carte Leaflet ───────────────────────
  useEffect(() => {
    if (loading) return;
    if (!mapRef.current) return;
    if (leafletRef.current) return; // déjà initialisée

    // Import dynamique de Leaflet (côté client uniquement)
    import('leaflet').then(L => {
      // Fix icônes Leaflet avec Next.js
      delete L.Icon.Default.prototype._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconUrl:       'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
        iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
        shadowUrl:     'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
      });

      // Créer la carte centrée sur le Maroc
      const map = L.map(mapRef.current).setView([31.7917, -7.0926], 5);

      // Tuiles OpenStreetMap (ressemble à Google Maps, gratuit)
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 18,
      }).addTo(map);

      leafletRef.current = map;

      // Ajouter les marqueurs des étudiants
      addMarkers(L, map, etudiants);
    });

    return () => {
      if (leafletRef.current) {
        leafletRef.current.remove();
        leafletRef.current = null;
      }
    };
  }, [loading, etudiants]);

  // ── 3. Fonction ajouter marqueurs ─────────────────────────
  const addMarkers = (L, map, students, myPosition = null) => {
    // Supprimer anciens marqueurs
    markersRef.current.forEach(m => m.remove());
    markersRef.current = [];

    // Marqueurs étudiants
    students.forEach((et, i) => {
      const color = PAL[i % PAL.length];

      // Icône personnalisée colorée
      const icon = L.divIcon({
        className: '',
        html: `
          <div style="
            width:32px; height:32px; border-radius:50% 50% 50% 0;
            background:${color}; border:3px solid white;
            transform:rotate(-45deg);
            box-shadow:0 2px 8px rgba(0,0,0,0.3);
          ">
            <div style="
              transform:rotate(45deg);
              text-align:center; line-height:26px;
              font-size:12px; color:white; font-weight:700;
            ">${et.nom.charAt(0).toUpperCase()}</div>
          </div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 32],
        popupAnchor: [0, -36],
      });

      const marker = L.marker([et.latitude, et.longitude], { icon })
        .addTo(map)
        .bindPopup(`
          <div style="font-family:Inter,sans-serif; min-width:160px;">
            <div style="font-weight:700; font-size:14px; color:#1a1a2e; margin-bottom:6px;">
              👤 ${et.nom}
            </div>
            <div style="font-size:12px; color:#555; margin-bottom:4px;">
              🔑 Login : <b>${et.login}</b>
            </div>
            <div style="font-size:12px; color:#555; margin-bottom:4px;">
              📊 Moyenne : <b style="color:${et.moyenne >= 10 ? '#16a34a' : '#dc2626'}">${parseFloat(et.moyenne).toFixed(2)}/20</b>
            </div>
            <div style="font-size:11px; color:#888; margin-top:6px; font-family:monospace;">
              📍 ${parseFloat(et.latitude).toFixed(4)}, ${parseFloat(et.longitude).toFixed(4)}
            </div>
          </div>
        `);

      markersRef.current.push(marker);
    });

    // Marqueur ma position
    if (myPosition) {
      const myIcon = L.divIcon({
        className: '',
        html: `
          <div style="
            width:20px; height:20px; border-radius:50%;
            background:#ff6b8a; border:3px solid white;
            box-shadow:0 0 0 4px rgba(255,107,138,0.3);
            animation:pulse 1.5s ease-in-out infinite;
          "></div>
          <style>@keyframes pulse{0%,100%{box-shadow:0 0 0 4px rgba(255,107,138,0.3)}50%{box-shadow:0 0 0 8px rgba(255,107,138,0.1)}}</style>
        `,
        iconSize: [20, 20],
        iconAnchor: [10, 10],
        popupAnchor: [0, -14],
      });

      const myMarker = L.marker([myPosition.lat, myPosition.lng], { icon: myIcon })
        .addTo(map)
        .bindPopup('<b>📍 Ma position actuelle</b>')
        .openPopup();

      markersRef.current.push(myMarker);
      map.setView([myPosition.lat, myPosition.lng], 10);
    }
  };

  // ── 4. Ma géolocalisation ─────────────────────────────────
  const getMyPos = () => {
    setGeoStatus('loading');
    navigator.geolocation.getCurrentPosition(
      pos => {
        const position = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setMyPos(position);
        setGeoStatus('ok');

        // Mettre à jour la carte avec ma position
        import('leaflet').then(L => {
          if (leafletRef.current) {
            addMarkers(L, leafletRef.current, etudiants, position);
          }
        });
      },
      () => setGeoStatus('error')
    );
  };

  // ── 5. Centrer sur étudiant sélectionné ───────────────────
  const focusEtudiant = (et, i) => {
    setSelected(i);
    if (leafletRef.current) {
      leafletRef.current.setView([et.latitude, et.longitude], 10, { animate: true });
      markersRef.current[i]?.openPopup();
    }
  };

  return (
    <AppLayout title="Géolocalisation">
      {/* Leaflet CSS */}
      <link
        rel="stylesheet"
        href="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css"
      />

      <div>
        {/* Header */}
        <div style={{ marginBottom:'22px', display:'flex', justifyContent:'space-between', alignItems:'flex-end' }}>
          <div>
            <h1 style={{ fontFamily:'Syne,sans-serif', fontSize:'20px', fontWeight:'800', color:'#eaeaf5' }}>
              ◎ Géolocalisation
            </h1>
            <p style={{ color:'#80809a', fontSize:'13px', marginTop:'4px' }}>
              Carte des positions GPS depuis{' '}
              <code style={{ color:'#7c6fff', background:'#1e1e2e', padding:'1px 7px', borderRadius:'4px' }}>
                master_rsi2.etudiants
              </code>{' '}
              (latitude, longitude)
            </p>
          </div>
          <button
            onClick={getMyPos}
            style={{
              padding:'9px 18px',
              background: geoStatus==='ok' ? 'rgba(61,219,164,0.12)' : 'rgba(124,111,255,0.12)',
              border: `1px solid ${geoStatus==='ok' ? 'rgba(61,219,164,0.3)' : 'rgba(124,111,255,0.3)'}`,
              borderRadius:'8px',
              color: geoStatus==='ok' ? '#3ddba4' : '#7c6fff',
              cursor:'pointer', fontSize:'13px',
              fontFamily:'Inter,sans-serif', fontWeight:'600',
            }}
          >
            {geoStatus==='loading' ? '⏳ Localisation…'
              : geoStatus==='ok'   ? '✓ Ma position ajoutée'
              : '◎ Ma géolocalisation'}
          </button>
        </div>

        {/* Erreur géoloc */}
        {geoStatus === 'error' && (
          <div style={{ background:'rgba(255,107,138,0.1)', border:'1px solid rgba(255,107,138,0.3)', borderRadius:'8px', padding:'9px 14px', marginBottom:'14px', color:'#ff6b8a', fontSize:'13px' }}>
            ⚠ Géolocalisation refusée ou non supportée par votre navigateur.
          </div>
        )}

        {/* Grille carte + sidebar */}
        <div style={{ display:'grid', gridTemplateColumns:'1fr 280px', gap:'16px' }}>

          {/* ── CARTE LEAFLET ─────────────────────────────── */}
          <div style={{ background:'#111118', border:'1px solid #25253a', borderRadius:'12px', overflow:'hidden' }}>
            <div style={{ padding:'12px 18px', borderBottom:'1px solid #25253a', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
              <span style={{ fontWeight:'600', color:'#eaeaf5', fontSize:'13px' }}>
                🗺️ Carte interactive — OpenStreetMap
              </span>
              <span style={{ color:'#80809a', fontSize:'12px' }}>
                {etudiants.length} étudiant(s) {myPos ? '+ ma position' : ''}
              </span>
            </div>

            {loading ? (
              <div style={{ height:'450px', display:'flex', alignItems:'center', justifyContent:'center', color:'#80809a', fontSize:'13px' }}>
                ⏳ Chargement de la carte…
              </div>
            ) : (
              /* Container de la carte */
              <div
                ref={mapRef}
                style={{ height:'450px', width:'100%' }}
              />
            )}
          </div>

          {/* ── SIDEBAR ───────────────────────────────────── */}
          <div style={{ display:'flex', flexDirection:'column', gap:'12px' }}>

            {/* Étudiant sélectionné */}
            {selected !== null && etudiants[selected] && (
              <div style={{
                background:`${PAL[selected % PAL.length]}0e`,
                border:`1px solid ${PAL[selected % PAL.length]}30`,
                borderRadius:'10px', padding:'14px',
              }}>
                <div style={{ fontSize:'11px', color:PAL[selected % PAL.length], fontWeight:'600', marginBottom:'7px', textTransform:'uppercase', letterSpacing:'0.07em' }}>
                  Sélectionné
                </div>
                <div style={{ fontSize:'14px', fontWeight:'700', color:'#eaeaf5', marginBottom:'4px' }}>
                  {etudiants[selected].nom}
                </div>
                <div style={{ fontSize:'12px', color:'#80809a', marginBottom:'4px' }}>
                  Moyenne : <span style={{ color: etudiants[selected].moyenne >= 10 ? '#3ddba4' : '#ff6b8a', fontWeight:'700' }}>
                    {parseFloat(etudiants[selected].moyenne).toFixed(2)}/20
                  </span>
                </div>
                <div style={{ fontSize:'11px', color:'#80809a', fontFamily:'JetBrains Mono,monospace' }}>
                  Lat : {parseFloat(etudiants[selected].latitude).toFixed(4)}<br />
                  Lng : {parseFloat(etudiants[selected].longitude).toFixed(4)}
                </div>
              </div>
            )}

            {/* Liste étudiants */}
            <div style={{ background:'#111118', border:'1px solid #25253a', borderRadius:'10px', overflow:'hidden', flex:1 }}>
              <div style={{ padding:'11px 14px', borderBottom:'1px solid #25253a', fontSize:'12px', fontWeight:'700', color:'#eaeaf5' }}>
                Étudiants ({etudiants.length})
              </div>

              {loading ? (
                <div style={{ padding:'20px', textAlign:'center', color:'#80809a', fontSize:'12px' }}>Chargement…</div>
              ) : etudiants.length === 0 ? (
                <div style={{ padding:'20px', textAlign:'center', color:'#80809a', fontSize:'12px', lineHeight:'1.6' }}>
                  Aucune coordonnée GPS.<br />
                  Ajoutez latitude/longitude via le formulaire.
                </div>
              ) : etudiants.map((et, i) => (
                <div
                  key={et.id}
                  onClick={() => focusEtudiant(et, i)}
                  style={{
                    padding:'10px 14px', borderBottom:'1px solid #1e1e28',
                    cursor:'pointer', display:'flex', alignItems:'center', gap:'10px',
                    background: selected===i ? `${PAL[i%PAL.length]}10` : 'transparent',
                    transition:'background 0.15s',
                  }}
                >
                  {/* Pastille couleur */}
                  <div style={{ width:'10px', height:'10px', borderRadius:'50%', background:PAL[i%PAL.length], flexShrink:0 }} />
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ fontSize:'13px', color:'#eaeaf5', fontWeight:'500' }}>{et.nom}</div>
                    <div style={{ fontSize:'10px', color:'#80809a', fontFamily:'JetBrains Mono,monospace', marginTop:'2px' }}>
                      {parseFloat(et.latitude).toFixed(3)}, {parseFloat(et.longitude).toFixed(3)}
                    </div>
                  </div>
                  <span style={{ fontSize:'11px', color: et.moyenne >= 10 ? '#3ddba4' : '#ff6b8a', fontWeight:'700' }}>
                    {parseFloat(et.moyenne).toFixed(1)}
                  </span>
                </div>
              ))}

              {/* Ma position */}
              {myPos && (
                <div style={{ padding:'10px 14px', display:'flex', alignItems:'center', gap:'10px', background:'rgba(255,107,138,0.05)' }}>
                  <div style={{ width:'10px', height:'10px', borderRadius:'50%', background:'#ff6b8a', flexShrink:0, boxShadow:'0 0 0 3px rgba(255,107,138,0.2)' }} />
                  <div>
                    <div style={{ fontSize:'13px', color:'#eaeaf5', fontWeight:'500' }}>📍 Ma position</div>
                    <div style={{ fontSize:'10px', color:'#80809a', fontFamily:'JetBrains Mono,monospace', marginTop:'2px' }}>
                      {myPos.lat.toFixed(3)}, {myPos.lng.toFixed(3)}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Note bas de page */}
        <div style={{ marginTop:'14px', background:'rgba(124,111,255,0.05)', border:'1px solid rgba(124,111,255,0.15)', borderRadius:'8px', padding:'10px 14px', fontSize:'12px', color:'#80809a' }}>
          💡 Carte propulsée par <strong style={{ color:'#7c6fff' }}>OpenStreetMap + Leaflet.js</strong> (gratuit, sans clé API).
          Les coordonnées GPS sont lues depuis <code style={{ color:'#7c6fff', background:'#1e1e2e', padding:'1px 6px', borderRadius:'3px' }}>master_rsi2.etudiants</code>.
          Cliquez sur un marqueur pour voir les détails de l&apos;étudiant.
        </div>
      </div>
    </AppLayout>
  );
}
