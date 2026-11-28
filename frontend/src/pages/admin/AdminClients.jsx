import { useEffect, useState } from 'react';
import { Search, Pencil, UserX, UserCheck } from 'lucide-react';
import api from '../../services/api';

export default function AdminClients() {
  const [clients, setClients] = useState([]);
  const [edition, setEdition] = useState(null);
  const [erreur, setErreur] = useState('');
  const [mot, setMot] = useState('');

  const charger = () => api.get('/admin/clients').then((r) => setClients(r.data));

  useEffect(() => {
    charger();
  }, []);

  const changer = (e) => setEdition({ ...edition, [e.target.name]: e.target.value });

  // Enregistre les modifications (F22)
  const enregistrer = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/admin/clients/${edition.id}`, edition);
      setEdition(null);
      setErreur('');
      charger();
    } catch (err) {
      const erreurs = err.response?.data?.errors;
      setErreur(erreurs ? Object.values(erreurs).flat().join(' ') : 'Erreur');
    }
  };

  const basculer = async (id) => {
    await api.patch(`/admin/clients/${id}/actif`);
    charger();
  };

  // Filtre local par nom ou email
  const visibles = clients.filter((c) =>
    `${c.prenom} ${c.nom} ${c.email}`.toLowerCase().includes(mot.toLowerCase())
  );

  return (
    <div className="admin">
      <div className="page-titre">
        <div><h1>Gestion des utilisateurs</h1><p>{clients.length} client{clients.length > 1 ? 's' : ''} inscrit{clients.length > 1 ? 's' : ''}</p></div>
      </div>

      {edition && (
        <form className="bloc form-client panneau-edition" onSubmit={enregistrer} style={{ marginBottom: 20 }}>
          <h2>Modifier {edition.prenom} {edition.nom}</h2>
          {erreur && <p className="erreur">{erreur}</p>}
          <div className="ligne">
            <input name="prenom" placeholder="Prénom" value={edition.prenom} onChange={changer} required />
            <input name="nom" placeholder="Nom" value={edition.nom} onChange={changer} required />
          </div>
          <div className="ligne">
            <input name="email" type="email" placeholder="Email" value={edition.email} onChange={changer} required />
            <input name="telephone" placeholder="Téléphone" value={edition.telephone || ''} onChange={changer} />
          </div>
          <div className="actions">
            <button className="btn" type="submit">Enregistrer</button>
            <button className="btn btn-clair" type="button" onClick={() => setEdition(null)}>Annuler</button>
          </div>
        </form>
      )}

      <div className="recherche-liste">
        <Search size={18} />
        <input placeholder="Rechercher un client..." value={mot} onChange={(e) => setMot(e.target.value)} />
      </div>

      <table className="tableau">
        <thead>
          <tr><th>Client</th><th>Téléphone</th><th>Visites</th><th>Offres</th><th>Statut</th><th>Actions</th></tr>
        </thead>
        <tbody>
          {visibles.length === 0 && <tr><td colSpan="6">Aucun client.</td></tr>}
          {visibles.map((c) => (
            <tr key={c.id}>
              <td>
                <div className="cellule-user">
                  <span className="avatar-petit">{c.prenom[0]}{c.nom[0]}</span>
                  <div><strong>{c.prenom} {c.nom}</strong><small>{c.email}</small></div>
                </div>
              </td>
              <td>{c.telephone}</td>
              <td>{c.visites_count}</td>
              <td>{c.offres_count}</td>
              <td>
                <span className={`statut-badge ${c.actif ? 'confirmee' : 'refusee'}`}>{c.actif ? 'actif' : 'désactivé'}</span>
              </td>
              <td className="actions">
                <button className="icone-btn" title="Modifier" onClick={() => setEdition(c)}><Pencil size={16} /></button>
                <button className={`icone-btn ${c.actif ? 'rouge' : ''}`} title={c.actif ? 'Désactiver' : 'Réactiver'} onClick={() => basculer(c.id)}>
                  {c.actif ? <UserX size={16} /> : <UserCheck size={16} />}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}