import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, Search, ChevronDown } from 'lucide-react';
import { useAuth } from '../context/useAuth';
import api from '../services/api';

export default function Topbar() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [nonLues, setNonLues] = useState(0);
  const [mot, setMot] = useState('');

  // Compte les notifications non lues (toutes les 15 secondes)
  useEffect(() => {
    if (!user) return;
    const verifier = () => api.get('/notifications/non-lues').then((r) => setNonLues(r.data.total));
    verifier();
    const minuteur = setInterval(verifier, 15000);
    return () => clearInterval(minuteur);
  }, [user]);

  // La recherche du haut ouvre la liste filtrée
  const chercher = (e) => {
    e.preventDefault();
    navigate(`/annonces?search=${encodeURIComponent(mot)}`);
  };

  return (
    <div className="topbar">
      <form className="topbar-recherche" onSubmit={chercher}>
        <Search size={18} />
        <input placeholder="Rechercher un bien..." value={mot} onChange={(e) => setMot(e.target.value)} />
      </form>

      {user && (
        <div className="topbar-droite">
          <Link to="/notifications" className="cloche">
            <Bell size={20} />
            {nonLues > 0 && <span className="pastille">{nonLues}</span>}
          </Link>
          <Link to="/profil" className="profil-haut">
            <span className="avatar">{user.prenom[0]}{user.nom[0]}</span>
            {user.prenom} <ChevronDown size={16} />
          </Link>
        </div>
      )}
    </div>
  );
}