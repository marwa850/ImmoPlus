import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../services/api';
import CarteAnnonce from '../components/CarteAnnonce';
import { useFavoris } from '../hooks/useFavoris';
import { VILLES } from '../utils/constantes';

const filtresVides = {
  search: '', ville: '', type_bien: '', type_transaction: '',
  prix_min: '', prix_max: '', tri: 'date', ordre: 'desc',
};

// Quand l'adresse change (?ville=...), on recrée la liste avec les nouveaux critères
export default function ListeAnnonces() {
  const [params] = useSearchParams();
  return <Liste key={params.toString()} depart={{ ...filtresVides, ...Object.fromEntries(params) }} />;
}

function Liste({ depart }) {
  const { favoris, basculer } = useFavoris();
  const [annonces, setAnnonces] = useState([]);
  const [filtres, setFiltres] = useState(depart);
  const [page, setPage] = useState(1);
  const [derniere, setDerniere] = useState(1);
  const [total, setTotal] = useState(0);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');
  const [lance, setLance] = useState(false);

  const charger = (f, p) => {
    api.get('/annonces', { params: { ...f, page: p } })
      .then((r) => {
        setAnnonces(r.data.data);
        setDerniere(r.data.last_page);
        setTotal(r.data.total);
      })
      .catch(() => setErreur('Impossible de charger les annonces'))
      .finally(() => setChargement(false));
  };

  // Premier chargement avec les critères de départ
  if (!lance) {
    setLance(true);
    charger(depart, 1);
  }

  const lancer = (f, p) => {
    setChargement(true);
    setErreur('');
    setPage(p);
    charger(f, p);
  };

  const changer = (e) => setFiltres({ ...filtres, [e.target.name]: e.target.value });

  // Les cases du type de bien : une seule choisie à la fois
  const choisirType = (type) => setFiltres({ ...filtres, type_bien: filtres.type_bien === type ? '' : type });

  const appliquer = (e) => {
    e.preventDefault();
    lancer(filtres, 1);
  };

  // Le tri se lance tout de suite
  const trier = (valeur) => {
    const [tri, ordre] = valeur.split('-');
    const f = { ...filtres, tri, ordre };
    setFiltres(f);
    lancer(f, 1);
  };

  const pages = Array.from({ length: derniere }, (_, i) => i + 1);

  return (
    <div>
      <div className="liste-haut">
        <div>
          <h1>Toutes les annonces</h1>
          <p>{total} résultat{total > 1 ? 's' : ''}</p>
        </div>
        <label>Trier par :{' '}
          <select value={`${filtres.tri}-${filtres.ordre}`} onChange={(e) => trier(e.target.value)}>
            <option value="date-desc">Plus récent</option>
            <option value="date-asc">Plus ancien</option>
            <option value="prix-asc">Prix croissant</option>
            <option value="prix-desc">Prix décroissant</option>
          </select>
        </label>
      </div>

      <div className="liste-corps">
        {/* ---------- Panneau de filtres ---------- */}
        <form className="panneau" onSubmit={appliquer}>
          <h3>Filtres</h3>

          <h4>Type de bien</h4>
          {['appartement', 'maison', 'villa'].map((t) => (
            <label key={t}>
              <input type="checkbox" checked={filtres.type_bien === t} onChange={() => choisirType(t)} />
              <span style={{ textTransform: 'capitalize' }}>{t}</span>
            </label>
          ))}

          <h4>Transaction</h4>
          <select name="type_transaction" value={filtres.type_transaction} onChange={changer}>
            <option value="">Vente et location</option>
            <option value="vente">Vente</option>
            <option value="location">Location</option>
          </select>

          <h4>Prix</h4>
          <div className="deux">
            <input type="number" name="prix_min" placeholder="Min" value={filtres.prix_min} onChange={changer} />
            <input type="number" name="prix_max" placeholder="Max" value={filtres.prix_max} onChange={changer} />
          </div>

          <h4>Ville</h4>
          <select name="ville" value={filtres.ville} onChange={changer}>
            <option value="">Toutes les villes</option>
            {VILLES.map((v) => <option key={v}>{v}</option>)}
          </select>

          <h4>Recherche</h4>
          <input type="text" name="search" placeholder="Titre, quartier..." value={filtres.search} onChange={changer} />

          <button className="btn" type="submit" style={{ justifyContent: 'center', marginTop: 8 }}>Appliquer</button>
          <button className="btn btn-clair" type="button" style={{ justifyContent: 'center' }}
            onClick={() => { setFiltres(filtresVides); lancer(filtresVides, 1); }}>Réinitialiser</button>
        </form>

        {/* ---------- Résultats ---------- */}
        <div>
          {erreur && <p className="erreur">{erreur}</p>}
          {chargement && <p className="vide">Chargement...</p>}
          {!chargement && annonces.length === 0 && <p className="vide">Aucune annonce trouvée.</p>}

          <div className="grille">
            {annonces.map((a) => (
              <CarteAnnonce key={a.id} annonce={a} favoris={favoris} onBasculer={basculer} />
            ))}
          </div>

          {derniere > 1 && (
            <div className="pagination">
              <button className="page" disabled={page <= 1} onClick={() => lancer(filtres, page - 1)}>‹</button>
              {pages.map((n) => (
                <button key={n} className={`page ${n === page ? 'actif' : ''}`} onClick={() => lancer(filtres, n)}>{n}</button>
              ))}
              <button className="page" disabled={page >= derniere} onClick={() => lancer(filtres, page + 1)}>›</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}