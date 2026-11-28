import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, CalendarDays, Wallet, PartyPopper } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/useAuth';

export default function DashboardClient() {
  const { user } = useAuth();
  const [s, setS] = useState(null);

  useEffect(() => {
    api.get('/stats/client').then((r) => setS(r.data));
  }, []);

  if (!s) return <p className="vide">Chargement...</p>;

  return (
    <div className="admin">
      <div className="accueil-client">
        <h1>Bonjour {user.prenom} 👋</h1>
        <p>Voici un aperçu de votre activité.</p>
      </div>

      <div className="cartes-stats">
        <Link to="/favoris" className="stat rose"><span className="stat-icone"><Heart size={22} /></span><strong>{s.favoris}</strong><small>Favoris</small></Link>
        <Link to="/mes-demandes" className="stat bleu"><span className="stat-icone"><CalendarDays size={22} /></span><strong>{s.visites}</strong><small>Visites ({s.visites_attente} en attente)</small></Link>
        <Link to="/mes-demandes" className="stat orange"><span className="stat-icone"><Wallet size={22} /></span><strong>{s.offres}</strong><small>Offres ({s.offres_attente} en attente)</small></Link>
        <Link to="/mes-demandes" className="stat vert"><span className="stat-icone"><PartyPopper size={22} /></span><strong>{s.offres_acceptees}</strong><small>Offres acceptées</small></Link>
      </div>

      <Link to="/annonces" className="btn">Découvrir les annonces</Link>
    </div>
  );
}