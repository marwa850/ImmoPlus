import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import api from '../services/api';
import CarteAnnonce from '../components/CarteAnnonce';

export default function MesFavoris() {
  const [annonces, setAnnonces] = useState([]);

  useEffect(() => {
    api.get('/favoris').then((r) => setAnnonces(r.data));
  }, []);

  // Retire un favori puis met la liste à jour
  const retirer = async (id) => {
    await api.post(`/favoris/${id}`);
    setAnnonces(annonces.filter((a) => a.id !== id));
  };

  return (
    <div className="admin">
      <div className="page-titre">
        <div><h1>Mes favoris</h1><p>{annonces.length} bien{annonces.length > 1 ? 's' : ''} sauvegardé{annonces.length > 1 ? 's' : ''}</p></div>
      </div>

      {annonces.length === 0 && (
        <div className="bloc" style={{ textAlign: 'center' }}>
          <Heart size={40} color="#94a3b8" />
          <p className="vide">Aucun favori pour le moment.</p>
          <Link to="/annonces" className="btn">Découvrir les annonces</Link>
        </div>
      )}

      <div className="grille">
        {annonces.map((a) => (
          // Tous les favoris sont déjà « aimés » : un clic sur le cœur le retire
          <CarteAnnonce key={a.id} annonce={a} favoris={annonces.map((x) => x.id)} onBasculer={retirer} />
        ))}
      </div>
    </div>
  );
}