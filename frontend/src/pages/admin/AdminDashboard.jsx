import { useEffect, useState } from 'react';
import { Home, Lock, CheckCircle2, KeyRound, CalendarDays, Wallet, TrendingUp } from 'lucide-react';
import api from '../../services/api';
import GraphiqueMensuel from '../../components/GraphiqueMensuel';

const argent = (n) => Number(n).toLocaleString('fr-FR') + ' MAD';

export default function AdminDashboard() {
  const [s, setS] = useState(null);
  const [evolution, setEvolution] = useState([]);
  const [periode, setPeriode] = useState({ debut: '', fin: '' });

  useEffect(() => {
    api.get('/admin/stats').then((r) => setS(r.data));
    api.get('/admin/stats/evolution').then((r) => setEvolution(r.data));
  }, []);

  const filtrer = (e) => {
    e.preventDefault();
    api.get('/admin/stats/evolution', { params: periode }).then((r) => setEvolution(r.data));
  };

  if (!s) return <p className="vide">Chargement...</p>;

  const cartes = [
    [Home, 'Biens disponibles', s.disponibles, 'bleu'],
    [Lock, 'Biens réservés', s.reservees, 'orange'],
    [CheckCircle2, 'Biens vendus', s.vendues, 'vert'],
    [KeyRound, 'Biens loués', s.louees, 'cyan'],
    [CalendarDays, 'Visites', s.visites, 'violet'],
    [Wallet, 'Offres', s.offres, 'rose'],
    [TrendingUp, "Taux d'acceptation", s.taux + ' %', 'vert'],
  ];

  // Répartition des biens pour le donut
  const parts = [
    ['Disponibles', s.disponibles, '#2563eb'],
    ['Réservés', s.reservees, '#f59e0b'],
    ['Vendus', s.vendues, '#16a34a'],
    ['Loués', s.louees, '#0891b2'],
  ];
  const somme = parts.reduce((t, p) => t + p[1], 0) || 1;
  let cumul = 0;
  const degrade = parts.map(([, n, c]) => {
    const debut = (cumul / somme) * 360;
    cumul += n;
    return `${c} ${debut}deg ${(cumul / somme) * 360}deg`;
  }).join(', ');

  return (
    <div className="admin">
      <div className="page-titre">
        <div><h1>Tableau de bord</h1><p>Vue d'ensemble de l'activité de l'agence.</p></div>
      </div>

      <div className="cartes-stats">
        {cartes.map(([Icone, nom, valeur, couleur]) => (
          <div className={`stat ${couleur}`} key={nom}>
            <span className="stat-icone"><Icone size={22} /></span>
            <strong>{valeur}</strong>
            <small>{nom}</small>
          </div>
        ))}
      </div>

      <div className="actions-client">
        <div className="bloc">
          <h2>Total des ventes</h2>
          <p className="prix grand" style={{ margin: 0 }}>{argent(s.total_ventes)}</p>
          <small>Somme des offres acceptées (biens à vendre)</small>
        </div>
        <div className="bloc">
          <h2>Total des loyers mensuels</h2>
          <p className="prix grand" style={{ margin: 0, color: '#16a34a' }}>{argent(s.total_loyers)}</p>
          <small>Somme des offres acceptées (biens à louer)</small>
        </div>
      </div>

      <div className="grille-2">
        <div className="bloc">
          <h2>Répartition des biens</h2>
          <div className="donut-zone">
            <div className="donut" style={{ background: `conic-gradient(${degrade})` }} />
            <div className="legende">
              {parts.map(([nom, n, c]) => (
                <span key={nom}><i style={{ background: c }} /> {nom} : <strong>{n}</strong></span>
              ))}
            </div>
          </div>
        </div>
        <div className="bloc">
          <h2>Évolution : période</h2>
          <form className="filtres" onSubmit={filtrer} style={{ boxShadow: 'none', padding: 0, marginBottom: 0 }}>
            <label>Du <input type="date" value={periode.debut} onChange={(e) => setPeriode({ ...periode, debut: e.target.value })} /></label>
            <label>Au <input type="date" value={periode.fin} onChange={(e) => setPeriode({ ...periode, fin: e.target.value })} /></label>
            <button className="btn" type="submit">Filtrer</button>
          </form>
        </div>
      </div>

      <div className="actions-client">
        <div className="bloc"><h2>Ventes par mois</h2><GraphiqueMensuel donnees={evolution} champ="ventes" couleur="#2563eb" /></div>
        <div className="bloc"><h2>Locations par mois</h2><GraphiqueMensuel donnees={evolution} champ="locations" couleur="#16a34a" /></div>
      </div>
    </div>
  );
}