import { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/useAuth';

// Favoris du client connecté : liste des identifiants + fonction pour ajouter/retirer
export function useFavoris() {
  const { user } = useAuth();
  const [favoris, setFavoris] = useState([]);

  useEffect(() => {
    if (user?.role.nom === 'client') {
      api.get('/favoris/ids').then((r) => setFavoris(r.data));
    }
  }, [user]);

  const basculer = async (id) => {
    const r = await api.post(`/favoris/${id}`);
    setFavoris(r.data.favori ? [...favoris, id] : favoris.filter((f) => f !== id));
  };

  return { favoris, basculer };
}