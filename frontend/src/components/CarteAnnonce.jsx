import { Link } from 'react-router-dom';
import { MapPin, BedDouble, Bath, Ruler } from 'lucide-react';
import BoutonFavori from './BoutonFavori';

// Image de l'annonce : la photo enregistrée, sinon une image par défaut selon le type
const imageDe = (bien) => {
  const photo = bien.images?.[0]?.chemin_image;
  return photo ? `http://localhost:8000/storage/${photo}` : `/images/${bien.type_bien}.jpg`;
};

export default function CarteAnnonce({ annonce: a, favoris, onBasculer }) {
  const d = a.bien.appartement || a.bien.villa || a.bien.maison;

  return (
    <Link to={`/annonces/${a.id}`} className="carte">
      <div className="image" style={{ backgroundImage: `url(${imageDe(a.bien)})` }}>
        <span className={`badge ${a.type_transaction}`}>{a.type_transaction}</span>
        <BoutonFavori id={a.id} favoris={favoris} onBasculer={onBasculer} />
      </div>
      <div className="contenu">
        <p className="prix">
          {Number(a.prix).toLocaleString('fr-FR')} MAD
          {a.type_transaction === 'location' && <small> / mois</small>}
        </p>
        <h3>{a.titre}</h3>
        <p className="lieu"><MapPin size={14} /> {a.bien.ville}</p>
        <div className="infos">
          {d && <span><BedDouble size={14} /> {d.chambres}</span>}
          {d && <span><Bath size={14} /> {d.salles_de_bain}</span>}
          <span><Ruler size={14} /> {Math.round(a.bien.superficie)} m²</span>
        </div>
      </div>
    </Link>
  );
}