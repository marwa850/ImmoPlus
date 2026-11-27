import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2, House, Castle, Tag, KeyRound, Search, ArrowRight, MapPin, Wallet } from 'lucide-react';
import api from '../services/api';
import CarteAnnonce from '../components/CarteAnnonce';
import { useFavoris } from '../hooks/useFavoris';
import { VILLES } from '../utils/constantes';

const categories = [
  { texte: 'Appartements', icone: Building2, filtre: 'type_bien=appartement' },
  { texte: 'Maisons', icone: House, filtre: 'type_bien=maison' },
  { texte: 'Villas', icone: Castle, filtre: 'type_bien=villa' },
  { texte: 'À vendre', icone: Tag, filtre: 'type_transaction=vente' },
  { texte: 'À louer', icone: KeyRound, filtre: 'type_transaction=location' },
];

export default function Accueil() {
  const navigate = useNavigate();
  const { favoris, basculer } = useFavoris();
  const [recentes, setRecentes] = useState([]);
  const [form, setForm] = useState({ type_bien: '', ville: '', prix_max: '' });

  // Les 4 dernières annonces publiées
  useEffect(() => {
    api.get('/annonces').then((r) => setRecentes(r.data.data.slice(0, 4)));
  }, []);

  const changer = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  // Envoie les critères choisis vers la liste
  const rechercher = (e) => {
    e.preventDefault();
    const params = new URLSearchParams(Object.entries(form).filter(([, v]) => v));
    navigate(`/annonces?${params}`);
  };

  return (
    <div>
      <div className="hero">
        <h2>ImmoPlus</h2>
        <h1>Trouvez votre bien idéal en toute confiance</h1>
        <p>Appartements, villas, maisons... Découvrez les meilleures annonces immobilières à Agadir et ses environs.</p>
        <div className="hero-boutons">
          <Link to="/annonces" className="btn">Explorer les annonces <ArrowRight size={16} /></Link>
        </div>
      </div>

      <form className="recherche-accueil" onSubmit={rechercher}>
        <label><span><Building2 size={12} /> Type de bien</span>
          <select name="type_bien" value={form.type_bien} onChange={changer}>
            <option value="">Tous</option>
            <option value="appartement">Appartement</option>
            <option value="maison">Maison</option>
            <option value="villa">Villa</option>
          </select>
        </label>
        <label><span><MapPin size={12} /> Ville</span>
          <select name="ville" value={form.ville} onChange={changer}>
            <option value="">Toutes</option>
            {VILLES.map((v) => <option key={v}>{v}</option>)}
          </select>
        </label>
        <label><span><Wallet size={12} /> Prix maximum</span>
          <select name="prix_max" value={form.prix_max} onChange={changer}>
            <option value="">Tous</option>
            <option value="10000">10 000 MAD</option>
            <option value="1000000">1 000 000 MAD</option>
            <option value="3000000">3 000 000 MAD</option>
            <option value="5000000">5 000 000 MAD</option>
          </select>
        </label>
        <button className="btn" type="submit"><Search size={16} /> Rechercher</button>
      </form>

      <div className="categories">
        {categories.map(({ texte, icone: Icone, filtre }) => (
          <Link key={texte} to={`/annonces?${filtre}`} className="categorie">
            <Icone size={28} /> {texte}
          </Link>
        ))}
      </div>

      <div className="section-haut">
        <h2>Annonces récentes</h2>
        <Link to="/annonces" className="lien-bleu">Voir toutes les annonces <ArrowRight size={16} /></Link>
      </div>
      <div className="grille">
        {recentes.map((a) => (
          <CarteAnnonce key={a.id} annonce={a} favoris={favoris} onBasculer={basculer} />
        ))}
      </div>
    </div>
  );
}