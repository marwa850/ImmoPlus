import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import api from '../../services/api';
import { urlImage } from '../../utils/constantes';

const statuts = ['brouillon', 'disponible', 'reservee', 'vendue', 'louee', 'archivee'];

export default function AdminAnnonces() {
  const [annonces, setAnnonces] = useState([]);
  const [page, setPage] = useState(1);
  const [derniere, setDerniere] = useState(1);
  const [erreur, setErreur] = useState('');

  const charger = (p) => {
    api.get('/admin/annonces', { params: { page: p } })
      .then((r) => {
        setAnnonces(r.data.data);
        setDerniere(r.data.last_page);
        setPage(p);
      })
      .catch(() => setErreur('Impossible de charger les annonces'));
  };

  useEffect(() => {
    charger(1);
  }, []);

  const changerStatut = async (id, statut) => {
    await api.patch(`/admin/annonces/${id}/statut`, { statut });
    charger(page);
  };

  const supprimer = async (id) => {
    if (!window.confirm('Supprimer cette annonce ?')) return;
    try {
      await api.delete(`/admin/annonces/${id}`);
      setErreur('');
    } catch {
      setErreur("Cette annonce n'existe plus ou n'a pas pu être supprimée");
    }
    charger(page);
  };

  return (
    <div className="admin">
      <div className="page-titre">
        <div><h1>Gestion des annonces</h1><p>Créez, modifiez et publiez vos biens.</p></div>
        <Link to="/admin/annonces/nouvelle" className="btn"><Plus size={18} /> Nouvelle annonce</Link>
      </div>

      {erreur && <p className="erreur">{erreur}</p>}

      <table className="tableau">
        <thead>
          <tr><th>Bien</th><th>Type</th><th>Prix</th><th>Statut</th><th>Actions</th></tr>
        </thead>
        <tbody>
          {annonces.map((a) => {
            const photo = a.bien.images?.[0]?.chemin_image;
            return (
              <tr key={a.id}>
                <td>
                  <div className="cellule-bien">
                    <img src={photo ? urlImage(photo) : `/images/${a.bien.type_bien}.jpg`} alt="" />
                    <div><strong>{a.titre}</strong><small>{a.bien.ville}</small></div>
                  </div>
                </td>
                <td style={{ textTransform: 'capitalize' }}>{a.bien.type_bien} · {a.type_transaction}</td>
                <td><strong>{Number(a.prix).toLocaleString('fr-FR')} MAD</strong></td>
                <td>
                  <select value={a.statut} onChange={(e) => changerStatut(a.id, e.target.value)}>
                    {statuts.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </td>
                <td className="actions">
                  <Link to={`/admin/annonces/${a.id}/modifier`} className="icone-btn" title="Modifier"><Pencil size={16} /></Link>
                  <button className="icone-btn rouge" title="Supprimer" onClick={() => supprimer(a.id)}><Trash2 size={16} /></button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {derniere > 1 && (
        <div className="pagination">
          <button className="page" disabled={page <= 1} onClick={() => charger(page - 1)}>‹</button>
          <span>Page {page} / {derniere}</span>
          <button className="page" disabled={page >= derniere} onClick={() => charger(page + 1)}>›</button>
        </div>
      )}
    </div>
  );
}