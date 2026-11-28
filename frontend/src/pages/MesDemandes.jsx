import { useEffect, useState } from 'react';
import { CalendarDays, Wallet, MapPin, X } from 'lucide-react';
import api from '../services/api';
import { urlImage } from '../utils/constantes';

const Statut = ({ valeur }) => <span className={`statut-badge ${valeur}`}>{valeur.replace('_', ' ')}</span>;

// Photo principale du bien, sinon image par défaut du type
const photo = (bien) =>
  bien.images?.[0] ? urlImage(bien.images[0].chemin_image) : `/images/${bien.type_bien}.jpg`;

export default function MesDemandes() {
  const [visites, setVisites] = useState([]);
  const [offres, setOffres] = useState([]);
  const [onglet, setOnglet] = useState('visites');

  const charger = () => {
    api.get('/visites').then((r) => setVisites(r.data));
    api.get('/offres').then((r) => setOffres(r.data));
  };

  useEffect(() => {
    charger();
  }, []);

  const annuler = async (id) => {
    await api.patch(`/visites/${id}/annuler`);
    charger();
  };

  return (
    <div className="admin">
      <div className="page-titre">
        <div><h1>Mes demandes</h1><p>Suivez vos visites et vos offres.</p></div>
      </div>

      <div className="onglets">
        <button className={`onglet ${onglet === 'visites' ? 'actif' : ''}`} onClick={() => setOnglet('visites')}>
          <CalendarDays size={17} /> Visites <span className="compteur-onglet">{visites.length}</span>
        </button>
        <button className={`onglet ${onglet === 'offres' ? 'actif' : ''}`} onClick={() => setOnglet('offres')}>
          <Wallet size={17} /> Offres <span className="compteur-onglet">{offres.length}</span>
        </button>
      </div>

      <div className="liste-cartes">
        {onglet === 'visites' && visites.length === 0 && <p className="vide">Aucune visite demandée.</p>}
        {onglet === 'visites' && visites.map((v) => (
          <div className="demande" key={v.id}>
            <img src={photo(v.annonce.bien)} alt="" />
            <div className="demande-infos">
              <h3>{v.annonce.titre}</h3>
              <p><MapPin size={14} /> {v.annonce.bien.ville} · <CalendarDays size={14} /> {new Date(v.date_visite).toLocaleString('fr-FR')}</p>
            </div>
            <div className="demande-droite">
              <Statut valeur={v.statut} />
              {['en_attente', 'confirmee'].includes(v.statut) && (
                <button className="btn btn-danger" style={{ padding: '6px 14px', fontSize: 13 }} onClick={() => annuler(v.id)}>
                  <X size={14} /> Annuler
                </button>
              )}
            </div>
          </div>
        ))}

        {onglet === 'offres' && offres.length === 0 && <p className="vide">Aucune offre envoyée.</p>}
        {onglet === 'offres' && offres.map((o) => (
          <div className="demande" key={o.id}>
            <img src={photo(o.annonce.bien)} alt="" />
            <div className="demande-infos">
              <h3>{o.annonce.titre}</h3>
              <p><MapPin size={14} /> {o.annonce.bien.ville} · {new Date(o.date_offre).toLocaleDateString('fr-FR')}</p>
            </div>
            <div className="demande-droite">
              <strong>{Number(o.montant).toLocaleString('fr-FR')} MAD</strong>
              <Statut valeur={o.statut} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}