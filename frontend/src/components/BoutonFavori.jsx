import { Heart } from 'lucide-react';
import { useAuth } from '../context/useAuth';

// Cœur cliquable, affiché seulement pour un client connecté
export default function BoutonFavori({ id, favoris, onBasculer }) {
  const { user } = useAuth();
  if (!user || user.role.nom !== 'client') return null;

  const actif = favoris.includes(id);
  const cliquer = (e) => {
    e.preventDefault(); // la carte est un lien
    onBasculer(id);
  };

  return (
    <button className={`coeur ${actif ? 'actif' : ''}`} onClick={cliquer} title="Favori">
      <Heart size={18} fill={actif ? 'currentColor' : 'none'} />
    </button>
  );
}